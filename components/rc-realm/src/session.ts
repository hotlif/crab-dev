import { createBuiltinRealmError } from './errorMessages.js';
import { runtime, type Bridge, type RealmConfig, type Slots } from './runtime.js';
import { RealmError, type RealmData } from './types.js';

interface Input {
    props: RealmData;
    config: RealmConfig;
}

interface SessionOptions {
    src: string;
    outlet: HTMLElement;
    slots: Slots;
    timeout: number;
    emit(type: string, detail: unknown): boolean;
    ready(): void;
    fail(error: RealmError): void;
    remount(): void;
}

function diagnostic(src: string, phase: NonNullable<RealmError['phase']>, cause: unknown): RealmError {
    if (cause instanceof RealmError) return cause;
    // The host and Realm can be built separately. The public Wake error codes cross that boundary.
    if (cause instanceof Error && 'code' in cause && (
        cause.code === 'FED_SHARE_UNSATISFIABLE' ||
        cause.code === 'FED_SHARE_SINGLETON_CONFLICT' ||
        cause.code === 'FED_COHERENCE_CONFLICT'
    )) {
        const details = 'details' in cause ? cause.details : undefined;
        const scope = details && typeof details === 'object' && 'scope' in details && typeof details.scope === 'string'
            ? details.scope : '';
        return createBuiltinRealmError(src, scope, { id: 'share', diagnostic: cause.message }, { cause, phase });
    }
    const message = cause instanceof Error ? cause.message : String(cause);
    return new RealmError(phase === 'resolve' ? 'runtime' : 'render', src, '', message, { cause, phase });
}

/** Every attempt owns its host, controller and cancellation signal, even for identical URLs. */
export function createSession(options: SessionOptions, initial: Input): {
    dispose(): void;
    update(input: Input): void;
} {
    const { src, outlet, slots, timeout } = options;
    const host = outlet.ownerDocument.createElement('div');
    host.setAttribute('data-realm-host', '');
    outlet.append(host);
    const abort = new AbortController();
    const { signal } = abort;
    let bridge: Bridge | undefined;
    let phase: NonNullable<RealmError['phase']> = 'resolve';
    let latest = initial;
    let updates: Promise<void> | undefined;
    const timer = setTimeout(() => {
        fail(createBuiltinRealmError(src, '', { id: 'timeout', timeout }, { phase }));
    }, timeout);

    async function release(controller: Bridge) {
        try {
            await controller.unmount();
        } catch (cause) {
            // A retired session must not change its successor's error state.
            console.error(diagnostic(src, 'unmount', cause));
        }
    }

    function dispose() {
        if (signal.aborted) return;
        clearTimeout(timer);
        abort.abort();
        host.remove();
        if (bridge) void release(bridge);
    }

    function fail(cause: unknown) {
        if (signal.aborted) return;
        dispose();
        options.fail(diagnostic(src, phase, cause));
    }

    async function start() {
        const controller = await runtime(src).createBridge(src, {
            signal,
            emit: (name, detail) => !signal.aborted && options.emit(name, detail),
            onRemount: () => { if (!signal.aborted) options.remount(); },
        });
        if (signal.aborted) return release(controller);
        bridge = controller;
        phase = 'mount';
        const mounted = latest;
        await controller.mount(host, mounted.props, { slots, config: mounted.config });
        if (signal.aborted) return;
        if (!host.shadowRoot) throw createBuiltinRealmError(src, '', { id: 'shadow' }, { phase });

        // Capture a finite readiness barrier. Later snapshots queue behind it in order.
        phase = 'update';
        const snapshot = latest;
        updates = mounted === snapshot ? Promise.resolve() :
            controller.update(snapshot.props, { config: snapshot.config }).then(() => {});
        await updates;
        if (signal.aborted) return;
        clearTimeout(timer);
        options.ready();
    }

    void start().catch(fail);
    return {
        dispose,
        update(input: Input) {
            if (signal.aborted) return;
            latest = input;
            if (!updates) return;
            updates = updates.then(async () => {
                if (!signal.aborted) await bridge!.update(input.props, { config: input.config });
            }).catch(fail);
        },
    };
}

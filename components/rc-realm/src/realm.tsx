import { cx } from '@crab-dev/css';
import { bind, useLayoutEffect, useRef, useState, type Child } from '@crab-dev/aot-dom';
import Alert from '@crab-dev/rc-alert';
import Button from '@crab-dev/rc-button';
import Spin from '@crab-dev/rc-spin';
import { useConfig } from '@crab-dev/rc-config-provider';
import { getRealmErrorMessage } from './errorMessages.js';
import { createSession } from './session.js';
import { hostStyle, appearStyle, placeholderStyle } from './realm.styles.js';
import type { RealmError, RealmFields, RealmProps, RequiredSource } from './types.js';
import type { RealmRegistry } from './index.js';

type State = 'idle' | 'loading' | 'ready' | RealmError;

/** 通过 URL 挂载独立的 Wake 远程组件。 */
function Realm<const Src extends string>(props: RealmFields<Src> & {
    /** 已授权的组件地址，可以在运行时传入。 */
    src: Src extends RequiredSource ? never : Src;
}): Child;
// Expose indexed URLs to JSX string completions as well as accepting runtime addresses.
function Realm<const Src extends keyof RealmRegistry & string>(props: RealmProps<Src>): Child;
function Realm<const Src extends string>(props: RealmFields<Src> & {
    src: Src;
    remoteProps: NonNullable<RealmFields<Src>['remoteProps']>;
}): Child;
function Realm({
    src, remoteProps, enabled = true, instanceKey, slots, events, onReady, onError,
    timeout = 15000, delay = 300, fallback, tip, errorFallback, ref, className, ...native
}: RealmProps<string>): Child {
    const config = useConfig();
    const target = useRef<HTMLDivElement | null>(null);
    const session = useRef<ReturnType<typeof createSession> | null>(null);
    const [state, setState] = useState<State>(enabled ? 'loading' : 'idle');
    const [attempt, setAttempt] = useState(0);
    const retry = () => setAttempt(value => value + 1);
    const input = () => ({
        props: remoteProps ?? {},
        config: { ...config, nonce: config.nonce ?? null },
    });

    useLayoutEffect(() => {
        const outlet = target.current;
        if (!enabled || !outlet) {
            setState('idle');
            return;
        }
        setState('loading');
        const current = createSession({
            src, outlet, slots: slots ?? {}, timeout,
            emit(name, detail) {
                if (!events || !Object.hasOwn(events, name)) return false;
                const listener = events[name];
                if (!listener) return false;
                listener(detail);
                return true;
            },
            remount: retry,
            ready() {
                setState('ready');
                onReady?.();
            },
            fail(error) {
                setState(error);
                onError?.(error);
            },
        }, input());
        session.current = current;
        return () => {
            session.current = null;
            current.dispose();
        };
    }, () => [src, instanceKey, enabled, attempt, ...Object.entries(slots ?? {}).flat()]);

    useLayoutEffect(() => {
        session.current?.update(input());
    }, () => [remoteProps, config.designSystem, config.colorMode, config.brandColor,
        config.locale, config.size, config.density, config.direction, config.nonce]);

    const feedback = bind((): Child => {
        const english = config.locale === 'en-US';
        if (state === 'loading') {
            return <Spin spinning delay={delay} tip={tip ?? (english ? 'Loading remote module' : '正在加载远程模块')}>
                {fallback ?? <div className={placeholderStyle} aria-hidden="true" />}
            </Spin>;
        }
        if (typeof state === 'string') return null;
        const error = state;
        const retryCurrent = () => { if (state === error) retry(); };
        if (errorFallback) return errorFallback(error, retryCurrent);
        return <Alert type="error" title={english ? 'Unable to load remote module' : '远程模块加载失败'}
            action={<Button appearance="outlined" size="xs" onClick={retryCurrent}>
                {english ? 'Retry' : '重试'}
            </Button>}>
            {getRealmErrorMessage(error, config.locale)}
        </Alert>;
    }, () => [state, config.locale, delay, tip, fallback, errorFallback]);

    return <div {...native} ref={ref} className={cx(hostStyle, state === 'ready' && appearStyle, className)}
        aria-busy={state === 'loading'}>
        {feedback}
        <div ref={target} />
    </div>;
}

export default Realm;

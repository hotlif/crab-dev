import { ErrorBoundary, flushSync, mount, useCell, type Cleanup, type ComponentType } from "@crab-dev/aot-dom";
import ConfigProvider, { type ConfigValue } from "@crab-dev/rc-config-provider";
import type { IsolatedLifecycle } from "@crab-dev/wake/federation/dom";

export type DemoProps = Omit<ConfigValue, "nonce"> & { id: string; nonce: string | null };
type DemoModule = {
    default: ComponentType<Record<string, unknown>>;
    meta?: { args?: Record<string, unknown> };
};
type MountedDemo = { dispose: Cleanup; update: (props: DemoProps) => void };

function configuration({ id: _id, nonce, ...config }: DemoProps) {
    return { ...config, nonce: nonce ?? undefined };
}

type DemoLoaders = Readonly<Partial<Record<string, () => Promise<DemoModule>>>>;

export function createDemoLifecycle(loaders: DemoLoaders): IsolatedLifecycle<DemoProps, MountedDemo> {
    return {
        async mount({ mountRoot, props, emit }) {
            const load = loaders[props.id];
            if (!Object.hasOwn(loaders, props.id) || !load) throw new Error("找不到演示");
            const demo = await load();
            const Example = demo.default;
            let mounting = true;
            let update!: MountedDemo["update"];
            function report(error: unknown) {
                if (mounting) throw error;
                emit("crab:demo-error", { message: error instanceof Error ? error.message : String(error) });
                return null;
            }
            function Demo() {
                const [current, setCurrent] = useCell(props);
                update = setCurrent;
                return (
                    <ErrorBoundary fallback={report}>
                        <ConfigProvider {...configuration(current())} className="crab-federated-demo">
                            <Example {...demo.meta?.args} />
                        </ConfigProvider>
                    </ErrorBoundary>
                );
            }
            const dispose = mount(mountRoot, <Demo />);
            mounting = false;
            return { dispose, update };
        },
        update(mounted, { props }) {
            flushSync(() => mounted.update(props));
        },
        unmount(mounted) {
            mounted.dispose();
        },
    };
}

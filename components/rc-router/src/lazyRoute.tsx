import { useCell, useEffect, type Child, type Component } from '@crab-dev/aot-dom';

/** Load the route when it mounts. A dismissed branch ignores pending results. */
export function lazyRoute(load: () => Promise<{ default: Component }>, pending?: Child): Component {
    return function LazyPage() {
        const [content, setContent] = useCell<Child>(() => pending ?? null);
        useEffect(() => {
            let active = true;
            void load().then(({ default: Page }) => {
                if (active) setContent(() => <Page />);
            }, error => {
                if (active) setContent(() => () => { throw error; });
            });
            return () => { active = false; };
        }, []);
        return content;
    };
}

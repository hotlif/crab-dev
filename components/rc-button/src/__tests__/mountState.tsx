import { flushSync, useCell, type Child, type Setter } from '@crab-dev/aot-dom';
import { render } from '@crab-dev/wake/test/dom';

/** Push a new value through the same mounted component and its original DOM nodes. */
export async function mountState<T>(initial: T, content: (read: () => T) => Child) {
    let update!: Setter<T>;
    function Host() {
        const [read, write] = useCell(initial);
        update = write;
        return content(read);
    }
    const view = await render(<Host />);
    return { ...view, update(next: T) { flushSync(() => update(next)); } };
}

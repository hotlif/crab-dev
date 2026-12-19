/** Capture and bubble handlers share one lock for the lifetime of their button. */
export function createClickHandler(inactive: () => boolean, showPressFeedback: () => void):
    <E extends MouseEvent>(read: () => ((event: E) => void | Promise<void>) | undefined, bubble?: boolean) => (event: E) => void {
    let locked = false;
    return <E extends MouseEvent>(
        read: () => ((event: E) => void | Promise<void>) | undefined,
        bubble = false,
    ) => (event: E) => {
        // Both native listeners are always installed. A locked capture means a new click.
        // A locked bubble belongs to the original click and must keep its default action.
        if (inactive() || (locked && !bubble)) {
            event.preventDefault();
            event.stopPropagation();
            return;
        }
        if (bubble && event.detail === 0) showPressFeedback();
        if (locked) return;
        locked = true;
        const unlock = () => { locked = false; };
        try {
            const result = read()?.(event);
            if (result?.then) result.then(unlock, unlock);
            else unlock();
        } catch (error) {
            unlock();
            throw error;
        }
    };
}

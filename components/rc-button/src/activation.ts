/** Capture and bubble handlers share one lock for the lifetime of their button. */
export function createClickHandler(inactive: () => boolean, showPressFeedback: () => void):
    <E extends MouseEvent>(read: () => ((event: E) => void | Promise<void>) | undefined, withFeedback?: boolean) => (event: E) => void {
    let locked = false;
    return <E extends MouseEvent>(
        read: () => ((event: E) => void | Promise<void>) | undefined,
        withFeedback = false,
    ) => (event: E) => {
        if (inactive()) {
            event.preventDefault();
            event.stopPropagation();
            return;
        }
        if (withFeedback && event.detail === 0) showPressFeedback();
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

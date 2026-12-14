
import { useEffect, useRef, type Ref } from "@crab-dev/aot-dom";

export const useKeyDown = (): Ref<KeyboardEvent | null>[] => {
    const keyboardEvent = useRef<KeyboardEvent>(null)
    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            keyboardEvent.current = e;
        }
        const onKeyUp = (e: KeyboardEvent) => {
            keyboardEvent.current = e;
        }
        window.addEventListener("keyup", onKeyUp);
        window.addEventListener("keydown", onKeyDown);
        return () => {
            window.removeEventListener("keydown", onKeyDown);
            window.removeEventListener("keyup", onKeyUp);
        }
    }, [])
    return [keyboardEvent]
}

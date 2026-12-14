import { ErrorBoundary, useCell, type ComponentType, type Child } from '@crab-dev/aot-dom';
import type { RouteErrorBoundaryProps } from './types.js';

interface BoundaryProps {
    locationKey: string;
    fallback: ComponentType<RouteErrorBoundaryProps>;
    children: Child;
}

export default function RouteErrorBoundary(props: BoundaryProps) {
    const [attempt, change] = useCell(0);
    const reset = () => change(value => value + 1);
    let failedAt: string | undefined;
    const fallback = (error: unknown) => {
        failedAt = props.locationKey;
        const Fallback = props.fallback;
        return <Fallback error={error} reset={reset} />;
    };
    let generation = -1;
    let boundary: Child;
    return () => {
        // Track the location even before the first failure is reported.
        const locationKey = props.locationKey;
        // A successful recovery becomes the retained branch. A subsequent
        // healthy navigation must not undo the reset and recreate its page.
        if (generation !== attempt() || (failedAt !== undefined && failedAt !== locationKey)) {
            generation = attempt();
            failedAt = undefined;
            boundary = <ErrorBoundary fallback={fallback}>{props.children}</ErrorBoundary>;
        }
        return boundary;
    };
}

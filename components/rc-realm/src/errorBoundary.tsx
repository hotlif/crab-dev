import { ErrorBoundary, type Child } from '@crab-dev/aot-dom';

interface RealmErrorBoundaryProps {
    onRenderError: (error: unknown) => void;
    children: Child;
}

export function RealmErrorBoundary(props: RealmErrorBoundaryProps) {
    return <ErrorBoundary fallback={error => {
        props.onRenderError(error);
        return null;
    }}>{props.children}</ErrorBoundary>;
}

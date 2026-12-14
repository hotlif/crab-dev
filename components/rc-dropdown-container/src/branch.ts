import { createContext, useContext, useEffect, type Context } from '@crab-dev/aot-dom';

interface Branch {
    descendants: Set<Branch>;
    contains(target: EventTarget | null): boolean;
}

export const BranchContext: Context<Branch | null> = createContext<Branch | null>(null);

/** A portalled child remains in its parent's interaction branch, never a sibling's. */
export function useBranch(root: () => HTMLElement | null, floating: () => HTMLElement | null): Branch {
    const parent = useContext(BranchContext);
    const descendants = new Set<Branch>();
    const branch: Branch = {
        descendants,
        contains(target) {
            const element = root();
            const NodeClass = element?.ownerDocument.defaultView?.Node;
            if (!element || !NodeClass || !(target instanceof NodeClass)) return false;
            if (element.contains(target) || floating()?.contains(target)) return true;
            for (const child of descendants) if (child.contains(target)) return true;
            return false;
        },
    };
    useEffect(() => {
        parent?.descendants.add(branch);
        return () => { parent?.descendants.delete(branch); };
    }, []);
    return branch;
}

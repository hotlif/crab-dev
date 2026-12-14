import type { ComponentProps, Key } from "@crab-dev/aot-dom";

type LayoutProps = ComponentProps<(typeof import('../layout.js'))['default']>;

export function verifySidebarSelectionContract(keys: Key[] | undefined): LayoutProps[] {
    const readOnly: LayoutProps = { sidebarSelectedKeys: ['users', 0] };
    const empty: LayoutProps = { sidebarSelectedKeys: [] };
    const forwarded: LayoutProps = { sidebarSelectedKeys: keys };
    // @ts-expect-error Menu selection accepts DOM keys. Business route objects require an explicit mapping.
    const invalid: LayoutProps = { sidebarSelectedKeys: [{ path: '/users' }] };
    return [readOnly, empty, forwarded, invalid];
}

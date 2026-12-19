import type { NavigationProps } from "@crab-dev/wake/docs";
import { createContext } from "@crab-dev/aot-dom";

export const navigationCategories = [
    { id: "start", title: "开始", heading: "开始使用", slug: "/guides/getting-started" },
    { id: "components", title: "组件", heading: "组件", slug: "/learn/components" },
    { id: "design", title: "设计", heading: "设计", slug: "/design" },
    { id: "tools", title: "维护", heading: "组件库维护", slug: "/guides/contributing" },
] as const;

export type NavigationCategory = typeof navigationCategories[number]["id"];
export interface DocumentNavigationState {
    category: NavigationCategory | null;
    sidebarId: string;
    mobileExpanded?: Set<string>;
    mobileFinder?: { query: string; filtering: boolean; purpose: boolean; collapsed: string[] };
    presentation?: "desktop" | "mobile";
    select: (category: NavigationCategory | null) => void;
}
export const NavigationSource = createContext<((value: NavigationProps) => void) | null>(null);
export const DocumentNavigationContext = createContext<DocumentNavigationState | null>(null);

export function categoryForPath(path: string): NavigationCategory | null {
    const slug = path.replace(/^\//, "").replace(/\/$/, "");
    if (slug.startsWith("components/") || slug === "learn/components") return "components";
    if (slug === "design" || slug.startsWith("design/") || ["guides/design-styles", "guides/component-sizing", "guides/design-coverage"].includes(slug)) return "design";
    if (["guides/toolchain", "guides/contributing", "guides/dependencies"].includes(slug)) return "tools";
    return slug.startsWith("guides/") ? "start" : null;
}

import * as baseStyles from "./styles/base.js";
import { useContext, type Ref } from "@crab-dev/aot-dom";
import type { HeaderProps } from "@crab-dev/wake/docs";
import Button from "@crab-dev/rc-button";
import { isSearchShortcut, SearchReturnFocusContext } from "./ui/search-return-focus.js";

export const modes = ["light", "dark", "system"] as const;
type Mode = (typeof modes)[number];
export type Theme = HeaderProps["theme"];
export const names = { light: "浅色", dark: "深色", system: "跟随系统" };
type TriggerRef = Ref<HTMLButtonElement | null>;

export function ThemeIcon({ mode }: { mode: Mode }) {
    return <svg className={baseStyles.toolIcon} viewBox="0 0 20 20" aria-hidden="true">
        {mode === "light" ? <><circle cx="10" cy="10" r="3.5" /><path d="M10 1.5v2M10 16.5v2M1.5 10h2M16.5 10h2M4 4l1.4 1.4M14.6 14.6 16 16M4 16l1.4-1.4M14.6 5.4 16 4" /></>
            : mode === "dark" ? <path d="M16.8 11.3A7 7 0 0 1 8.7 3.2a7 7 0 1 0 8.1 8.1Z" />
                : <><rect x="2.5" y="3" width="15" height="10.5" rx="1.5" /><path d="M10 13.5V17M6 17h8" /></>}
    </svg>;
}

export function ThemeButton({ theme, trigger, menuId, open, setOpen, cancel }: {
    theme: Theme;
    trigger: TriggerRef;
    menuId?: string;
    open: boolean;
    setOpen: (open: boolean) => void;
    cancel?: () => void;
}) {
    const searchReturnFocus = useContext(SearchReturnFocusContext);
    return <Button ref={trigger} appearance="text" className="crab-docs-theme-trigger"
            aria-label={`文档外观：${names[theme.theme]}`} title={`外观：${names[theme.theme]}`}
            aria-haspopup="menu" aria-expanded={open} aria-controls={open ? menuId : undefined}
            icon={<ThemeIcon mode={theme.theme} />} onClick={() => setOpen(!open)}
            onBlur={cancel} onKeyDown={event => {
                if (open && isSearchShortcut(event) && searchReturnFocus) searchReturnFocus.current = true;
                if (event.key === "ArrowDown" || event.key === "ArrowUp") { event.preventDefault(); setOpen(true); }
                if (event.key === "Escape") setOpen(false);
            }} />;
}

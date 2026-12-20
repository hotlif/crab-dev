import { cx } from "@crab-dev/css";
import * as designStyles from "./designStyles.js";
import * as baseStyles from "./styles/base.js";
import * as responsiveStyles from "./styles/responsive.js";
import { useContext, useEffect, useId, useLayoutEffect, useRef, type Ref } from "@crab-dev/aot-dom";
import Button from "@crab-dev/rc-button";
import DropdownContainer, { useDropdownContext } from "@crab-dev/rc-dropdown-container";
import { DEFAULT_SITE_DESIGN } from "./siteContext.js";
import { isSearchShortcut, SearchReturnFocusContext } from "./ui/search-return-focus.js";

import { ThemeButton, ThemeIcon, modes, names, type Theme } from "./themeButton.js";

type TriggerRef = Ref<HTMLButtonElement | null>;

function ThemeTrigger({ theme, menuId, trigger }: { theme: Theme; menuId: string; trigger: TriggerRef }) {
    const { state, dispatch, refs } = useDropdownContext<HTMLSpanElement>();
    useLayoutEffect(() => { trigger.current?.focus({ preventScroll: true }); }, []);
    return <span className={baseStyles.themeControl} ref={refs.setReference}>
        <ThemeButton theme={theme} trigger={trigger} menuId={menuId} open={state.open}
            setOpen={open => dispatch({ type: "setOpen", payload: open })} />
    </span>;
}

function ThemeOptions({ theme, menuId, trigger }: { theme: Theme; menuId: string; trigger: TriggerRef }) {
    const { state, dispatch } = useDropdownContext();
    const searchReturnFocus = useContext(SearchReturnFocusContext);
    const menu = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (!state.open || !menu.current) return;
        const node = menu.current;
        const popup = node.closest(".crab-docs-theme-popup");
        // Positioning temporarily hides the popup, so native autoFocus may run
        // too early. Observe this site's surface only until it can take focus.
        const focusCurrent = () => {
            if (getComputedStyle(node).visibility === "hidden") return false;
            if (document.activeElement === trigger.current || node.contains(document.activeElement)) {
                node.querySelector<HTMLButtonElement>('[role="group"][aria-label="明暗模式"] [aria-checked="true"]')?.focus({ preventScroll: true });
            }
            return true;
        };
        if (focusCurrent() || !popup) return;
        const observer = new MutationObserver(() => { if (focusCurrent()) observer.disconnect(); });
        observer.observe(popup, { attributes: true });
        return () => observer.disconnect();
    });
    const close = () => {
        dispatch({ type: "setOpen", payload: false });
        trigger.current?.focus({ preventScroll: true });
    };
    return <div ref={menu} id={menuId} role="menu" aria-label="文档外观" className={cx(designStyles.themeOptions, designStyles.selection, baseStyles.themeOptions, responsiveStyles.themeOptions)}
        onKeyDown={event => {
            if (isSearchShortcut(event)) {
                if (searchReturnFocus) searchReturnFocus.current = true;
                return;
            }
            if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); close(); return; }
            // Refocus the trigger before the browser applies normal Tab navigation.
            if (event.key === "Tab") { close(); return; }
            const options = [...event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]')];
            const current = options.findIndex(option => option === event.target);
            const next = event.key === "ArrowDown" ? (current + 1) % options.length
                : event.key === "ArrowUp" ? (current + options.length - 1) % options.length
                    : event.key === "Home" ? 0 : event.key === "End" ? options.length - 1 : undefined;
            if (next !== undefined) { event.preventDefault(); options[next]?.focus(); }
        }}>
        <div role="group" aria-label="明暗模式">
            <span className={baseStyles.themeGroupLabel} aria-hidden="true">明暗模式</span>
            {modes.map(mode => <Button key={mode} appearance="text" className="crab-docs-theme-option" role="menuitemradio" aria-checked={theme.theme === mode}
                tabIndex={-1}
                onClick={() => { theme.setTheme(mode); close(); }}>
                <span className={baseStyles.themeOptionContent}>
                    <ThemeIcon mode={mode} />
                    <span className={cx(baseStyles.themeOptionLabel, "crab-docs-theme-option-label")}>{names[mode]}</span>
                    <span className={baseStyles.themeCheck} aria-hidden="true">{theme.theme === mode ? "✓" : ""}</span>
                </span>
            </Button>)}
        </div>
    </div>;
}

export default function ThemeMenu({ theme }: { theme: Theme }) {
    const menuId = useId();
    // DOM reference for menu dismissal and focus restoration; never read during render.
    const trigger = useRef<HTMLButtonElement>(null);
    const popupProps = { className: cx(baseStyles.themePopup, "crab-docs-theme-popup"), "data-crab-design": DEFAULT_SITE_DESIGN, get "data-theme"() { return theme.resolved; } };
    return <DropdownContainer className="crab-docs-theme-switch" defaultOpen closeOnFocusOut
        floatingContainerProps={popupProps}
        overlay={<ThemeOptions theme={theme} menuId={menuId} trigger={trigger} />}>
        <ThemeTrigger theme={theme} menuId={menuId} trigger={trigger} />
    </DropdownContainer>;
}

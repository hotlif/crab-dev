import * as baseStyles from "./styles/base.js";
import { bind, useCell, useEffect, useRef } from "@crab-dev/aot-dom";
import { ThemeButton, type Theme } from "./themeButton.js";

export default function ThemeSwitch({ theme }: { theme: Theme }) {
    const trigger = useRef<HTMLButtonElement>(null);
    const [menu, setMenu] = useCell<typeof import("./themeMenu.js")>();
    const [failed, setFailed] = useCell(false);
    // A second click, Escape, blur or unmount cancels a pending open.
    let pending: object | null = null;
    const cancel = () => { pending = null; };
    useEffect(() => cancel, []);
    const request = (open: boolean) => {
        if (!open || pending) return cancel();
        const intent = {};
        pending = intent;
        setFailed(false);
        void import("./themeMenu.js").then(module => {
            if (pending === intent) setMenu(module);
        }, () => {
            if (pending !== intent) return;
            cancel();
            setFailed(true);
        });
    };
    return bind(() => {
        const module = menu();
        if (module) return <module.default theme={theme} />;
        return <div className="crab-docs-theme-switch">
            <span className={baseStyles.themeControl}>
                <ThemeButton theme={theme} trigger={trigger} open={false} setOpen={request} cancel={cancel} />
            </span>
            {failed() && <span role="status">外观菜单加载失败，请重试</span>}
        </div>;
    }, () => [menu()]);
}

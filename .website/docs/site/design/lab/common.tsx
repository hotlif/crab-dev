import { useId, useRef, useState, type Ref, type Child } from "@crab-dev/aot-dom";
import Button from "@crab-dev/rc-button";
import DropdownContainer, { useDropdownContext } from "@crab-dev/rc-dropdown-container";
import Icon, { type Glyph } from "./icons.js";

export type Notice = (message: string, undo?: () => void, failure?: boolean) => void;
export interface Choice {
    title: string;
    icon: Glyph;
    action: () => void;
}

export function ExperimentTools({ children, active }: { children: Child; active: boolean }) {
    const [open, setOpen] = useState(false);
    const id = useId();
    return <aside className="experiment-tools" aria-label="场景调试">
        <Button appearance="text" size="xs" type="button" data-lab-tool="true"
            icon={<Icon name="layers" size={15} />} aria-expanded={open} aria-controls={id}
            onClick={() => setOpen(!open)}>实验工具</Button>
        {active && !open && <span className="micro">已启用</span>}
        <div id={id} hidden={!open}>{open && children}</div>
    </aside>;
}

export function options(values: string[]) {
    return values.map(value => ({ label: value, value }));
}

export function download(url: string, name: string) {
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    link.click();
}

export async function downloadImage(source: string, filename: string, filter = "none") {
    const original = new Image();
    original.src = source;
    await original.decode();
    const canvas = document.createElement("canvas");
    canvas.width = original.naturalWidth;
    canvas.height = original.naturalHeight;
    const ctx = canvas.getContext("2d")!;
    ctx.filter = filter;
    ctx.drawImage(original, 0, 0);
    download(canvas.toDataURL("image/png"), filename + ".png");
}

type Anchor = { trigger: Ref<HTMLSpanElement | null>; id: string; label: string; compact?: boolean };

function MenuTrigger({ trigger, id, label, compact }: Anchor) {
    const { refs, state, dispatch } = useDropdownContext<HTMLSpanElement>();
    return <span ref={trigger}><span className="lab-inline" ref={refs.setReference}>
        <Button aria-label={label} appearance={compact ? "text" : "outlined"}
            aria-expanded={state.open} aria-controls={state.open ? id : undefined}
            icon={compact ? <Icon name="more" /> : undefined}
            iconAfter={!compact ? <Icon name="down" /> : undefined}
            onClick={() => dispatch({ type: "setOpen", payload: !state.open })}
            onKeyDown={event => {
                if (event.key === "ArrowDown") {
                    event.preventDefault();
                    dispatch({ type: "setOpen", payload: true });
                }
            }}>{compact ? undefined : label}</Button>
    </span></span>;
}

function MenuPanel({ trigger, id, label, items }: Anchor & { items: Choice[] }) {
    const { dispatch } = useDropdownContext();
    function close() {
        dispatch({ type: "setOpen", payload: false });
        trigger.current?.querySelector("button")?.focus();
    }
    return <div id={id} className="lab-menu" role="group" aria-label={label}
        ref={node => { node?.querySelector("button")?.focus(); }}
        onKeyDown={event => {
            if (event.key === "Escape") { event.preventDefault(); close(); return; }
            if (!["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
            event.preventDefault();
            const buttons = Array.from(event.currentTarget.querySelectorAll("button"));
            const index = buttons.findIndex(button => button === document.activeElement);
            const step = event.key === "ArrowUp" ? -1 : 1;
            buttons[event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1
                : (index + step + buttons.length) % buttons.length]?.focus();
        }}>
        {items.map(item => <Button data-lab-tool="true" appearance="text" type="button" key={item.title}
            onClick={() => { close(); item.action(); }}><Icon name={item.icon} />{item.title}</Button>)}
    </div>;
}

export function Dropdown({ label, compact, items }: { label: string; compact?: boolean; items: Choice[] }) {
    const trigger = useRef<HTMLSpanElement>(null);
    const id = useId();
    return <DropdownContainer overlay={<MenuPanel trigger={trigger} id={id} label={label} items={items} />}>
        <MenuTrigger trigger={trigger} id={id} label={label} compact={compact} />
    </DropdownContainer>;
}

export function Example({ title, name, children, tool, className = "" }: {
    title: string; name: string; children: Child; tool?: Child; className?: string;
}) {
    return <section className={"lab-box demo " + className} aria-label={name}>
        <div className="demo-head"><h2>{title}<span>{name}</span></h2>{tool}</div>
        <div className="demo-content">{children}</div>
    </section>;
}

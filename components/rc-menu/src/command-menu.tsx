import { bind, useId, useLayoutEffect, useRef, useCell, type DOMEvent, type Ref } from '@crab-dev/aot-dom';
import { css } from '@crab-dev/css';
import Button from '@crab-dev/rc-button';
import { useConfig, useLocale } from '@crab-dev/rc-config-provider';
import DropdownContainer, { useDropdownContext } from '@crab-dev/rc-dropdown-container';
import { registerOverlayLayer } from '@crab-dev/rc-hooks/internal';
import { activeElementFor } from './interactions.js';
import token from './token.js';

interface CommandEntryBase {
    id: string;
    label: string;
    disabled?: boolean;
}

export interface CommandMenuAction extends CommandEntryBase {
    onSelect: (event: DOMEvent<HTMLButtonElement, MouseEvent>) => void;
}

export interface CommandMenuBranch extends CommandEntryBase {
    items: readonly CommandMenuAction[];
}

export interface CommandMenuGroup {
    label?: string;
    items: readonly (CommandMenuAction | CommandMenuBranch)[];
}

export interface CommandMenuProps {
    label: string;
    groups: readonly CommandMenuGroup[];
}

const layerStyle = css`inline-size: min(16rem, calc(100vw - 1rem));`;
const menuStyle = css`
    padding: 0.25rem;
    min-inline-size: 0;
    [role="group"] + [role="group"] { margin-block-start: 0.25rem; }
`;
const groupLabelStyle = css`display: block; padding: 0.25rem 0.5rem; font-size: 0.8em; color: ${token.vertical.item.title.color};`;
const rowStyle = css`
    display: flex;
    align-items: center;
    justify-content: space-between;
    inline-size: 100%;
    min-block-size: ${token.vertical.item.title.height};
    padding-inline: ${token.vertical.item.title["padding-inline-start"]} ${token.vertical.item.title["padding-inline-end"]};
    border: none;
    border-radius: ${token.vertical.item.title["border-radius"]};
    color: ${token.vertical.item.title.color};
    background: transparent;
    font: inherit;
    text-align: start;
    overflow-wrap: anywhere;
    cursor: pointer;
    &:hover { background: ${token.vertical.item.title["background-color-hover"]}; }
    &:active { background: ${token.vertical.item.title["background-color-active"]}; }
    &:focus-visible { outline: 2px solid currentColor; outline-offset: -2px; }
    &[aria-disabled="true"] { opacity: 0.55; cursor: default; }
    @media (forced-colors: active) {
        &:focus-visible { outline-color: Highlight; }
        &[aria-disabled="true"] { color: GrayText; opacity: 1; }
    }
`;

type FocusTarget = { edge: 'first' | 'last' } | { id: string };

function Trigger({ label, menuId, onOpen, ref }: {
    label: string;
    menuId: string;
    onOpen: (target: FocusTarget) => void;
    ref: Ref<HTMLButtonElement | null>;
}) {
    const { refs, state, dispatch } = useDropdownContext<HTMLSpanElement>();
    return <span ref={refs.setReference}><Button type="button" appearance="outlined"
        ref={ref}
        aria-haspopup="menu" aria-expanded={bind(() => state.open)} aria-controls={bind(() => state.open ? menuId : undefined)}
        onClick={event => {
            if (state.open) dispatch({ type: 'setOpen', payload: false });
            else {
                event.currentTarget.focus({ preventScroll: true });
                onOpen({ edge: 'first' });
            }
        }}
        onKeyDown={event => {
            if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
            event.preventDefault();
            if (!state.open) onOpen({ edge: event.key === 'ArrowUp' ? 'last' : 'first' });
        }}>{label}</Button></span>;
}

function CommandMenuPopup(props: {
    menuId: string;
    label: string;
    groups: readonly CommandMenuGroup[];
    branch: CommandMenuBranch | null;
    target: FocusTarget;
    triggerRef: Ref<HTMLButtonElement | null>;
    onBranch: (entry: CommandMenuBranch) => void;
    onBack: () => void;
    onExit: () => void;
    onExecute: (action: CommandMenuAction, event: DOMEvent<HTMLButtonElement, MouseEvent>) => void;
}) {
    const node = useRef<HTMLDivElement>(null);
    const config = useConfig();
    const locale = useLocale();
    const { state } = useDropdownContext();
    const back = () => {
        node.current?.focus({ preventScroll: true });
        props.onBack();
    };

    useLayoutEffect(() => {
        const menu = node.current;
        if (!menu || !state.open) return;
        const target = props.target;
        let frame = 0;
        const focus = () => {
            const active = activeElementFor(menu);
            // Placement may finish after the user has already left the menu.
            if (active !== props.triggerRef.current && !menu.contains(active)) return;
            if (getComputedStyle(menu).visibility === 'hidden') {
                frame = requestAnimationFrame(focus);
                return;
            }
            const rows = [...menu.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')];
            const item = 'id' in target ? rows.find(row => row.dataset.commandId === target.id)
                : target.edge === 'last' ? rows.at(-1) : rows[0];
            (item ?? menu).focus();
        };
        focus();
        return () => cancelAnimationFrame(frame);
    }, () => [state.open, props.target, props.branch?.id, props.triggerRef]);

    useLayoutEffect(() => {
        const menu = node.current;
        if (!menu || !state.open || !props.branch) return;
        const layer = registerOverlayLayer(menu, back);
        return () => layer.release({ restoreFocus: false });
    }, () => [state.open, props.branch?.id]);

    const onKeyDown = (event: DOMEvent<HTMLDivElement, KeyboardEvent>) => {
        const toward = config.direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
        const away = config.direction === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
        if (event.defaultPrevented) return;
        if (event.key === 'Tab') {
            props.onExit();
            return;
        }
        const rows = [...event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')];
        const current = rows.findIndex(row => row === event.target);
        const index = event.key === 'Home' ? 0 : event.key === 'End' ? rows.length - 1
            : event.key === 'ArrowDown' ? (current + 1) % rows.length
            : event.key === 'ArrowUp' ? (current <= 0 ? rows.length - 1 : current - 1)
            : -1;
        if (index >= 0) {
            event.preventDefault();
            rows[index]?.focus();
        } else if (event.key === toward && rows[current]?.getAttribute('aria-haspopup') === 'menu') {
            event.preventDefault();
            rows[current].click();
        } else if (event.key === away && props.branch) {
            event.preventDefault();
            back();
        }
    };
    const renderRow = (entry: CommandMenuAction | CommandMenuBranch) => {
        const expandable = 'items' in entry;
        return <button key={entry.id} type="button" tabIndex={-1} role="menuitem"
            data-command-id={entry.id} aria-disabled={entry.disabled || undefined}
            aria-haspopup={expandable ? 'menu' : undefined} className={rowStyle}
            onClick={event => {
                if (entry.disabled) return;
                if (expandable) {
                    node.current?.focus({ preventScroll: true });
                    props.onBranch(entry);
                } else props.onExecute(entry, event);
            }}>
            {entry.label}{expandable && <span aria-hidden="true">{() => config.direction === 'rtl' ? '‹' : '›'}</span>}
        </button>;
    };
    return <div id={props.menuId} className={menuStyle} role="menu" aria-label={bind(() => props.branch?.label ?? props.label)}
        tabIndex={-1} ref={node} onKeyDown={onKeyDown}>
        {bind(() => props.branch ? <>
            <button type="button" tabIndex={-1} role="menuitem" className={rowStyle} onClick={back}>
                {() => locale.locale === 'en-US' ? 'Back' : '返回上一级'}
            </button>
            {props.branch.items.map(renderRow)}
        </> : props.groups.map((group, index) => <div key={group.label ?? index} role="group" aria-label={group.label}>
            {group.label && <span className={groupLabelStyle} aria-hidden="true">{group.label}</span>}
            {group.items.map(renderRow)}
        </div>), () => [props.branch, props.groups])}
    </div>;
}

/** 设备、文件和操作命令的同锚点菜单。 */
export function CommandMenu(props: CommandMenuProps) {
    const menuId = useId();
    const trigger = useRef<HTMLButtonElement>(null);
    const [open, setOpen] = useCell(false);
    const [branchId, setBranchId] = useCell<string>();
    const branch = () => {
        const candidate = props.groups.flatMap(group => group.items).find(entry => entry.id === branchId());
        return candidate && 'items' in candidate && !candidate.disabled ? candidate : null;
    };
    const [target, setTarget] = useCell<FocusTarget>({ edge: 'first' });
    const handleOpen = (next: boolean) => {
        setOpen(next);
        if (!next) setBranchId(undefined);
    };
    const returnToTrigger = () => {
        handleOpen(false);
        trigger.current?.focus({ preventScroll: true });
    };
    return <DropdownContainer open={bind(open)} onOpenChange={handleOpen} closeOnFocusOut
        floatingContainerProps={{ className: layerStyle }}
        overlay={<CommandMenuPopup menuId={menuId} label={bind(() => props.label)} groups={bind(() => props.groups)} branch={bind(branch)} target={bind(target)} triggerRef={trigger}
            onBranch={entry => {
                setBranchId(entry.id);
                setTarget(entry.items.length ? { id: entry.items[0].id } : { edge: 'first' });
            }}
            onBack={() => {
                const current = branch();
                if (current) setTarget({ id: current.id });
                setBranchId(undefined);
            }}
            onExit={returnToTrigger}
            onExecute={(action, event) => {
                action.onSelect(event);
                if (!event.defaultPrevented) returnToTrigger();
            }}/>}>
        <Trigger label={props.label} menuId={menuId} ref={trigger}
            onOpen={next => { setTarget(next); setOpen(true); }}/>
    </DropdownContainer>;
}

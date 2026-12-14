import { bind, mergeProps, useCell, useRef, useId, type DOMEvent, type Key } from '@crab-dev/aot-dom';
import { cx } from "@crab-dev/css";
import { useConfig, type ConfigDirection } from '@crab-dev/rc-config-provider';
import { useMenuPopup } from '../popup.js';
import { type MenuProps, type MenuOpenKeysChangeDetails } from "../menu.js";
import { ItemType, type Item } from "../type.js";
import VerticalNormalMenu from "./normal.js";
import { navigateMenu, menuActivationEvent } from '../keyboard.js';
import { useMenuDisclosure, useMenuSelectionFocus } from '../interactions.js';
import { collapsedRootStyle, collapsedItemStyle, collapsedItemButtonStyle, collapsedItemSelectStyle, collapsedItemOpenStyle, collapsedIconStyle, collapsedFallbackTextStyle, submenuFloatStyle, tooltipStyle } from "./collapsed.styles.js";
const flattenTopLevel = (items: Item[]): Item[] => {
    const result: Item[] = [];
    for (const item of items) {
        if (item.type === ItemType.ItemGroup) {
            result.push(...flattenTopLevel(item.children ?? []));
        } else if (item.type === ItemType.Item) {
            result.push(item);
        } else {
            throw new Error(`[${item.type}] The parameter \`type\` is incorrect, please check.`);
        }
    }
    return result;
};

interface CollapsedItemProps {
    item: Item;
    hint: boolean;
    setHint: (visible: boolean) => void;
    selected: boolean;
    open: boolean;
    direction: ConfigDirection;
    onSelect: (item: Item, event: DOMEvent<HTMLElement, MouseEvent>) => void;
    onLeafSelect: (item: Item, event: DOMEvent<HTMLElement, MouseEvent>) => void;
    onOpenChange: (open: boolean, event?: MenuOpenKeysChangeDetails['event'], dismissal?: 'hover' | 'outside-press') => void;
    baseProps: Omit<CollapsedMenuProps, "items" | "inlineCollapsed" | "className" | "style">;
}

function CollapsedItem(props: CollapsedItemProps) {
    const { item } = props;
    const hasChildren = Boolean(item.children?.length);
    const isOpen = () => hasChildren ? props.open : props.hint;
    const popupId = useId();
    const requestOpen = (next: boolean, event?: Event, dismissal?: 'hover' | 'outside-press') => {
        if (!hasChildren) { props.setHint(next); return; }
        if (next !== props.open) props.onOpenChange(next, event, dismissal);
    };
    const popup = useMenuPopup({
        open: isOpen, onOpenChange: requestOpen, collapsed: true,
        placement: () => props.direction === 'rtl' ? 'left-start' : 'right-start',
    });
    return (
        <li className={collapsedItemStyle} ref={popup.reference}>
            <div
                ref={popup.trigger}
                role="menuitem"
                tabIndex={0}
                data-menu-item=""
                aria-label={item.title}
                aria-haspopup={hasChildren ? "menu" : undefined}
                aria-expanded={bind(() => hasChildren ? props.open : undefined)}
                aria-controls={hasChildren ? popupId : undefined}
                aria-describedby={bind(() => !hasChildren && props.hint ? popupId : undefined)}
                aria-current={bind(() => props.selected ? "true" : undefined)}
                title={hasChildren ? undefined : item.title}
                className={bind(() => cx(collapsedItemButtonStyle, props.selected ? collapsedItemSelectStyle : null, hasChildren && props.open ? collapsedItemOpenStyle : null))}
                onClick={event => {
                    if (hasChildren) requestOpen(!props.open, menuActivationEvent(event.currentTarget) ?? event);
                    else props.setHint(false);
                    props.onSelect(item, event);
                }}
            >
                {item.icon ? <span className={collapsedIconStyle} data-menu-icon="">{item.icon}</span> : (
                    <span className={collapsedFallbackTextStyle}>{item.title?.slice(0, 1)}</span>
                )}
            </div>
            {bind(() => isOpen() ? hasChildren ? (
                <div id={popupId} ref={popup.floating} className={submenuFloatStyle}>
                    <VerticalNormalMenu
                        {...props.baseProps}
                        items={item.children ?? []}
                        onClick={param => {
                            if (!param.item.children?.length) props.onLeafSelect(param.item, param.event);
                            else props.baseProps.onClick?.(param);
                        }}
                    />
                </div>
            ) : item.title ? (
                <div id={popupId} ref={popup.floating} className={tooltipStyle} role="tooltip">{item.title}</div>
            ) : null : null, () => [isOpen()])}
        </li>
    );
}

type CollapsedMenuProps = Omit<MenuProps, 'mode'>;

function VerticalCollapsedMenu(props: CollapsedMenuProps) {
    const config = useConfig();
    const direction = () => props.dir === 'ltr' || props.dir === 'rtl' ? props.dir : config.direction;
    const root = useRef<HTMLUListElement | null>(null);
    const [hint, setHint] = useCell<Key | null>(null);
    const openKeys = () => props.openKeys ?? [];
    const { requestOpen, closeAll } = useMenuDisclosure(openKeys, (keys, details) => props.onOpenKeysChange?.(keys, details), root);
    const captureSelectionFocus = useMenuSelectionFocus(openKeys, root);
    const native = mergeProps(() => {
        const {
            className: _class, openKeys: _open, selectedKeys: _selected, items: _items,
            onSelectedKeysChange: _selection, onOpenKeysChange: _expansion, onClick: _click,
            inlineCollapsed: _collapsed, onKeyDown: _keys, ...attributes
        } = props;
        return attributes;
    });
    const baseProps = {
        get selectedKeys() { return props.selectedKeys; },
        get openKeys() { return props.openKeys; },
        get onSelectedKeysChange() { return props.onSelectedKeysChange; },
        get onOpenKeysChange() { return props.onOpenKeysChange; },
        get onClick() { return props.onClick; },
        get onKeyDown() { return props.onKeyDown; },
    };
    const handleLeafSelect = (item: Item, event: DOMEvent<HTMLElement, MouseEvent>) => {
        captureSelectionFocus(event.currentTarget);
        setHint(null);
        props.onClick?.({ event, item });
        closeAll(item, menuActivationEvent(event.currentTarget) ?? event);
    };
    const handleSelect = (item: Item, event: DOMEvent<HTMLElement, MouseEvent>) => {
        if (!item.children?.length) captureSelectionFocus(event.currentTarget);
        const keys = props.selectedKeys?.includes(item.key) ? [] : [item.key];
        const semanticEvent = menuActivationEvent(event.currentTarget) ?? event;
        props.onSelectedKeysChange?.(keys, { reason: keys.length ? 'select' : 'deselect', item, event: semanticEvent });
        props.onClick?.({ event, item });
        if (!item.children?.length) closeAll(item, semanticEvent);
    };
    return (
        <ul {...native} ref={root} className={bind(() => cx(props.className, collapsedRootStyle))} role="menu"
            onKeyDown={event => {
                const view = event.currentTarget.ownerDocument.defaultView;
                if (view && event.target instanceof view.HTMLElement && event.target.closest('ul') !== event.currentTarget) return;
                props.onKeyDown?.(event);
                navigateMenu(event);
            }}>
            {bind(() => flattenTopLevel(props.items ?? []).map(item => (
                <CollapsedItem key={item.key} item={item}
                    selected={bind(() => props.selectedKeys?.includes(item.key) === true)}
                    open={bind(() => openKeys().includes(item.key))}
                    hint={bind(() => hint() === item.key)}
                    setHint={visible => { if (visible || hint() === item.key) setHint(visible ? item.key : null); }}
                    direction={bind(direction)}
                    onOpenChange={(next, event, dismissal) => requestOpen(item, 1, next, event, dismissal)}
                    onSelect={handleSelect} onLeafSelect={handleLeafSelect} baseProps={baseProps}
                />
            )), () => [props.items])}
        </ul>
    );
}

export default VerticalCollapsedMenu;

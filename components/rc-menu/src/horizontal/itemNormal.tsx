import { bind, useId, type Child, type DOMEvent } from '@crab-dev/aot-dom';
import { useMenuPopup } from '../popup.js';
import { cx } from "@crab-dev/css";
import { type Item } from "../type.js";
import itemStyle from "./styles/itemNormal.styles.js";
import { type MenuProps, type MenuOpenKeysChangeDetails } from "../menu.js";
import { iconArrayBase, iconArrayRight } from "../icon.js";
import { menuActivationEvent } from '../keyboard.js';

interface ItemProps {
    item: Item;
    children: Child[];
    depth: number;
    onClick?: (param: Parameters<NonNullable<MenuProps['onClick']>>[0] & { activationEvent?: DOMEvent<HTMLElement, KeyboardEvent> }) => void;
    selected?: boolean;
    open: boolean;
    onOpenChange?: (open: boolean, event?: MenuOpenKeysChangeDetails['event'], dismissal?: 'hover' | 'outside-press') => void;
}

function ItemNormal(props: ItemProps) {
    const { item } = props;
    const submenuId = useId();
    const triggerId = useId();
    const isRootMenu = props.depth === 1;
    const hasChildren = Boolean(item.children?.length);
    const requestOpen = (next: boolean, event?: Event, dismissal?: 'hover' | 'outside-press') => {
        if (hasChildren && next !== props.open) props.onOpenChange?.(next, event, dismissal);
    };
    const popup = useMenuPopup({
        open: () => props.open,
        placement: () => isRootMenu ? 'bottom-start' : 'right-start',
        onOpenChange: requestOpen,
    });

    return (
        <li
            className={cx(itemStyle.item.base, isRootMenu ? itemStyle.item.withDivider : null)}
            ref={popup.reference}
        >
            <div
                ref={popup.trigger}
                id={triggerId}
                role="button"
                tabIndex={0}
                data-menu-item=""
                aria-current={bind(() => props.selected ? 'page' : undefined)}
                aria-expanded={bind(() => hasChildren ? props.open : undefined)}
                aria-controls={hasChildren ? submenuId : undefined}
                className={cx(itemStyle.item.content, isRootMenu ? null : itemStyle.item.floatTrigger)}
                onClick={event => {
                    const activationEvent = menuActivationEvent(event.currentTarget);
                    if (hasChildren) requestOpen(!props.open, activationEvent ?? event);
                    props.onClick?.({ event, item, activationEvent });
                }}
            >
                {item.icon ? <span className={itemStyle.item.icon} data-menu-icon="">{item.icon}</span> : null}
                <span className={itemStyle.item.title} title={item.title}>{item.title}</span>
                {hasChildren && !isRootMenu ? (
                    <span className={itemStyle.item.leftIcon} aria-hidden="true">
                        <i className={cx(iconArrayBase, iconArrayRight)} />
                    </span>
                ) : null}
            </div>
            {bind(() => props.open && hasChildren ? (
                    <ul
                        id={submenuId}
                        className={cx(itemStyle.submenu.container, itemStyle.submenu.float)}
                        ref={popup.floating}
                    >
                        {props.children}
                    </ul>
            ) : null, () => [props.open])}
        </li>
    );
};

export default ItemNormal;

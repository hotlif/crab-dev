import Button from '@crab-dev/rc-button';
import { useLocale, useConfig } from '@crab-dev/rc-config-provider';
import { css, cx } from '@crab-dev/css';
import { useId, useLayoutEffect, useRef, useState } from '@crab-dev/aot-dom';
import type { DOMEvent, Child } from '@crab-dev/aot-dom';
import { useControllableValue } from '@crab-dev/rc-hooks';
import token from './token.js';
import { useTabIndicator } from './useTabIndicator.js';
import type { TabsBarExtraContent, TabsItem, TabsProps, TabsSize, TabsChangeDetails } from './types.js';
import { rootStyle, barWrapperStyle, barStyle, barListStyle, barLineStyle, itemLineStyle, barCenteredStyle, itemBaseStyle, itemSmallStyle, itemMediumStyle, itemLargeStyle, itemIconStyle, itemActiveStyle, itemDisabledStyle, itemCardStyle, itemCardActiveStyle, itemPillStyle, itemPillActiveStyle, indicatorLabelStyle, indicatorStyle, tabItemWrapperStyle, closeSpaceStyle, closeButtonStyle, extraStyle, contentStyle } from "./tabs.styles.js";
const closePositionStyles = {
    small: css`inset-inline-end: ${token.size.small['padding-inline']};`,
    medium: css`inset-inline-end: ${token.size.medium['padding-inline']};`,
    large: css`inset-inline-end: ${token.size.large['padding-inline']};`,
};

const CloseIcon = () => (
    <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" focusable="false">
        <path
            d="M3.72 3.72a.75.75 0 0 1 1.06 0L8 6.94l3.22-3.22a.75.75 0 1 1 1.06 1.06L9.06 8l3.22 3.22a.75.75 0 1 1-1.06 1.06L8 9.06l-3.22 3.22a.75.75 0 1 1-1.06-1.06L6.94 8 3.72 4.78a.75.75 0 0 1 0-1.06Z"
            fill="currentColor"
        />
    </svg>
);

const itemSizeStyleOf = (size: TabsSize) => {
    if (size === 'small') return itemSmallStyle;
    if (size === 'large') return itemLargeStyle;
    return itemMediumStyle;
};

const isBarExtraContentObject = (
    value: Child | TabsBarExtraContent | undefined,
): value is TabsBarExtraContent => {
    return (
        typeof value === 'object'
        && value !== null
        && !Array.isArray(value)
        && !('type' in (value as Record<string, unknown>))
        && ('left' in (value as Record<string, unknown>) || 'right' in (value as Record<string, unknown>))
    );
};

const resolveBarExtraContent = (value: Child | TabsBarExtraContent | undefined): TabsBarExtraContent => {
    if (value == null || value === false) return {};
    if (isBarExtraContentObject(value)) return value;
    return { right: value as Child };
};

const findEnabledKey = (items: TabsItem[], startIndex: number, step: 1 | -1): string | null => {
    if (items.length === 0) return null;
    const length = items.length;
    for (let offset = 1; offset <= length; offset += 1) {
        const next = (startIndex + step * offset + length) % length;
        const candidate = items[next];
        if (candidate != null && !candidate.disabled) {
            return candidate.key;
        }
    }
    return null;
};

/** Scroll only the tab strip, leaving the surrounding page and panel in place. */
const revealTab = (bar: HTMLDivElement | null, tab: HTMLButtonElement | undefined) => {
    if (!bar || !tab || typeof bar.scrollBy !== 'function') return;
    const bounds = bar.getBoundingClientRect();
    const item = tab.getBoundingClientRect();
    const delta = item.left < bounds.left
        ? item.left - bounds.left
        : item.right > bounds.right ? item.right - bounds.right : 0;
    // Layout reconciliation is immediate, including initialization and reduced motion.
    // DOMRect edges can be fractional while native scrolling quantizes the
    // offset. Round outward so a focused tab never retains a clipped edge.
    if (delta !== 0) bar.scrollBy({ left: delta < 0 ? Math.floor(delta) : Math.ceil(delta), behavior: 'instant' });
};

interface CloseFocusRequest {
    source: HTMLButtonElement;
    bar: HTMLDivElement | null;
    list: HTMLDivElement | null;
    key: string;
    candidates: string[];
    moved: boolean;
    release: () => void;
}

const Tabs = ({
    items,
    value: activeKeyProp,
    defaultValue,
    type = 'line',
    size: sizeProp,
    centered = false,
    destroyInactiveTabPane = false,
    tabBarExtraContent,
    onValueChange,
    onTabClose,
    className,
    ...restProps
}: TabsProps) => {
    const config = useConfig();
    const locale = useLocale();
    const size = () => sizeProp ?? config.size;
    const tabsIdPrefix = 'rc-tabs-' + useId();
    const getTabId = (index: number) => `${tabsIdPrefix}-tab-${index}`;
    const getPanelId = (index: number) => `${tabsIdPrefix}-panel-${index}`;
    const firstEnabledItem = items.find(item => !item.disabled);

    const resolvedDefault = defaultValue
        ?? firstEnabledItem?.key
        ?? items[0]?.key
        ?? '';

    const [activeKey, setActiveKey] = useControllableValue<string, [TabsChangeDetails]>({
        get value() { return activeKeyProp; },
        defaultValue: resolvedDefault,
        onValueChange: (next, details) => onValueChange?.(next, details),
    });
    const registerIndicator = useTabIndicator(() => activeKey, () => type === 'line');

    // Mutable DOM registry for keyboard focus; it never participates in rendering.
    const tabRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
    const barRef = useRef<HTMLDivElement>(null);
    const listRef = useRef<HTMLDivElement>(null);
    // A keyboard close owns focus only until its first commit. A rejected or
    // asynchronous controlled close must not steal focus on a later update.
    const closeFocus = useRef<CloseFocusRequest | null>(null);
    const [closeAttempt, setCloseAttempt] = useState<symbol | null>(null);

    useLayoutEffect(() => () => {
        closeFocus.current?.release();
        closeFocus.current = null;
    }, []);

    useLayoutEffect(() => {
        const request = closeFocus.current;
        if (!request) return;
        closeFocus.current = null;
        request.release();
        const owner = request.source.ownerDocument;
        if (request.moved || items.some(item => item.key === request.key)
            || request.source.isConnected || request.bar !== barRef.current
            || request.list !== listRef.current || !request.bar?.isConnected
            || !request.list?.isConnected
            || (owner.activeElement !== owner.body && owner.activeElement !== owner.documentElement)) return;
        const nextKey = request.candidates.find(key => items.some(item => item.key === key && !item.disabled));
        const nextTab = nextKey ? tabRefs.current.get(nextKey) : undefined;
        nextTab?.focus({ preventScroll: true });
        revealTab(barRef.current, nextTab);
    }, () => [closeAttempt, items]);

    useLayoutEffect(() => {
        if (!items.some(item => item.key === activeKey)) return;
        const revealSelected = () => revealTab(barRef.current, tabRefs.current.get(activeKey));
        revealSelected();
        if (typeof ResizeObserver !== 'function') return;
        const observer = new ResizeObserver(revealSelected);
        if (barRef.current) observer.observe(barRef.current);
        if (listRef.current) observer.observe(listRef.current);
        return () => observer.disconnect();
    }, () => [activeKey, items]);

    const activateKey = (nextKey: string, details: TabsChangeDetails) => setActiveKey(nextKey, details);

    const handleTabClick = (item: TabsItem, event: DOMEvent<HTMLButtonElement, MouseEvent>) => {
        if (item.disabled || item.key === activeKey) return;
        activateKey(item.key, { reason: 'pointer', event });
    };

    const handleTabKeyDown = (
        event: DOMEvent<HTMLButtonElement, KeyboardEvent>,
        item: TabsItem,
        index: number,
    ) => {
        const { key } = event;

        if (key === 'ArrowLeft' || key === 'ArrowRight' || key === 'Home' || key === 'End') {
            event.preventDefault();
            const declaredDirection = event.currentTarget.closest('[dir]')?.getAttribute('dir');
            const rtl = declaredDirection === 'rtl' || (declaredDirection !== 'ltr' && getComputedStyle(event.currentTarget).direction === 'rtl');
            let nextKey: string | null;
            if (key === 'ArrowLeft') {
                nextKey = findEnabledKey(items, index, rtl ? 1 : -1);
            } else if (key === 'ArrowRight') {
                nextKey = findEnabledKey(items, index, rtl ? -1 : 1);
            } else if (key === 'Home') {
                nextKey = findEnabledKey(items, -1, 1);
            } else {
                nextKey = findEnabledKey(items, items.length, -1);
            }
            if (nextKey && nextKey !== activeKey) {
                activateKey(nextKey, { reason: 'keyboard', event });
            }
            if (nextKey) {
                const nextTab = tabRefs.current.get(nextKey);
                nextTab?.focus({ preventScroll: true });
                revealTab(barRef.current, nextTab);
            }
            return;
        }

        if (key === 'Enter' || key === ' ' || key === 'Spacebar') {
            if (!item.disabled && item.key !== activeKey) {
                event.preventDefault();
                activateKey(item.key, { reason: 'keyboard', event });
            }
            return;
        }

        if ((key === 'Delete' || key === 'Backspace') && item.closable && !item.disabled) {
            event.preventDefault();
            const source = event.currentTarget;
            const owner = source.ownerDocument;
            closeFocus.current?.release();
            closeFocus.current = null;
            if (onTabClose && owner.activeElement === source) {
                const request: CloseFocusRequest = {
                    source,
                    bar: barRef.current,
                    list: listRef.current,
                    key: item.key,
                    candidates: [...items.slice(index + 1), ...items.slice(0, index).reverse()].map(candidate => candidate.key),
                    moved: false,
                    release: () => owner.removeEventListener('focusin', trackFocus),
                };
                function trackFocus(focusEvent: FocusEvent) {
                    if (focusEvent.target !== source) request.moved = true;
                }
                owner.addEventListener('focusin', trackFocus);
                closeFocus.current = request;
                setCloseAttempt(Symbol('keyboard-close'));
                try {
                    onTabClose(item.key, event);
                } finally {
                    // Explicit blur/focus during the callback belongs to the caller.
                    // Removing the source itself also blurs it.
                    if (source.isConnected && owner.activeElement !== source) request.moved = true;
                }
            } else {
                onTabClose?.(item.key, event);
            }
        }
    };

    const handleCloseClick = (
        event: DOMEvent<HTMLElement, MouseEvent>,
        item: TabsItem,
    ) => {
        event.stopPropagation();
        if (item.disabled) return;
        onTabClose?.(item.key, event);
    };

    const extraContent = () => resolveBarExtraContent(tabBarExtraContent);

    const registerTabRef = (key: string) => (node: HTMLButtonElement | null) => {
        if (node) {
            tabRefs.current.set(key, node);
            return () => { tabRefs.current.delete(key); };
        }
    };

    const getTypeItemStyles = (isActive: boolean): string => {
        if (type === 'card') {
            return cx.call(undefined, itemCardStyle, isActive ? itemCardActiveStyle : '');
        }
        if (type === 'pill') {
            return cx.call(undefined, itemPillStyle, isActive ? itemPillActiveStyle : '');
        }
        return itemLineStyle;
    };

    // Keep the same button, focus and indicator as labels and indices change.
    function Tab(entry: { item: TabsItem; index: number }) {
        const selected = () => entry.item.key === activeKey;
        const closable = () => entry.item.closable && !entry.item.disabled;
        const tabRef = registerTabRef(entry.item.key);
        const indicatorRef = registerIndicator(entry.item.key);
        const indicator = <span ref={indicatorRef} className={indicatorStyle} aria-hidden="true" />;
        const icon = <span className={itemIconStyle} aria-hidden="true">{() => entry.item.icon}</span>;
        const spacer = <span className={closeSpaceStyle} aria-hidden="true" />;
        const closeAttrs = {
            get 'aria-label'() { return locale.messages.tabs.closeTab; },
            get 'aria-controls'() { return getPanelId(entry.index); },
            get className() { return cx(closeButtonStyle, closePositionStyles[size()]); },
        };
        const closeButton = (
            <Button
                {...closeAttrs}
                type="button"
                appearance="text"
                size="xs"
                tabIndex={-1}
                onClick={event => handleCloseClick(event, entry.item)}
                icon={<CloseIcon />}
            />
        );
        return (
            <div role="presentation" className={tabItemWrapperStyle}>
                <button
                    type="button"
                    ref={tabRef}
                    id={() => getTabId(entry.index)}
                    role="tab"
                    aria-selected={selected}
                    aria-controls={() => getPanelId(entry.index)}
                    aria-disabled={() => entry.item.disabled || undefined}
                    tabIndex={() => selected() ? 0 : -1}
                    disabled={() => entry.item.disabled}
                    className={() => cx(
                        itemBaseStyle, itemSizeStyleOf(size()),
                        selected() && itemActiveStyle,
                        entry.item.disabled && itemDisabledStyle,
                        getTypeItemStyles(selected()),
                        entry.item.className,
                    )}
                    style={() => entry.item.style}
                    onClick={event => handleTabClick(entry.item, event)}
                    onKeyDown={event => handleTabKeyDown(event, entry.item, entry.index)}
                >
                    {() => entry.item.icon == null ? null : icon}
                    <span className={() => type === 'line' ? indicatorLabelStyle : undefined}>
                        {() => entry.item.label}
                        {() => type === 'line' ? indicator : null}
                    </span>
                    {() => closable() ? spacer : null}
                </button>
                {() => closable() ? closeButton : null}
            </div>
        );
    }

    const extraLeft = <div className={extraStyle}>{() => extraContent().left}</div>;
    const extraRight = <div className={extraStyle}>{() => extraContent().right}</div>;
    const panels = () => items.flatMap((item, index) => {
        const selected = activeKey === item.key;
        if (destroyInactiveTabPane && !selected) return [];
        return [<div key={item.key} id={getPanelId(index)} role="tabpanel"
            aria-labelledby={getTabId(index)} hidden={!selected}>
            {item.children}
        </div>];
    });

    return (
        <div {...restProps} className={() => cx(rootStyle, className)}>
            <div className={barWrapperStyle}>
                {() => extraContent().left == null ? null : extraLeft}
                <div
                    ref={barRef}
                    className={() => cx(barStyle, type === 'line' ? barLineStyle : '')}
                    role="tablist"
                    aria-orientation="horizontal"
                >
                    <div ref={listRef} className={() => cx(barListStyle, centered && barCenteredStyle)}>
                        {() => items.map((item, index) => <Tab key={item.key} item={item} index={index} />)}
                    </div>
                </div>
                {() => extraContent().right == null ? null : extraRight}
            </div>
            <div className={contentStyle}>{panels}</div>
        </div>
    );
};

export default Tabs;

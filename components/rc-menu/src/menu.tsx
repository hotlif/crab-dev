import { useControllableValue } from '@crab-dev/rc-hooks';
import { bind, mergeProps, type DOMEvent, type Key, type HTMLAttributes } from '@crab-dev/aot-dom';
import { type Item } from "./type.js";
import VerticalMenu from "./vertical/index.js";
import HorizontalMenu from "./horizontal/index.js";


export interface MenuSelectionChangeDetails {
    reason: 'select' | 'deselect';
    item: Item;
    event?: DOMEvent<HTMLElement, MouseEvent> | DOMEvent<HTMLElement, KeyboardEvent>;
}

export interface MenuOpenKeysChangeDetails {
    reason: 'expand' | 'collapse';
    item: Item;
    event?: DOMEvent<HTMLElement, MouseEvent> | DOMEvent<HTMLElement, KeyboardEvent> | Event;
}

interface BaseMenuProps extends Omit<HTMLAttributes<HTMLUListElement>, "onClick"> {

    /**
     * 垂直、水平、和内嵌模式三种, 默认情况下为垂直模式 `vertical`
     */
    mode?: "vertical" | "horizontal" | "inline"

/**
     * 菜单内容
     */
    items?: Item[]

    /**
     * 仅在 `vertical` / `inline` 模式下生效：是否将菜单收起为仅图标宽度。
     * 收起状态下顶层子菜单通过浮层展开，其他项悬停显示 Tooltip。
     *
     * @default false
     */
    inlineCollapsed?: boolean

    /**
     * 选中时, 进行调用
     */
    onSelectedKeysChange?: (selectedKeys: Key[], details: MenuSelectionChangeDetails) => void

    /**
     * 展开/关闭的回调
     */
    onOpenKeysChange?: (openKeys: Key[], details: MenuOpenKeysChangeDetails) => void

    /**
     * 点击事件
     */
    onClick?: (param: {
        event: DOMEvent<HTMLElement, MouseEvent>,
        item: Item,
    }) => void
}

export type MenuProps = BaseMenuProps &
    ({ /** 受控的选中键集合 */ selectedKeys?: Key[]; defaultSelectedKeys?: never } | { selectedKeys?: never; /** 仅初始化的选中键集合 */ defaultSelectedKeys?: Key[] }) &
    ({ /** 受控的展开键集合 */ openKeys?: Key[]; defaultOpenKeys?: never } | { openKeys?: never; /** 仅初始化的展开键集合 */ defaultOpenKeys?: Key[] });

function Menu(props: MenuProps) {
    const selection = useControllableValue<Key[], [MenuSelectionChangeDetails]>({
        get value() { return props.selectedKeys; },
        defaultValue: props.defaultSelectedKeys ?? [],
        get onValueChange() { return props.onSelectedKeysChange; },
    });
    const expansion = useControllableValue<Key[], [MenuOpenKeysChangeDetails]>({
        get value() { return props.openKeys; },
        defaultValue: props.defaultOpenKeys ?? [],
        get onValueChange() { return props.onOpenKeysChange; },
    });
    const model = mergeProps(() => {
        const {
            mode: _mode, defaultOpenKeys: _defaultOpen, defaultSelectedKeys: _defaultSelection, ...attributes
        } = props;
        return attributes;
    }, {
        get selectedKeys() { return selection[0]; },
        onSelectedKeysChange: selection[1],
        get openKeys() { return expansion[0]; },
        onOpenKeysChange: expansion[1],
    });
    return <>{bind(() => {
        const mode = props.mode ?? 'vertical';
        if (mode === 'horizontal') return <HorizontalMenu {...model} dir={bind(() => props.dir)} />;
        if (mode === 'vertical' || mode === 'inline') return <VerticalMenu {...model} dir={bind(() => props.dir)} />;
        throw new Error('[' + mode + '] The parameter `mode` is incorrect, please check.');
    }, () => [props.mode])}</>;
}

export default Menu;

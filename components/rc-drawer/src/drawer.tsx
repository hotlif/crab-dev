import { acquireScrollLock, registerOverlayLayer, type OverlayLayer } from '@crab-dev/rc-hooks/internal';
import { useConfig, useLocale } from '@crab-dev/rc-config-provider';
import { useConfigStyleBoundary } from '@crab-dev/rc-config-provider/internal';
import { bind, mergeProps, mergeRefs, useEffect, useId, useLayoutEffect, useRef, type Child, type ComponentProps, type DOMEvent } from "@crab-dev/aot-dom";
import { cx } from "@crab-dev/css";
import { useControllableOpen, type ControlledOpenProps, usePresence } from "@crab-dev/rc-hooks";
import Button from "@crab-dev/rc-button";
import { dialogResetStyle, overlayStyle, panelBaseStyle, panelPlacementLeftStyle, panelPlacementRightStyle, panelPlacementTopStyle, panelPlacementBottomStyle, panelSizeSmallHorizontalStyle, panelSizeMediumHorizontalStyle, panelSizeLargeHorizontalStyle, panelSizeSmallVerticalStyle, panelSizeMediumVerticalStyle, panelSizeLargeVerticalStyle, headerStyle, titleStyle, bodyStyle, footerStyle, closeButtonStyle } from "./drawer.styles.js";
export type DrawerPlacement = "left" | "right" | "top" | "bottom";

export type DrawerSize = "small" | "medium" | "large";

export interface DrawerOpenChangeDetails {
    reason: 'close-button' | 'escape' | 'outside-press';
    event: Event;
}

interface DrawerBaseProps extends Omit<ComponentProps<"dialog">, "title" | "open" | "onClose" | "onCancel"> {
    /**
     * 关闭前回调。返回 `false` 或 resolve 为 `false` 时可阻止关闭。
     */
    onClose?: (event: Event) => boolean | Promise<boolean> | void | Promise<void>;

    /**
     * 抽屉标题
     */
    title?: Child;

    /**
     * 抽屉底部操作区
     */
    footer?: Child;

    /**
     * 弹出位置
     * @default "right"
     */
    placement?: DrawerPlacement;

    /**
     * 尺寸阶梯
     * @default "medium"
     */
    size?: DrawerSize;

    /**
     * 是否展示关闭图标按钮
     * @default true
     */
    closable?: boolean;

    /**
     * 点击遮罩是否关闭
     * @default true
     */
    maskClosable?: boolean;

    /**
     * 关闭后是否卸载内容
     * @default true
     */
    shouldResetContent?: boolean;

    /**
     * 关闭按钮的无障碍标签
     * @default "Close"
     */
    closeLabel?: string;
}

export type DrawerProps = DrawerBaseProps & ControlledOpenProps<DrawerOpenChangeDetails>;

/* ────────────────────────────────── Icons ────────────────────────────────── */

const CloseIcon = () => (
    <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        aria-hidden="true"
        focusable="false"
    >
        <line x1="3.5" y1="3.5" x2="12.5" y2="12.5" />
        <line x1="12.5" y1="3.5" x2="3.5" y2="12.5" />
    </svg>
);

/* ────────────────────────────── 辅助：placement 映射 ────────────────────────────── */

const isHorizontalPlacement = (placement: DrawerPlacement): boolean =>
    placement === "left" || placement === "right";

const getPlacementStyle = (placement: DrawerPlacement): string => {
    if (placement === "left") return panelPlacementLeftStyle;
    if (placement === "top") return panelPlacementTopStyle;
    if (placement === "bottom") return panelPlacementBottomStyle;
    return panelPlacementRightStyle;
};

const getSizeStyle = (placement: DrawerPlacement, size: DrawerSize): string => {
    if (isHorizontalPlacement(placement)) {
        if (size === "small") return panelSizeSmallHorizontalStyle;
        if (size === "large") return panelSizeLargeHorizontalStyle;
        return panelSizeMediumHorizontalStyle;
    }
    if (size === "small") return panelSizeSmallVerticalStyle;
    if (size === "large") return panelSizeLargeVerticalStyle;
    return panelSizeMediumVerticalStyle;
};


/* ──────────────────────────────────── 组件 ──────────────────────────────────── */

/**
 * 抽屉：从屏幕边缘滑出的浮层面板，用于承载临时任务、表单、详情等二级内容。
 *
 * 基于原生 `<dialog>` 的 `showModal()` 实现，天然具备焦点陷阱与 ESC 关闭支持。
 */
function Drawer(props: DrawerProps) {
    const boundary = useConfigStyleBoundary();
    const config = useConfig();
    const language = useLocale();
    const control = useControllableOpen<DrawerOpenChangeDetails>({
        get open() { return props.open; },
        defaultOpen: props.defaultOpen,
        get onOpenChange() { return props.onOpenChange; },
    });
    const open = () => control[0];
    const placement = () => props.placement ?? "right";
    const size = () => props.size ?? config.size;
    const dialogRef = useRef<HTMLDialogElement>(null);
    const attach = mergeRefs(dialogRef, props.ref);
    const native = mergeProps(() => {
        const { ref: _ref, className: _className, open: _open, defaultOpen: _defaultOpen, onOpenChange: _onOpenChange, onClose: _onClose, title: _title, footer: _footer, children: _children,
            placement: _placement, size: _size, closable: _closable, maskClosable: _maskClosable, shouldResetContent: _shouldResetContent, closeLabel: _closeLabel, onFocusCapture: _onFocusCapture, ...rest } = props;
        return rest;
    });
    const titleId = useId();
    // Mutable instance state: retain the background lock until the panel has left.
    const restoreScroll = useRef<(() => void) | null>(null);
    const layer = useRef<OverlayLayer | null>(null);
    // Mutable instance: preserve meaningful focus when an exit is reversed.
    const focusedContent = useRef<HTMLElement | null>(null);
    const presence = usePresence<HTMLDivElement>(open, () => {
        dialogRef.current?.close();
        restoreScroll.current?.();
        restoreScroll.current = null;
        layer.current?.release();
        layer.current = null;
        focusedContent.current = null;
    });

    let pendingClose: symbol | undefined;
    // Enter the top layer before painting so the panel and mask start together.
    useLayoutEffect(() => {
        if (!open()) {
            pendingClose = undefined;
            return;
        }
        const node = dialogRef.current;
        if (!node) return;
        restoreScroll.current ??= acquireScrollLock(node);
        layer.current ??= registerOverlayLayer(node);
        if (!node.open) node.showModal();
        else if (layer.current.isTop() && !node.contains(node.ownerDocument.activeElement)
            && focusedContent.current?.isConnected && !focusedContent.current.closest('[inert]')) {
            focusedContent.current.focus({ preventScroll: true });
        }
    }, () => [open()]);

    let disposed = false;
    useEffect(() => () => {
        disposed = true;
        restoreScroll.current?.();
        restoreScroll.current = null;
        layer.current?.release();
        layer.current = null;
    }, []);

    const requestClose = async (event: Event, reason: DrawerOpenChangeDetails["reason"]) => {
        if (disposed || pendingClose || !open()) return;
        const request = Symbol();
        pendingClose = request;
        try {
            const resolved = await props.onClose?.(event);
            if (disposed || pendingClose !== request || resolved === false || !open()) return;
            control[1](false, { reason, event });
        } finally {
            if (pendingClose === request) pendingClose = undefined;
        }
    };

    const handleMaskClick = (event: DOMEvent<HTMLDivElement, MouseEvent>) => {
        if (props.maskClosable === false) return;
        if (layer.current?.isTop()) void requestClose(event, "outside-press");
    };

    const handleCloseButtonClick = (event: DOMEvent<HTMLButtonElement, MouseEvent>) => {
        void requestClose(event, "close-button");
    };

    const handleDialogCancel = (event: DOMEvent<HTMLDialogElement>) => {
        if (event.target !== event.currentTarget) return;
        // 原生 dialog 在 ESC 键下触发 cancel 事件；拦截后走统一关闭流程，保留动画
        event.preventDefault();
        if (layer.current?.isTop()) void requestClose(event, "escape");
    };

    const visible = () => presence.present || props.shouldResetContent === false;
    const hasHeader = () => Boolean(props.title) || props.closable !== false;

    return (
        <dialog
            {...boundary.attributes}
            ref={attach}
            className={bind(() => cx(dialogResetStyle, boundary.className, props.className))}
            onCancel={handleDialogCancel}
            aria-modal="true"
            aria-labelledby={bind(() => props.title && !props['aria-label'] ? titleId : undefined)}
            {...native}
            onFocusCapture={event => {
                const ElementClass = event.currentTarget.ownerDocument.defaultView?.HTMLElement;
                if (ElementClass && event.target instanceof ElementClass) focusedContent.current = event.target;
                props.onFocusCapture?.(event);
            }}
        >
            {boundary.brandStyle}
            {bind(() => visible() && (
                <>
                    <div
                        key="overlay"
                        data-state={bind(() => presence.state)}
                        inert={bind(() => !open())}
                        className={overlayStyle}
                        onClick={handleMaskClick}
                        role="presentation"
                        data-testid="drawer-overlay"
                    />
                    <div
                        key="panel"
                        ref={presence.ref}
                        data-state={bind(() => presence.state)}
                        inert={bind(() => !open())}
                        className={bind(() => cx(panelBaseStyle, getPlacementStyle(placement()), getSizeStyle(placement(), size())))}
                        role="document"
                        data-placement={bind(placement)}
                        data-size={bind(size)}
                    >
                        {bind(() => hasHeader() && (
                            <div className={headerStyle}>
                                <div id={titleId} className={titleStyle} title={bind(() => typeof props.title === "string" ? props.title : undefined)}>
                                    {() => props.title}
                                </div>
                                {bind(() => props.closable !== false && (
                                    <Button
                                        type="button"
                                        appearance="text"
                                        className={closeButtonStyle}
                                        onClick={handleCloseButtonClick}
                                        aria-label={bind(() => props.closeLabel ?? language.messages.common.close)}
                                        icon={<CloseIcon />}
                                    />
                                ), () => [props.closable !== false])}
                            </div>
                        ), () => [hasHeader()])}
                        <div className={bodyStyle}>
                            {() => props.children}
                        </div>
                        {bind(() => props.footer ? <div className={footerStyle}>{() => props.footer}</div> : null,
                            () => [Boolean(props.footer)])}
                    </div>
                </>
            ), () => [visible()])}
        </dialog>
    );
}

export default Drawer;

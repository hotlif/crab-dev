import { acquireScrollLock, registerOverlayLayer, type OverlayLayer } from '@crab-dev/rc-hooks/internal';

import { css, cx } from "@crab-dev/css";
import { bind, mergeProps, mergeRefs, useCell, useEffect, useId, useLayoutEffect, useRef, type Child, type ComponentProps, type DOMEvent, type RefTarget } from "@crab-dev/aot-dom";
import RcButton, { TokenVars as buttonVars } from "@crab-dev/rc-button";
import { usePresence, useControllableOpen, type ControlledOpenProps } from "@crab-dev/rc-hooks";
import { useLocale } from "@crab-dev/rc-config-provider";
import { useConfigStyleBoundary } from '@crab-dev/rc-config-provider/internal';

import token from "./token.js";

/**
 * 国际化内容
 */
interface DialogI18n {
    /**
     * 确认按钮文本
     */
    confirmText?: string;

    /**
     * 取消按钮文本
     */
    cancelText?: string;
}

type DialogResultHandler = (
    event?: DOMEvent<HTMLElement, MouseEvent>,
) => boolean | void | Promise<boolean | void>;

export interface DialogOpenChangeDetails {
    reason: 'confirm' | 'cancel' | 'close' | 'escape' | 'outside-press' | 'native-close';
    event?: DOMEvent<HTMLElement, MouseEvent> | KeyboardEvent | Event;
}

interface DialogBaseProps extends Omit<
    ComponentProps<"dialog">,
    "title" | "open" | "onCancel" | "onClose"
> {

    /**
     * 对话框根元素（原生 dialog）的 ref
     */
    ref?: RefTarget<HTMLDialogElement>;

    /**
     * 国际化内容
     */
    i18n?: DialogI18n;

    /**
     *  标题
     */
    title?: Child;

    /** 自定义标题区；undefined 使用默认标题和关闭按钮，null 隐藏。自定义时需提供可访问名称。 */
    header?: Child;

    /** 自定义操作区；undefined 使用默认取消和确定按钮，null 隐藏。 */
    footer?: Child;

    /**
     * 是否在关闭的时候重置内容
     */
    shouldResetContent?: boolean

    /**
     * 点击遮罩（对话框外部区域）是否触发取消并关闭，默认 `false`
     */
    maskClosable?: boolean

    /**
     * 确定按钮点击时触发的事件，返回 `false` 则保持对话框打开，其余情况关闭
     */
    onConfirm?: DialogResultHandler

    /**
     * 取消按钮点击时触发的事件，返回 `false` 则保持对话框打开，其余情况关闭
     */
    onCancel?: DialogResultHandler

}

export type DialogProps = DialogBaseProps & ControlledOpenProps<DialogOpenChangeDetails>;

const colorOverlayBackgroundColor = token.overlay['background-color'];
const colorDialogBackgroundColor = token.root['background-color'];

const dimensionMinWidth = token.root['min-width'];
const dimensionPadding = token.root.padding;
const dimensionBorderRadius = token.root['border-radius'];
const dimensionFooterMarginTop = token.footer['margin-top'];
const dimensionFooterButtonSpacing = token.footer.button.margin;
const dimensionHeadingMarginBottom = token.heading['margin-bottom'];

const typographyHeadingFontWeight = token.heading['font-weight'];
const typographyHeadingFontSize = token.heading['font-size'];
const typographyHeadingLineHeight = token.heading['line-height'];

const elevationBoxShadow = token.root['box-shadow'];

const top = token.root.top;

const fadeStyle = css`
    opacity: 1;
    transition: opacity ${token.motion.fade.transition};
    @starting-style { opacity: 0; }
    &[data-state="closed"] { opacity: 0; transition: opacity ${token.motion.interaction.transition}; }

    @media (prefers-reduced-motion: reduce) {
        &, &[data-state="closed"] { transition: none; }
    }
`;

const contentMotionStyle = css`
    opacity: 1;
    translate: 0 0;
    transition: opacity ${token.motion.fade.transition}, translate ${token.motion.spatial.transition};
    @starting-style { opacity: 0; translate: 0 ${token.motion.offset.translate}; }
    &[data-state="closed"] {
        opacity: 0; translate: 0 ${token.motion.offset.translate};
        transition: opacity ${token.motion.interaction.transition}, translate ${token.motion.exit.transition};
    }

    @media (prefers-reduced-motion: reduce) {
        &, &[data-state="closed"] { transition: none; }
    }
`;


const dialogReset = css`
  border: none;
  outline: none;
`

function Dialog(props: DialogProps) {
    const boundary = useConfigStyleBoundary();
    const language = useLocale();
    const control = useControllableOpen<DialogOpenChangeDetails>({
        get open() { return props.open; },
        defaultOpen: props.defaultOpen,
        get onOpenChange() { return props.onOpenChange; },
    });
    const open = () => control[0];
    const dialogRef = useRef<HTMLDialogElement>(null);
    const attach = mergeRefs(dialogRef, props.ref);
    const native = mergeProps(() => {
        const { ref: _ref, className: _className, open: _open, defaultOpen: _defaultOpen, onOpenChange: _onOpenChange, title: _title, header: _header, footer: _footer, children: _children,
            shouldResetContent: _shouldResetContent, maskClosable: _maskClosable, onConfirm: _onConfirm, onCancel: _onCancel, onFocusCapture: _onFocusCapture, i18n: _i18n, ...rest } = props;
        return rest;
    });
    // Mutable instance state: hold the scroll restoration through the entire exit.
    const restoreScroll = useRef<(() => void) | null>(null);
    const layer = useRef<OverlayLayer | null>(null);
    // Mutable instance: restore an in-panel focus displaced by inert on a reversal.
    const focusedContent = useRef<HTMLElement | null>(null);
    const [pendingAction, setPendingAction] = useCell<"confirm" | "cancel" | "close" | null>(null);
    const pending = () => pendingAction() !== null;
    const cancelText = () => props.i18n?.cancelText ?? language.messages.common.cancel;
    const confirmText = () => props.i18n?.confirmText ?? language.messages.common.confirm;
    const titleId = useId();
    const presence = usePresence<HTMLDivElement>(open, () => {
        dialogRef.current?.close();
        restoreScroll.current?.();
        restoreScroll.current = null;
        layer.current?.release();
        layer.current = null;
        focusedContent.current = null;
    });
    const visible = () => presence.present || props.shouldResetContent === false;

    // An external close can interrupt a confirmation before its promise settles.
    let opening = 0;
    useLayoutEffect(() => {
        if (!open()) {
            opening++;
            setPendingAction(null);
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

    const settle = async (
        action: "confirm" | "cancel" | "close",
        handler: DialogResultHandler | undefined,
        event?: DOMEvent<HTMLElement, MouseEvent>,
        reason: DialogOpenChangeDetails["reason"] = action,
        nativeEvent?: Event,
    ) => {
        // 回调在途时忽略再次触发（ESC / 遮罩点击不受按钮 disabled 保护）
        if (pending() || disposed || !open()) return;
        const startedIn = opening;
        setPendingAction(action);
        try {
            const result = await handler?.(event);
            if (result !== false && !disposed && startedIn === opening && open()) {
                control[1](false, { reason, event: nativeEvent ?? event });
            }
        } finally {
            if (!disposed && startedIn === opening) setPendingAction(null);
        }
    }

    const cancel = (event?: DOMEvent<HTMLElement, MouseEvent>, reason: DialogOpenChangeDetails["reason"] = "cancel", nativeEvent?: Event) => {
        if (pending()) return;
        // Escape / backdrop have no button initiator. Move to the matching action
        // before its siblings become disabled, so an async cancellation keeps focus.
        if (event?.currentTarget.tagName !== "BUTTON") {
            dialogRef.current?.querySelector<HTMLButtonElement>('[data-dialog-action="cancel"]')?.focus();
        }
        void settle("cancel", props.onCancel, event, reason, nativeEvent);
    };

    const confirm = (event?: DOMEvent<HTMLElement, MouseEvent>) => void settle("confirm", props.onConfirm, event);

    return (
        <dialog
            {...boundary.attributes}
            ref={attach}
            aria-labelledby={bind(() => props.header === undefined && props.title && !props["aria-label"] ? titleId : undefined)}
            aria-busy={bind(() => pending() || undefined)}
            onFocusCapture={event => {
                const ElementClass = event.currentTarget.ownerDocument.defaultView?.HTMLElement;
                if (ElementClass && event.target instanceof ElementClass) focusedContent.current = event.target;
                props.onFocusCapture?.(event);
            }}
            className={bind(() => cx(css`
                position: fixed;
                top: ${top};
                bottom: auto;
                margin: 0 auto;
                width: ${dimensionMinWidth};
                height: auto;
                max-width: ${token.root['max-width']};
                max-height: ${token.root['max-height']};
                padding: 0;
                overflow: visible;
                &[open] {
                    display: grid;
                    grid-template: minmax(0, 1fr) / minmax(0, 1fr);
                }
                /* Size the automatic row without imposing a minimum on explicit heights. */
                &::before {
                    content: "";
                    grid-area: 1 / 1;
                    height: ${token.root['min-height']};
                    max-height: 100%;
                    pointer-events: none;
                }
                background: transparent;
                border-radius: ${dimensionBorderRadius};
                &::backdrop {
                    background-color: transparent;
                }
            `, dialogReset, boundary.className, props.className))}
            // 原生 <dialog>（showModal 打开）在按 ESC 时会触发 cancel 事件并直接关闭，绕过受控的 open 状态。
            // 这里拦截原生 cancel，改走受控关闭流程（同时保留退场动画）。
            onCancel={(event) => {
                if (event.target !== event.currentTarget) return;
                event.preventDefault();
                if (layer.current?.isTop()) cancel(undefined, "escape", event);
            }}
            // 兜底：Chrome 对连续第二次 ESC 的关闭不可取消（preventDefault 无效），
            // DOM 已关闭而 open 仍为 true 时在此同步受控状态，避免之后无法再次打开。
            onClose={(event) => {
                // Native close events are queued and may arrive after a new showModal().
                if (event.target !== event.currentTarget || event.currentTarget.open) return;
                if (open()) {
                    control[1](false, { reason: "native-close", event: event });
                }
            }}
            {...native}
        >
            {boundary.brandStyle}
            {bind(() => visible() && (
                <>
                    <div
                        key="overlay"
                        data-state={bind(() => presence.state)}
                        inert={bind(() => !open())}
                        onClick={(event) => {
                            // 遮罩点击属于「外部点击」，阻止冒泡以免触发透传给 <dialog> 的 onClick。
                            event.stopPropagation();
                            // 与 antd Modal 的 maskClosable 对齐：默认点击遮罩不关闭，
                            // 避免表单场景误触丢失内容；需要时显式开启。
                            if (props.maskClosable) {
                                if (layer.current?.isTop()) cancel(event, "outside-press");
                            }
                        }}
                        className={cx(fadeStyle, css`
                            position: fixed;
                            inset: 0;
                            background-color: ${colorOverlayBackgroundColor};
                        `)}
                    />
                    <div
                        key="content"
                        ref={presence.ref}
                        data-state={bind(() => presence.state)}
                        inert={bind(() => !open())}
                        className={cx(contentMotionStyle, css`
                            position: relative;
                            transform: ${token.root.transform};
                            box-sizing: border-box;
                            grid-area: 1 / 1;
                            display: flex;
                            flex-direction: column;
                            & > * { flex-shrink: 0; }
                            overflow: auto;
                            overflow-wrap: anywhere;
                            padding: ${dimensionPadding};
                            border-radius: ${dimensionBorderRadius};
                            border: 1px solid ${token.root['border-color']};
                            box-shadow: ${elevationBoxShadow};
                            backdrop-filter: ${token.material['backdrop-filter']};
                            -webkit-backdrop-filter: ${token.material['backdrop-filter']};
                            background-image: ${token.material['background-image']};
                            background-color: ${colorDialogBackgroundColor};
                            @media (forced-colors: active) { outline: 1px solid CanvasText; box-shadow: none; }
                        `)}
                    >
                        {bind(() => props.header !== undefined ? props.header : <div
                            className={css`
                                display: flex;
                                align-items: flex-start;
                                gap: ${token.heading.gap};
                                margin-bottom: ${dimensionHeadingMarginBottom};
                            `}
                        >
                            <div
                                id={titleId}
                                className={css`
                                    font-weight: ${typographyHeadingFontWeight};
                                    font-size: ${typographyHeadingFontSize};
                                    line-height: ${typographyHeadingLineHeight};
                                    flex: 1;
                                    min-width: 0;
                                `}
                            >
                                {() => props.title}
                            </div>
                            <RcButton
                                type="button"
                                appearance="text"
                                aria-label={bind(() => language.messages.common.close)}
                                disabled={bind(() => pending() && pendingAction() !== "close")}
                                loading={bind(() => pending() && pendingAction() === "close")}
                                className={css`
                                    ${buttonVars['text.color']}: ${token.close.color};
                                    ${buttonVars['text.background-color-hover']}: ${token.close['background-color-hover']};
                                    ${buttonVars['text.background-color-focus']}: ${token.close['background-color-focus']};
                                    ${buttonVars['text.background-color-active']}: ${token.close['background-color-active']};
                                    flex-shrink: 0;
                                    width: ${token.close.width};
                                    height: ${token.close.height};
                                    padding: 0;
                                    @media (pointer: coarse) {
                                        width: ${token.close.touch['min-width']};
                                        height: ${token.close.touch['min-height']};
                                    }
                                `}
                                onClick={(event) => void settle("close", props.onCancel, event)}
                                icon={(
                                    <svg
                                        fillRule="evenodd"
                                        viewBox="64 64 896 896"
                                        focusable="false"
                                        data-icon="close"
                                        width="1em"
                                        height="1em"
                                        fill="currentColor"
                                        aria-hidden="true"
                                    >
                                        <path
                                            d="M799.86 166.31c.02 0 .04.02.08.06l57.69 57.7c.04.03.05.05.06.08a.12.12 0 010 .06c0 .03-.02.05-.06.09L569.93 512l287.7 287.7c.04.04.05.06.06.09a.12.12 0 010 .07c0 .02-.02.04-.06.08l-57.7 57.69c-.03.04-.05.05-.07.06a.12.12 0 01-.07 0c-.03 0-.05-.02-.09-.06L512 569.93l-287.7 287.7c-.04.04-.06.05-.09.06a.12.12 0 01-.07 0c-.02 0-.04-.02-.08-.06l-57.69-57.7c-.04-.03-.05-.05-.06-.07a.12.12 0 010-.07c0-.03.02-.05.06-.09L454.07 512l-287.7-287.7c-.04-.04-.05-.06-.06-.09a.12.12 0 010-.07c0-.02.02-.04.06-.08l57.7-57.69c.03-.04.05-.05.07-.06a.12.12 0 01.07 0c.03 0 .05.02.09.06L512 454.07l287.7-287.7c.04-.04.06-.05.09-.06a.12.12 0 01.07 0z"
                                        />
                                    </svg>
                                )}
                            />
                        </div>, () => [props.header])}
                        <div className={css`
                            flex-grow: 1;
                            &:not(:has(*)) { text-wrap: balance; }
                        `}>
                            {() => props.children}
                        </div>
                        {bind(() => props.footer !== undefined ? props.footer : <div
                            className={css`
                                display: flex;
                                flex-wrap: wrap;
                                justify-content: flex-end;
                                gap: ${dimensionFooterButtonSpacing};
                                margin-top: ${dimensionFooterMarginTop};
                                & > button {
                                    min-width: 0;
                                    max-width: 100%;
                                    height: auto;
                                    min-height: ${token.footer.button['min-height']};
                                    padding-block: ${token.footer.button['padding-block']};
                                    white-space: normal;
                                }
                                & > button > span { min-width: 0; }
                                @media (pointer: coarse) {
                                    & > button { min-height: ${token.close.touch['min-height']}; }
                                }
                            `}
                        >
                            <RcButton
                                data-dialog-action="cancel"
                                appearance="text"
                                className={css`
                                    ${buttonVars['text.color']}: ${token.footer.cancel.color};
                                    ${buttonVars['text.background-color-hover']}: ${token.footer.cancel['background-color-hover']};
                                    ${buttonVars['text.background-color-focus']}: ${token.footer.cancel['background-color-focus']};
                                    ${buttonVars['text.background-color-active']}: ${token.footer.cancel['background-color-active']};
                                    border: ${token.footer.button['border-width']} solid ${token.footer.cancel['border-color']};
                                    &:not([aria-disabled='true']:not([data-is-loading])) {
                                        background-color: ${token.footer.cancel['background-color']};
                                    }
                                `}
                                disabled={bind(() => pending() && pendingAction() !== "cancel")}
                                loading={bind(() => pending() && pendingAction() === "cancel")}
                                onClick={cancel}
                            >
                                {cancelText}
                            </RcButton>
                            <RcButton
                                data-dialog-action="confirm"
                                appearance="primary"
                                className={css`
                                    ${buttonVars['primary.color']}: ${token.footer.confirm.color};
                                    ${buttonVars['primary.background-color']}: ${token.footer.confirm['background-color']};
                                    ${buttonVars['primary.background-color-hover']}: ${token.footer.confirm['background-color-hover']};
                                    ${buttonVars['primary.background-color-focus']}: ${token.footer.confirm['background-color-focus']};
                                    ${buttonVars['primary.background-color-active']}: ${token.footer.confirm['background-color-active']};
                                    border: ${token.footer.button['border-width']} solid ${token.footer.confirm['border-color']};
                                `}
                                disabled={bind(() => pending() && pendingAction() !== "confirm")}
                                loading={bind(() => pending() && pendingAction() === "confirm")}
                                onClick={confirm}
                            >
                                {confirmText}
                            </RcButton>
                        </div>, () => [props.footer])}
                    </div>
                </>
            ), () => [visible()])}
        </dialog>
    )
}

export default Dialog;

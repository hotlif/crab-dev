import { cx } from '@crab-dev/css';
import { bind, mergeRefs } from '@crab-dev/aot-dom';
import { usePresence } from '@crab-dev/rc-hooks';
import { ErrorIcon, InfoIcon, SuccessIcon, WarningIcon } from '@crab-dev/rc-icon';
import { SpinIndicator } from '@crab-dev/rc-spin';
import { vars } from './token.js';
import type { MessageType, MessageProps } from './types.js';
import { baseStyle, progressStyle, iconBaseStyle, contentStyle, successIconStyle, warningIconStyle, errorIconStyle, infoIconStyle, loadingIconStyle, loadingIndicatorStyle } from "./message.styles.js";
/** @deprecated 使用公开的 MessageProps。 */
export type MessageInternalProps = MessageProps;

// ─── 图标颜色映射 ───────────────────────────────────────────────────────────

const iconStyleMap: Record<MessageType, string> = {
    success: successIconStyle,
    warning: warningIconStyle,
    error: errorIconStyle,
    info: infoIconStyle,
    loading: loadingIconStyle,
};

// ─── 默认图标 ───────────────────────────────────────────────────────────────

const getDefaultIcon = (type: MessageType) => {
    if (type === 'success') return <SuccessIcon />;
    if (type === 'warning') return <WarningIcon />;
    if (type === 'error') return <ErrorIcon />;
    if (type === 'loading') return <SpinIndicator className={loadingIndicatorStyle} />;
    return <InfoIcon />;
};

// ─── Message 组件 ────────────────────────────────────────────────────────────

function Message(props: MessageProps) {
    const { type: _type, icon: _icon, content: _content, duration: _duration, remaining: _remaining,
        progressKey: _key, paused: _paused, showProgress: _show, open: _open, onExitComplete: _exit,
        stack: _stack, className: _className, ref, ...rest } = props;
    const open = () => props.open ?? true;
    const type = () => props.type ?? 'info';
    const duration = () => props.duration ?? 3000;
    const remaining = () => Math.max(0, props.remaining ?? duration());
    const presence = usePresence<HTMLDivElement>(open, () => props.onExitComplete?.());
    const attach = mergeRefs(presence.ref, ref);
    const progress = bind(() => props.showProgress !== false && duration() > 0 ? (
        <div aria-hidden="true" data-paused={bind(() => props.paused ?? false)}
            ref={node => {
                node?.style.setProperty(vars['progress.animation-duration'], duration() + 'ms');
                node?.style.setProperty(vars['progress.animation-delay'], Math.min(0, remaining() - duration()) + 'ms');
            }} className={progressStyle} />
    ) : null, () => [props.showProgress, duration(), remaining(), props.progressKey]);

    return bind(() => presence.present ? (
        <div ref={attach} data-state={bind(() => presence.state)}
            data-stack={bind(() => props.stack)} inert={bind(() => !open())}
            role="status" aria-live="polite"
            className={bind(() => cx(baseStyle, props.className))} {...rest}>
            <span className={bind(() => cx(iconBaseStyle, iconStyleMap[type()]))}>
                {bind(() => props.icon ?? getDefaultIcon(type()), () => [props.icon, type()])}
            </span>
            <span className={contentStyle}>{() => props.content}</span>
            {progress}
        </div>
    ) : null, () => [presence.present]);
}

export default Message;

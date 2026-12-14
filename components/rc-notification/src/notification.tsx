import { useLocale } from '@crab-dev/rc-config-provider';
import { cx } from "@crab-dev/css";
import { bind, mergeRefs, type Child, type ComponentProps, type DOMEvent } from "@crab-dev/aot-dom";

import { useControllableOpen, type ControlledOpenProps, usePresence } from "@crab-dev/rc-hooks";
import Button from "@crab-dev/rc-button";

import { notificationStyle, headerStyle, titleStyle, closeStyle, contentStyle, progressStyle } from './notification.styles.js';
import Close from "./icons/close.js";
import { type Direction } from "./types.js";
import { vars } from "./token.js";

export interface NotificationOpenChangeDetails {
    reason: 'close-button';
    event: DOMEvent<HTMLButtonElement, MouseEvent>;
}

interface NotificationBaseProps extends Omit<ComponentProps<'div'>, "title" | "children"> {
    onExitComplete?: () => void;
    /** 叠层序号：1 为最前层，2、3 为后方卡片。 */
    stack?: number;

    /**
     * 消息的标题信息
     */
    title?: Child

    /**
     * 消息通知显示的位置
     */
    direction?: Direction

    /**
     * 消息通知的内容
     */
    children?: Child;

    /**
     * 是否显示进度条
     */
    showProgress?: boolean

    /**
     * 消息通知的持续时间，单位为毫秒
     */
    duration?: number

    /**
     * 剩余时间，单位为毫秒
     */
    remaining?: number
    /** 改变此值时重新启动倒计时进度动画。 */
    progressKey?: string | number

    /**
     * 是否暂停进度动画
     */
    paused?: boolean
}

export type NotificationProps = NotificationBaseProps & ControlledOpenProps<NotificationOpenChangeDetails>;

function Notification(props: NotificationProps) {
    const { title: _title, children: _children, open: _open, defaultOpen: _defaultOpen, direction: _direction,
        stack: _stack, onExitComplete: _exit, onOpenChange: _change, className: _className, duration: _duration,
        remaining: _remaining, progressKey: _key, paused: _paused, showProgress: _show, ref, ...rest } = props;
    const language = useLocale();
    const control = useControllableOpen<NotificationOpenChangeDetails>({
        get open() { return props.open; },
        defaultOpen: props.defaultOpen,
        get onOpenChange() { return props.onOpenChange; },
    });
    const stack = () => props.stack ?? 1;
    const covered = () => !control[0] || stack() > 1;
    const duration = () => props.duration ?? 3000;
    const remaining = () => Math.max(0, props.remaining ?? duration());
    const presence = usePresence<HTMLDivElement>(() => control[0], () => props.onExitComplete?.());
    const header = bind(() => props.title ? (
        <div className={headerStyle}>
            <div className={titleStyle}>{() => props.title}</div>
            <Button appearance="text" size="s" aria-label={language.messages.notification.close}
                className={closeStyle}
                onClick={event => control[1](false, { reason: 'close-button', event })}>
                <Close />
            </Button>
        </div>
    ) : null, () => [Boolean(props.title)]);
    const attach = mergeRefs(presence.ref, ref);
    const progress = bind(() => props.showProgress !== false && duration() > 0 ? (
        <div aria-hidden="true" data-paused={bind(() => props.paused ?? false)}
            ref={node => {
                node?.style.setProperty(vars['progress.animation-duration'], duration() + 'ms');
                node?.style.setProperty(vars['progress.animation-delay'], Math.min(0, remaining() - duration()) + 'ms');
            }} className={progressStyle} />
    ) : null, () => [props.showProgress, duration(), remaining(), props.progressKey]);

    return bind(() => presence.present ? (
        <div ref={attach} role="status"
            data-state={bind(() => presence.state)} data-direction={bind(() => props.direction ?? 'topRight')}
            data-stack={bind(stack)} inert={bind(covered)} aria-hidden={bind(() => covered() ? true : undefined)}
            className={bind(() => cx(notificationStyle, props.className))} {...rest}>
            {header}
            <div className={contentStyle}>{() => props.children}</div>
            {progress}
        </div>
    ) : null, () => [presence.present]);
}

export default Notification;

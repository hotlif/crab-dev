import { useConfig, useLocale } from '@crab-dev/rc-config-provider';
import { cx } from '@crab-dev/css';
import { bind, mergeProps, useCell, useEffect, useId } from '@crab-dev/aot-dom';
import { useTimeout } from '@crab-dev/rc-hooks/timeout';
import SpinIndicator, { sizeStyleOf } from './indicator.js';
import ExpressiveSpinIndicator from './expressiveIndicator.js';
import type { SpinProps } from './types.js';
import { spinnerStyle, tipStyle, containerStyle, contentStyle, contentMaskedStyle, overlayStyle } from "./spin.styles.js";
/* ────────────────────────────────── 组件 ────────────────────────────────── */

/**
 * 加载中：为耗时操作提供"正在进行"的反馈。
 *
 * - 独立使用时渲染一枚指示器；传入 `children` 则进入包裹模式, 笼罩该区域
 * - `delay` 用于压掉秒回请求的 spinner 闪烁
 * - 包裹模式下内容被 `inert` 阻断, 鼠标与键盘都无法进入加载中的区域
 *
 * 若宿主自身已声明加载语义（如按钮的 `aria-busy`）, 应改用 `SpinIndicator` 这一纯视觉环,
 * 避免读屏重复播报。
 */
function Spin(props: SpinProps) {
    const config = useConfig();
    const locale = useLocale();
    const spinning = () => props.spinning ?? true;
    const delay = () => {
        const ms = props.delay ?? 0;
        return Number.isFinite(ms) && ms > 0 ? ms : null;
    };
    const [ready, setReady] = useCell(false);
    const visible = () => spinning() && (delay() === null || ready());

    useEffect(() => {
        if (!spinning()) setReady(false);
    });
    useTimeout(() => setReady(true), () => spinning() ? delay() : null);

    const native = mergeProps(() => {
        const {
            spinning: _active, size: _size, variant: _variant, tip: _tip, delay: _delay,
            indicator: _indicator, label: _label, children: _children, className: _class, ...attributes
        } = props;
        return attributes;
    });
    const tipId = useId();
    const hasTip = () => {
        const tip = props.tip;
        return tip != null && typeof tip !== 'boolean' && (typeof tip !== 'string' || tip.trim() !== '');
    };
    const spinner = (
        <div
            className={bind(() => cx(spinnerStyle, sizeStyleOf(props.size ?? config.size)))}
            role="status"
            aria-live="polite"
            aria-labelledby={bind(() => hasTip() ? tipId : undefined)}
            aria-label={bind(() => hasTip() ? undefined : props.label?.trim() || locale.messages.common.loading)}
        >
            {bind(() => props.indicator ?? (props.variant === 'expressive' ? <ExpressiveSpinIndicator /> : <SpinIndicator />),
                () => [props.indicator, props.variant])}
            {() => hasTip() && <span id={tipId} className={tipStyle}>{props.tip}</span>}
        </div>
    );

    // Keep wrapped content mounted while the loading mask appears and disappears.
    const wrapped = () => props.children !== undefined;
    return <>{bind(() => wrapped() ? (
        <div {...native} className={bind(() => cx(containerStyle, props.className))} aria-busy={bind(visible)}>
            <div className={bind(() => cx(contentStyle, visible() && contentMaskedStyle))} inert={bind(visible)}>
                {props.children}
            </div>
            {bind(() => visible() && <div className={overlayStyle}>{spinner}</div>, () => [visible()])}
        </div>
    ) : visible() && <div {...native} className={bind(() => props.className)}>{spinner}</div>,
    () => [wrapped(), !wrapped() && visible()])}</>;
}

export default Spin;

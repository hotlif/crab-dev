import { FieldMessage, useFieldA11y } from "@crab-dev/rc-hooks/internal";
import { useControllableValue, type ControlledValueProps } from '@crab-dev/rc-hooks';
import { useConfig, useLocale } from '@crab-dev/rc-config-provider';
import { css, cx } from "@crab-dev/css";
import Button from "@crab-dev/rc-button";
import { bind, mergeRefs, useRef, useState, type Child, type DOMEvent, type InputHTMLAttributes, type RefTarget } from "@crab-dev/aot-dom";
import token, { vars } from "./token.js";
import { containerBaseStyle, errorStyle, warningStyle, borderlessStyle, inputBaseStyle, borderlessInputStyle, iconBaseStyle, prefixStyle, suffixStyle, actionButtonStyle, countStyle, fieldStyle, bareFieldStyle, labeledControlStyle, filledControlStyle, supportingStyle } from "./lineEdit.styles.js";
interface BaseLineEditProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "prefix" | "size" | "value" | "defaultValue"> {
    /** 以空格分隔的说明元素 ID，与内置说明和计数合并。 */
    "aria-describedby"?: string;
    /** 字段外观，默认 outlined；bordered=false 时由宿主提供外观。 */
    appearance?: "outlined" | "filled";
    /** 与输入框关联的可见标签。固定显示在控件上方。 */
    label?: string;
    /** 输入框下方的辅助说明，自动加入 aria-describedby。 */
    supportingText?: string;
    /** 错误说明；提供时自动启用 error 状态并替换辅助说明。 */
    errorText?: string;
    /** 警告会替换帮助文字，保留有效输入，允许继续提交。 */
    warningText?: string;
    /**
     * input 元素的 ref
     */
    ref?: RefTarget<HTMLInputElement>;

    /**
     * 容器 div 的 ref
     */
    containerRef?: RefTarget<HTMLDivElement>;

    /**
     * 设置单行文本输入框的大小，默认为 medium
     */
    size?: "large" | "medium" | "small";

    /**
     * 前缀图标
     */
    prefix?: Child;

    /**
     * 后缀图标
     */
    suffix?: Child;

    /**
     * 验证状态，影响边框颜色以提供即时反馈
     */
    status?: "error" | "warning";

    /**
     * 是否显示外层边框/背景/阴影，默认为 true。
     * 设为 false 时容器变为无样式（透明、无边框、高度随内容自适应），
     * 用于嵌入到已有边框的宿主容器中（例如作为另一个组件内部的搜索框）
     */
    bordered?: boolean;

    /**
     * 是否允许一键清除内容；触发 onValueChange，受控模式由父组件接受新值
     */
    allowClear?: boolean;

    /**
     * 点击清除按钮时的回调
     */
    onClear?: () => void;

    /**
     * 是否显示字符计数，配合 maxLength 使用
     */
    showCount?: boolean;
}


export interface LineEditChangeDetails {
    reason: 'input' | 'clear';
    event?: DOMEvent<HTMLInputElement> | DOMEvent<HTMLButtonElement, MouseEvent>;
}

export type LineEditProps = BaseLineEditProps & ControlledValueProps<string, LineEditChangeDetails>;

const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
// 按尺寸预生成容器高度/内边距，避免在渲染中创建动态类
const sizeContainerStyles = {
    large: css`
        min-height: max(${token.size.large.height}, ${token.field.control['min-height']});
        ${vars['field.control.height']}: ${token.size.large.height};
        ${vars['action.min-width']}: ${token.size.large.action.width};
        ${vars['action.height']}: ${token.size.large.action.width};
        padding: ${token.size.large.padding};
    `,
    medium: css`
        min-height: max(${token.size.medium.height}, ${token.field.control['min-height']});
        ${vars['field.control.height']}: ${token.size.medium.height};
        ${vars['action.min-width']}: ${token.size.medium.action.width};
        ${vars['action.height']}: ${token.size.medium.action.width};
        padding: ${token.size.medium.padding};
    `,
    small: css`
        min-height: max(${token.size.small.height}, ${token.field.control['min-height']});
        ${vars['field.control.height']}: ${token.size.small.height};
        ${vars['action.min-width']}: ${token.size.small.action.width};
        ${vars['action.height']}: ${token.size.small.action.width};
        padding: ${token.size.small.padding};
    `,
} as const;

// 按尺寸预生成字体样式，共享给 input 和图标
const sizeTextStyles = {
    large: css`
        font-size: ${token.size.large['font-size']};
        line-height: ${token.size.large['line-height']};
    `,
    medium: css`
        font-size: ${token.size.medium['font-size']};
        line-height: ${token.size.medium['line-height']};
    `,
    small: css`
        font-size: ${token.size.small['font-size']};
        line-height: ${token.size.small['line-height']};
    `,
} as const;


function LineEdit({
    ref,
    id,
    size: sizeProp,
    prefix,
    suffix,
    type,
    value,
    defaultValue,
    onInput,
    onValueChange,
    containerRef,
    className,
    style,
    readOnly,
    disabled,
    maxLength,
    status,
    allowClear,
    onClear,
    showCount,
    bordered = true,
    appearance = "outlined",
    label,
    supportingText,
    errorText,
    warningText,
    placeholder,
    required,
    "aria-invalid": invalid,
    "aria-describedby": externalDescription,
    ...rest
}: LineEditProps) {
    const config = useConfig();
    const size = sizeProp ?? config.size;
    const { messages } = useLocale();
    const inputRef = useRef<HTMLInputElement>(null);
    // 密码可见性：内部 UI 状态，与业务无关
    const [showPassword, setShowPassword] = useState(false);
    const [displayValue, setValue] = useControllableValue<string, [LineEditChangeDetails]>({ value, defaultValue: defaultValue ?? '', onValueChange });


    const isPassword = type === "password";
    const inputType = isPassword ? (showPassword ? "text" : "password") : type;
    const hasValue = typeof displayValue === "string" && displayValue.length > 0;
    const showClearButton = allowClear && hasValue && !disabled && !readOnly;
    const enhancedField = Boolean(label || supportingText || warningText || errorText || showCount);
    const { inputId, description, descriptionId, countId, fieldStatus, describedBy } = useFieldA11y({
        id, supportingText, errorText, warningText, status, describedBy: externalDescription,
        hasCount: Boolean(showCount && typeof displayValue === "string"),
    });
    // A native maxLength limit counts UTF-16 units. Without that constraint,
    // the counter reports user-perceived characters, including joined emoji.
    const count = () => {
        if (!showCount || typeof displayValue !== "string") return null;
        const length = maxLength === undefined ? Array.from(graphemes.segment(displayValue)).length : displayValue.length;
        return <span id={countId} className={countStyle} aria-label={messages.fields.characterCount(length, maxLength)}>
            {length}{maxLength != null ? "/" + maxLength : ""}
        </span>;
    };

    const control = (
        <div
            ref={containerRef}
            data-field-control=""
            onClick={event => {
                const target = event.target;
                if (!event.defaultPrevented && !disabled && target instanceof Element &&
                    !event.currentTarget.contains(target.closest('input, button, a, select, textarea, [tabindex], [contenteditable]'))) {
                    inputRef.current?.focus();
                }
            }}
            aria-disabled={disabled || undefined}
            data-appearance={bordered ? appearance : undefined}
            data-labeled={Boolean(label && bordered)}
            data-prefix={Boolean(prefix)}
            data-suffix={Boolean(suffix || isPassword || showClearButton)}
            data-status={fieldStatus}
            style={style}
            className={cx(
                containerBaseStyle,
                bordered ? sizeContainerStyles[size] : borderlessStyle,
                bordered && fieldStatus === "error" && errorStyle,
                bordered && fieldStatus === "warning" && warningStyle,
                bordered && label && labeledControlStyle,
                bordered && appearance === "filled" && filledControlStyle,
                className
            )}
        >
            {bind(() => prefix && (
                <div data-field-prefix="" className={cx(iconBaseStyle, prefixStyle, sizeTextStyles[size])}>
                    {prefix}
                </div>
            ), () => [Boolean(prefix)])}
            <input
                ref={mergeRefs(inputRef, ref)}
                id={inputId}
                type={inputType}
                value={displayValue}
                onInput={(event) => {
                    setValue(event.currentTarget.value, { reason: 'input', event });
                    onInput?.(event);
                }}
                maxLength={maxLength}
                placeholder={placeholder}
                disabled={disabled}
                readOnly={readOnly}
                required={required}
                className={cx(inputBaseStyle, bordered ? sizeTextStyles[size] : borderlessInputStyle)}
                {...rest}
                aria-invalid={invalid ?? (fieldStatus === "error" || undefined)}
                aria-describedby={describedBy}
            />
            {bind(() => showClearButton && (
                <Button
                    type="button"
                    appearance="text"
                    size="xs"
                    aria-label={messages.common.clear}
                    aria-controls={inputId}
                    icon={<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m6 6 12 12M6 18 18 6" /></svg>}
                    className={actionButtonStyle}
                    onClick={(e) => {
                        e.stopPropagation();
                        // 清除可能立即卸载按钮，先把焦点送回被操作的输入框。
                        inputRef.current?.focus();
                        setValue('', { reason: 'clear', event: e });
                        onClear?.();
                    }}
                />
            ), () => [Boolean(showClearButton)])}
            {bind(() => suffix && (
                <div data-field-suffix="" className={cx(iconBaseStyle, suffixStyle, sizeTextStyles[size])}>
                    {suffix}
                </div>
            ), () => [Boolean(suffix)])}
            {bind(() => isPassword && (
                <Button
                    type="button"
                    appearance="text"
                    size="xs"
                    disabled={disabled}
                    aria-label={showPassword ? messages.fields.hidePassword : messages.fields.showPassword}
                    aria-controls={inputId}
                    icon={<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                        <path d="M2 12Q12-3 22 12Q12 27 2 12Z" />
                        <circle cx="12" cy="12" r="3" />
                        {showPassword && <path d="M3 3 21 21" />}
                    </svg>}
                    className={actionButtonStyle}
                    onClick={() => setShowPassword(prev => !prev)}
                />
            ), () => [Boolean(isPassword)])}
        </div>
    );
    // Preserve the native editor, selection and composition while help or errors change.
    return <div
        data-field-root={enhancedField ? "" : undefined} aria-disabled={disabled || undefined}
        data-labeled={Boolean(label && bordered)}
        data-appearance={appearance} data-status={fieldStatus} data-disabled={disabled || undefined} data-prefix={Boolean(prefix)}
        className={enhancedField ? fieldStyle : bareFieldStyle}
    >
        {bind(() => label && <label htmlFor={inputId}><span data-field-label-text="">{label}</span>{required && <span data-required-marker="" aria-hidden="true">*</span>}</label>, () => [Boolean(label)])}
        {control}
        {bind(() => enhancedField && (description || showCount) && <div className={supportingStyle} data-field-support="" data-status={fieldStatus}>
            <FieldMessage id={descriptionId} text={description} status={fieldStatus} />
            {count}
        </div>, () => [Boolean(enhancedField && (description || showCount))])}
    </div>;
}

export default LineEdit;

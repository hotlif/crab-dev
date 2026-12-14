import { bind, isMountable, mapElement, mergeProps, useCell, useId, useLayoutEffect, useRef, type ComponentProps, type Child, type Mountable } from "@crab-dev/aot-dom";
import { cx } from "@crab-dev/css";
import { SpinIndicator } from '@crab-dev/rc-spin';
import { useLocale } from '@crab-dev/rc-config-provider';
import { fieldAdapters } from './field-adapters.js';
import type { FieldAdapter, FieldBinding } from './field-adapters.js';
import { RuleType, ValidateState } from "./types.js";
import type { FormItemEditor, NamePath, Rule, FieldValidationResult } from "./types.js";
import useFormContext from "./hooks/useFormContext.js";
import { MessageEnum } from "./bus.js";
import { getRecordValue, equalsNamePath } from "./util.js";
import { rowStyle, labelStyle, requiredStyle, editorWrapStyle, controlEditorWrapStyle, statusSlotStyle, errorColorStyle, warningColorStyle, successColorStyle, validatingStyle, validationMessageStyle } from "./item.styles.js";
const EMPTY_RULES: Rule[] = [];

// Preserve the origin of library-owned feedback. Locale changes format these
// descriptors without invoking validators or guessing from a caller's message.
type ValidationMessage =
    | { kind: 'required' }
    | { kind: 'invalid' }
    | { kind: 'custom'; text: string };

function validatorMessage(error: unknown): ValidationMessage {
    const text = error instanceof Error ? error.message : error == null ? '' : String(error);
    return text.trim() ? { kind: 'custom', text } : { kind: 'invalid' };
}

interface FormItemBaseProps extends Omit<ComponentProps<"div">, "children"> {

    /** Default: value/onValueChange. Native DOM and custom editors use explicit adapters. */
    adapter?: FieldBinding | FieldAdapter;
    disabled?: boolean;
    readOnly?: boolean;

    /**
     * 是否隐藏字段
     */
    hidden?: boolean

    /**
     * 字段名称
     */
    name: NamePath

    /**
     * 是否必填
     */
    required?: boolean

    /**
     * 校验规则
     */
    rules?: Rule[]

    /**
     * 编辑器
     */
    children?: Mountable | ((field: FormItemEditor) => Child)
}

export type FormItemProps = FormItemBaseProps & (
    | {
        /** 由 Item 显示外部标签，兼容横排布局与任意编辑器。 */
        labelPlacement?: 'external';
        /** 默认关联一个原生可标记控件，保留其自身标签与点击语义。 */
        labelTarget?: 'control';
        label?: Child;
        supportingText?: never;
    }
    | {
        /** 组语义必须显式选择外部布局，不依赖宿主或编辑器类型推断。 */
        labelPlacement: 'external';
        labelTarget: 'group';
        label: Child;
        supportingText?: never;
    }
    | {
        /** 将标签、说明与内部布局交给字段组件；Item 提供跨整行的编辑器空间。 */
        labelPlacement: 'control';
        labelTarget?: never;
        label: string;
        /** 字段下方的辅助说明，校验消息会临时替换它。 */
        supportingText?: string;
    }
);

function FormItemComponent(props: FormItemProps) {
    const language = useLocale();
    const id = useId();
    const labelId = id + '-label';
    const messageId = id + '-message';
    const context = useFormContext();
    const { eventBus, getFieldValue } = context;
    const [value, setValue] = useCell<unknown>(() => getFieldValue?.(props.name));
    const [validateState, setValidateState] = useCell(ValidateState.DEFAULT);
    const [primaryMessage, setPrimaryMessage] = useCell<ValidationMessage | undefined>(undefined);
    const validationVersion = useRef(0);
    const fieldKey = () => JSON.stringify(typeof props.name === 'string' ? [props.name] : props.name);
    useLayoutEffect(() => {
        const next = getFieldValue?.(props.name);
        setValue(() => next);
        return () => { validationVersion.current += 1; };
    }, () => [fieldKey()]);

    const formatValidationMessage = (message: ValidationMessage) => {
        if (message.kind === 'required') return language.messages.form.required(typeof props.label === 'string' ? props.label : undefined);
        if (message.kind === 'invalid') return language.messages.form.invalid;
        return message.text;
    };
    const validateMessage = () => {
        const message = primaryMessage();
        return message && formatValidationMessage(message);
    };
    const validationResult = (name: NamePath, errors: ValidationMessage[], warnings: ValidationMessage[]): FieldValidationResult => ({
        name, errors: errors.map(formatValidationMessage), warnings: warnings.map(formatValidationMessage),
    });
    const control = () => props.labelPlacement === 'control';
    const status = () => validateState() === ValidateState.ERROR ? 'error' as const
        : validateState() === ValidateState.WARNING ? 'warning' as const : undefined;
    const showMessage = () => !control() && status() !== undefined;
    const changeValue = (next: unknown) => {
        validationVersion.current += 1;
        setValue(() => next);
        setValidateState(ValidateState.DEFAULT);
        setPrimaryMessage(undefined);
        eventBus?.dispatch({ type: MessageEnum.ON_ITEM_VALUE_CHANGE, payload: [{ name: props.name, value: next }] });
    };
    const native = mergeProps(() => {
        const { className: _className, hidden: _hidden, label: _label, labelPlacement: _placement,
            labelTarget: _target, supportingText: _support, name: _name, required: _required, disabled: _disabled,
            readOnly: _readOnly, adapter: _adapter, rules: _rules, children: _children, ...rest } = props;
        return rest;
    });

    // Both direct editors and render functions see a stable live view. The original
    // editor can supply its own id, labels, callback and description relationship.
    let source: FormItemEditor = {};
    const field: FormItemEditor = {
        get id() { return source.id ?? id; },
        get name() { return typeof props.name === 'string' ? props.name : props.name.join('.'); },
        get disabled() { return props.disabled ?? source.disabled; },
        get readOnly() { return props.readOnly ?? source.readOnly; },
        get required() { return props.required ?? source.required; },
        get value() { return value(); },
        get validateState() { return validateState(); },
        get status() { return status() ?? source.status; },
        get 'aria-label'() { return source['aria-label']; },
        get 'aria-labelledby'() {
            if (source['aria-labelledby'] !== undefined || source['aria-label'] !== undefined) return source['aria-labelledby'];
            return props.labelTarget === 'group' && props.label != null ? labelId : undefined;
        },
        get 'aria-invalid'() { return validateState() === ValidateState.ERROR || undefined; },
        get 'aria-describedby'() {
            return [source['aria-describedby'], showMessage() ? messageId : undefined].filter(Boolean).join(' ') || undefined;
        },
        get 'aria-busy'() { return control() && validateState() === ValidateState.VALIDATING || source['aria-busy']; },
        get label() { return source.label ?? (props.labelPlacement === 'control' ? props.label : undefined); },
        get errorText() { return control() && status() === 'error' ? validateMessage() : source.errorText; },
        get warningText() { return control() && status() === 'warning' ? validateMessage() : source.warningText; },
        get supportingText() { return control() && status() === 'warning' ? validateMessage() : source.supportingText ?? props.supportingText; },
        onValueChange: changeValue,
    };
    const adapter = () => typeof props.adapter === 'object' ? props.adapter : fieldAdapters[props.adapter ?? 'value'];
    const handleChange = (...args: unknown[]) => {
        const current = adapter();
        changeValue(current.getValue(...args));
        const handler = (source as Record<string, unknown>)[current.changeProp];
        if (typeof handler === 'function') handler(...args);
    };
    const connect = (editor: FormItemProps["children"]) => {
        source = {};
        if (!editor) return null;
        const content = isMountable(editor) ? mapElement(editor, (_, original) => {
            source = original;
            const current = adapter();
            const connected = { ...field, ...current.getValueProps(value()), [current.changeProp]: handleChange };
            if (current.valueProp !== 'value') delete connected.value;
            if (current.changeProp !== 'onValueChange') delete connected.onValueChange;
            delete connected.validateState;
            if (current.native) delete connected.status;
            if (!control()) {
                delete connected.label;
                delete connected.errorText;
                delete connected.warningText;
                delete connected.supportingText;
                delete connected['aria-busy'];
            }
            return connected;
        }) : editor?.(field);
        return <div className={bind(() => control() ? controlEditorWrapStyle : editorWrapStyle)}>{content}</div>;
    };
    const connectedEditor = bind(() => connect(props.children), () => [props.children]);

    const renderLabel = () => {
        const { label, required } = props;
        if (control() || label == null) return null;
        const caption = context.requiredIndicatorRenderer
            ? context.requiredIndicatorRenderer({ label, required: required === true })
            : <><span>{label}</span>{required && <span aria-hidden className={requiredStyle}>*</span>}</>;
        if (props.labelTarget === 'group') return <span id={labelId} className={labelStyle}>{caption}</span>;
        // Labels precede editors in the DOM. Resolve the editor before reading its optional id.
        return <label id={labelId} htmlFor={bind(() => { connectedEditor(); return field.id; })}
            className={labelStyle}>{caption}</label>;
    };

    const renderStatus = () => {
        if (control()) return null;
        const state = validateState();
        if (state === ValidateState.DEFAULT) return <span className={statusSlotStyle} aria-hidden />;
        const color = state === ValidateState.VALIDATING ? validatingStyle
            : state === ValidateState.SUCCESS ? successColorStyle : state === ValidateState.ERROR ? errorColorStyle : warningColorStyle;
        return <span className={cx.call(undefined, statusSlotStyle, color)} aria-hidden>
            {state === ValidateState.VALIDATING ? <SpinIndicator /> : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    {state === ValidateState.WARNING ? <path d="M12 3 2 21h20L12 3Z" /> : <circle cx="12" cy="12" r="9" />}
                    {state === ValidateState.SUCCESS ? <path d="m8 12 3 3 5-6" /> : <path d="M12 9v4m0 3v.2" />}
                </svg>
            )}
        </span>;
    };

    useLayoutEffect(() => {
        const name = props.name;
        const onSendToChangeItemValue = (param: {
            name: NamePath,
            value: unknown
        }) => {
            if (equalsNamePath(param.name, name)) {
                validationVersion.current += 1;
                setValue(() => param.value);
            }
        }

        const subscriber = {
            id,
            type: MessageEnum.SEND_TO_CHAGE_ITEM_VALUE,
            ring: onSendToChangeItemValue
        }
        eventBus?.subscribe(subscriber);
        const onTriggerItemVerification = async (fields?: readonly NamePath[], snapshot?: object): Promise<FieldValidationResult | undefined> => {
            if (fields != null && !fields.some(field => equalsNamePath(field, name))) {
                return;
            }
            const version = ++validationVersion.current;
            const errors: ValidationMessage[] = [];
            const warnings: ValidationMessage[] = [];
            const currentValue = snapshot ? getRecordValue(snapshot, name) : value();
            setValidateState(ValidateState.VALIDATING);
            if (props.required === true && (currentValue == null || currentValue === "" || (Array.isArray(currentValue) && currentValue.length === 0))) {
                errors.push({ kind: 'required' });
            }
            const rules = props.rules ?? EMPTY_RULES;
            for (let i = 0; i < rules.length; i += 1) {
                const rule = rules[i];
                if (rule.type == RuleType.ERROR || rule.type == RuleType.WARNING) {
                    try {
                        await rule.validator(currentValue)
                    } catch (error) {
                        const message = validatorMessage(error);
                        if (rule.type == RuleType.ERROR) {
                            errors.push(message);
                        } else {
                            warnings.push(message);
                        }
                    }
                }
            }
            if (validationVersion.current === version) {
                // Keep the full result for submit handlers, with one actionable cue at the field.
                setPrimaryMessage(errors[0] ?? warnings[0]);
                setValidateState(errors.length ? ValidateState.ERROR : warnings.length ? ValidateState.WARNING : ValidateState.SUCCESS);
            }
            return validationResult(name, errors, warnings);
        }
        const verificationSubscriber = {
            id,
            type: MessageEnum.TRIGGER_ITEM_VERIFICATION,
            ring: onTriggerItemVerification
        }
        eventBus?.subscribe(verificationSubscriber);

        const onParentReady = () => {
            onSendToChangeItemValue({
                name,
                value: value()
            })
        }
        const parentReadySubscriber = {
            id,
            type: MessageEnum.ON_PARENT_READY,
            ring: onParentReady
        }
        eventBus?.subscribe(parentReadySubscriber)

        const onChangeValues = (values: Record<string, unknown>) => {
            validationVersion.current += 1;
            const newValue = getRecordValue(values, name);
            setValue(() => newValue);
        }

        const changeValuesSubscriber = {
            id,
            type: MessageEnum.SEND_TO_CHAGE_VALUES,
            ring: onChangeValues
        }
        eventBus?.subscribe(changeValuesSubscriber)

        const resetSubscriber = {
            id,
            type: MessageEnum.RESET_VALIDATION,
            ring: (names?: readonly NamePath[]) => {
                if (names && !names.some(field => equalsNamePath(field, name))) return;
                validationVersion.current += 1;
                setValidateState(ValidateState.DEFAULT);
                setPrimaryMessage(undefined);
            },
        };
        eventBus?.subscribe(resetSubscriber);

        return () => {
            eventBus?.unSubscribe(resetSubscriber);
            eventBus?.unSubscribe(subscriber);
            eventBus?.unSubscribe(verificationSubscriber);
            eventBus?.unSubscribe(parentReadySubscriber);
            eventBus?.unSubscribe(changeValuesSubscriber)
        }
    }, () => [eventBus, fieldKey()]);

    return bind(() => props.hidden ? null : (
        <div data-form-item data-label-placement={bind(() => props.labelPlacement ?? 'external')}
            className={bind(() => cx.call(undefined, rowStyle, props.className))} {...native}>
            {bind(renderLabel, () => [props.label, props.labelPlacement, props.labelTarget, props.required, context.requiredIndicatorRenderer])}
            {connectedEditor}
            {bind(renderStatus, () => [control(), validateState()])}
            {bind(() => showMessage() && <span id={messageId} data-form-message=""
                className={bind(() => cx(validationMessageStyle, status() === 'error' ? errorColorStyle : warningColorStyle))}
                role="alert">{validateMessage}</span>, () => [showMessage()])}
        </div>
    ), () => [props.hidden]);
}

export type FormItem = FormItemProps;

export default FormItemComponent;

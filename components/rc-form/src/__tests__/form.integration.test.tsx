import { flushSync } from "@crab-dev/aot-dom";
import { describe, expect, it, mock } from "@crab-dev/wake/test";
import { render } from "@crab-dev/wake/test/dom";

import useForm from "../hooks/useForm.js";
import { RuleType, FormValidationError, type FormItemEditor } from "../types.js";
import Form from '../form.js';
import Item from '../item.js';
type TestRecord = Record<string, unknown>;
const InputEditor = (props: FormItemEditor<string>) => {
    return (<input data-testid="editor" value={props.value ?? ""} onInput={(event) => props.onValueChange?.(event.currentTarget.value)}/>);
};
const flush = async () => {
    await Promise.resolve();
    flushSync();
};
describe("Form integration", () => {
    it("supports form instance operations and name-path validation filtering", async () => {
        let formApi!: ReturnType<typeof useForm<TestRecord>>[0];
        const Demo = () => {
            const [form] = useForm<TestRecord>();
            formApi = form;
            return (<Form form={form} defaultValue={{ user: { name: "Alice" }, age: "" }}>
                <Item name={["user", "name"]} label="姓名" required>
                    <InputEditor />
                </Item>
                <Item name="age" label="年龄" required>
                    <InputEditor />
                </Item>
            </Form>);
        };
        const { container, unmount } = await render(<Demo />);
        await flush();
        const inputs = container.querySelectorAll('input[data-testid="editor"]');
        const nameInput = inputs[0] as HTMLInputElement;
        const ageInput = inputs[1] as HTMLInputElement;
        expect(nameInput.value).toBe("Alice");
        let validateResult: unknown;
        validateResult = await formApi.validateFields([["user", "name"]]);
        flushSync();
        expect(validateResult).toEqual({
            user: { name: "Alice" },
            age: "",
        });
        let validateError: unknown;
        try {
            await formApi.validateFields();
        }
        catch (error) {
            validateError = error;
        }
        flushSync();
        expect((validateError as FormValidationError).values).toEqual({
            user: { name: "Alice" },
            age: "",
        });
        flushSync(() => {
            formApi.setFieldValue(["user", "name"], "Bob");
            formApi.setFieldValue("age", "18");
        });
        await flush();
        expect(nameInput.value).toBe("Bob");
        expect(ageInput.value).toBe("18");
        expect(formApi.getFieldValue(["user", "name"])).toBe("Bob");
        expect(formApi.getFieldsValue()).toEqual({
            user: { name: "Bob" },
            age: "18",
        });
        validateResult = await formApi.validateFields();
        flushSync();
        expect(validateResult).toEqual({
            user: { name: "Bob" },
            age: "18",
        });
        await formApi.resetFields([["user", "name"]]);
        flushSync();
        await flush();
        expect(nameInput.value).toBe("Alice");
        expect(ageInput.value).toBe("18");
        await formApi.submit();
        flushSync();
        await flush();
        await unmount();
    });
    it("supports hidden item and item without label/editor", async () => {
        const { container, unmount } = await render(<Form>
            <Item name="hidden" hidden>
                <InputEditor />
            </Item>
            <Item name="empty"/>
        </Form>);
        await flush();
        expect(container.querySelectorAll('input[data-testid="editor"]').length).toBe(0);
        await unmount();
    });
    it("covers warning/error rule branches and editor onChange path", async () => {
        let formApi!: ReturnType<typeof useForm<TestRecord>>[0];
        const warningValidator = mock.fn(async () => {
            throw new Error("warning message");
        });
        const errorValidator = mock.fn(async () => {
            throw new Error("error message");
        });
        const Demo = () => {
            const [form] = useForm<TestRecord>();
            formApi = form;
            return (<Form form={form}>
                <Item name="field" label="字段" rules={[
                    { type: RuleType.WARNING, validator: warningValidator },
                    { type: RuleType.ERROR, validator: errorValidator },
                    { type: 999 as unknown as RuleType, validator: mock.fn(async () => { }) },
                ]}>
                    <InputEditor />
                </Item>
            </Form>);
        };
        const { container, unmount } = await render(<Demo />);
        await flush();
        flushSync(() => {
            formApi.setFieldValue("field", "changed");
        });
        await flush();
        let error: unknown;
        try {
            await formApi.validateFields(["field"]);
        }
        catch (e) {
            error = e;
        }
        flushSync();
        expect(error).toBeInstanceOf(FormValidationError);
        expect((error as FormValidationError).values).toEqual({ field: "changed" });
        expect(warningValidator).toHaveBeenCalled();
        expect(errorValidator).toHaveBeenCalled();
        expect((error as FormValidationError).fields).toEqual([
            { name: "field", errors: ["error message"], warnings: ["warning message"] },
        ]);
        expect(container.querySelector('[data-form-message]')?.textContent).toBe("error message");
        expect(container.textContent).not.toContain("warning message");
        await unmount();
    });
    it("skips rule validator when rule type is neither ERROR nor WARNING", async () => {
        let formApi!: ReturnType<typeof useForm<TestRecord>>[0];
        const skippedValidator = mock.fn(async () => {
            throw new Error("should not run");
        });
        const Demo = () => {
            const [form] = useForm<TestRecord>();
            formApi = form;
            return (<Form form={form}>
                <Item name="field" label="字段" rules={[{ type: 999 as unknown as RuleType, validator: skippedValidator }]}>
                    <InputEditor />
                </Item>
            </Form>);
        };
        const { unmount } = await render(<Demo />);
        await flush();
        flushSync(() => {
            formApi.setFieldValue("field", "ok");
        });
        await flush();
        let validateResult: unknown;
        validateResult = await formApi.validateFields(["field"]);
        flushSync();
        expect(validateResult).toEqual({ field: "ok" });
        expect(skippedValidator).not.toHaveBeenCalled();
        await unmount();
    });
    const ButtonEditor = ({ onValueChange }: FormItemEditor<string>) => {
        return (<button type="button" data-testid="editor-trigger" onClick={() => onValueChange?.("editor-change")}>
                trigger
        </button>);
    };
    it("triggers submit success/failed and requiredIndicatorRenderer", async () => {
        const onSubmitSuccess = mock.fn(async () => { });
        const onSubmitFailed = mock.fn(async () => { });
        const onFieldValueChange = mock.fn<(changed: unknown, allValues: unknown) => Promise<void>>(async () => { });
        let formApi!: ReturnType<typeof useForm<TestRecord>>[0];
        const Demo = () => {
            const [form] = useForm<TestRecord>();
            formApi = form;
            return (<Form form={form} onSubmitSuccess={onSubmitSuccess} onSubmitFailed={onSubmitFailed} onFieldValueChange={onFieldValueChange} requiredIndicatorRenderer={({ label, required }) => (<span data-testid="required-renderer">{required ? `REQ-${String(label)}` : String(label)}</span>)}>
                <Item name="name" label="姓名" required>
                    <InputEditor />
                </Item>
            </Form>);
        };
        const { container, unmount } = await render(<Demo />);
        await flush();
        const requiredRenderer = container.querySelector('[data-testid="required-renderer"]') as HTMLElement;
        const form = container.querySelector("form") as HTMLFormElement;
        expect(requiredRenderer.textContent).toBe("REQ-姓名");
        flushSync(() => {
            form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
        });
        await flush();
        expect(onSubmitFailed).toHaveBeenCalledTimes(1);
        expect(onSubmitSuccess).not.toHaveBeenCalled();
        flushSync(() => {
            formApi.setFieldValue("name", "Crab");
        });
        await flush();
        expect(onFieldValueChange).not.toHaveBeenCalled();
        flushSync(() => {
            form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
        });
        await flush();
        expect(onSubmitSuccess).toHaveBeenCalledTimes(1);
        await unmount();
    });
    it("covers editor onChange path and ERROR rule state", async () => {
        let formApi!: ReturnType<typeof useForm<TestRecord>>[0];
        const errorValidator = mock.fn(async () => {
            throw new Error("error-level");
        });
        const Demo = () => {
            const [form] = useForm<TestRecord>();
            formApi = form;
            return (<Form form={form}>
                <Item name="field" label="字段" rules={[{ type: RuleType.ERROR, validator: errorValidator }]}>
                    <ButtonEditor />
                </Item>
            </Form>);
        };
        const { container, unmount } = await render(<Demo />);
        await flush();
        const trigger = container.querySelector('[data-testid="editor-trigger"]') as HTMLButtonElement;
        flushSync(() => {
            trigger.click();
        });
        await flush();
        expect(formApi.getFieldValue("field")).toBe("editor-change");
        let validateError: unknown;
        try {
            await formApi.validateFields(["field"]);
        }
        catch (error) {
            validateError = error;
        }
        flushSync();
        expect((validateError as FormValidationError).values).toEqual({ field: "editor-change" });
        expect(errorValidator).toHaveBeenCalled();
        expect(container.textContent).toContain("error-level");
        await unmount();
    });
    it("passes accurate changed/allValues to onFieldValueChange", async () => {
        let formApi!: ReturnType<typeof useForm<TestRecord>>[0];
        const onFieldValueChange = mock.fn<(changed: unknown, allValues: unknown) => Promise<void>>(async () => { });
        const Demo = () => {
            const [form] = useForm<TestRecord>();
            formApi = form;
            return (<Form form={form} defaultValue={{ user: { name: "Alice" }, age: "18" }} onFieldValueChange={onFieldValueChange}>
                <Item name={["user", "name"]}>
                    <InputEditor />
                </Item>
                <Item name="age">
                    <InputEditor />
                </Item>
            </Form>);
        };
        const { container, unmount } = await render(<Demo />);
        await flush();
        onFieldValueChange.clear();
        flushSync(() => {
            formApi.setFieldValue(["user", "name"], "Programmatic");
        });
        expect(onFieldValueChange).not.toHaveBeenCalled();
        const input = container.querySelector('input[data-testid="editor"]') as HTMLInputElement;
        flushSync(() => {
            Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, 'Bob');
            input.dispatchEvent(new Event('input', { bubbles: true }));
        });
        await flush();
        expect(onFieldValueChange).toHaveBeenCalledTimes(1);
        expect(onFieldValueChange).toHaveBeenLastCalledWith({
            name: ["user", "name"],
            value: "Bob",
        }, {
            user: { name: "Bob" },
            age: "18",
        });
        await unmount();
    });
    it("clones input object in setFieldsValue to avoid external mutation leaking", async () => {
        let formApi!: ReturnType<typeof useForm<TestRecord>>[0];
        const Demo = () => {
            const [form] = useForm<TestRecord>();
            formApi = form;
            return (<Form form={form} defaultValue={{ profile: { nick: "init" } }}>
                <Item name={["profile", "nick"]}>
                    <InputEditor />
                </Item>
            </Form>);
        };
        const { unmount } = await render(<Demo />);
        await flush();
        const payload = { profile: { nick: "safe" } };
        flushSync(() => {
            formApi.setFieldsValue(payload);
        });
        await flush();
        payload.profile.nick = "mutated";
        expect(formApi.getFieldValue(["profile", "nick"])).toBe("safe");
        expect(formApi.getFieldsValue()).toEqual({ profile: { nick: "safe" } });
        await unmount();
    });
});

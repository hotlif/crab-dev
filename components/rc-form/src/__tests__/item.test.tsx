import { flushSync } from "@crab-dev/aot-dom";
import { describe, expect, it } from "@crab-dev/wake/test";
import { render } from "@crab-dev/wake/test/dom";

import useForm from "../hooks/useForm.js";
import { RuleType, type FormItemEditor } from "../types.js";
import Form from '../form.js';
import Item from '../item.js';
type TestRecord = Record<string, unknown>;
// 捕获透传给编辑器的 status，以断言 FormItem 是否正确打通编辑器的即时反馈契约
const StatusEditor = (props: FormItemEditor<string>) => (
    <input id={props.id} aria-describedby={props["aria-describedby"]} data-testid="editor" data-status={props.status ?? ""}
        value={props.value ?? ""} onInput={event => props.onValueChange?.(event.currentTarget.value)} />
);
const flush = async () => {
    await Promise.resolve();
    flushSync();
};
describe("FormItem 校验信息展示", () => {
    it("required 失败：持续展示错误说明并关联编辑器，不增加提示按钮", async () => {
        let formApi!: ReturnType<typeof useForm<TestRecord>>[0];
        const Demo = () => {
            const [form] = useForm<TestRecord>();
            formApi = form;
            return (<Form form={form} defaultValue={{ name: "" }}>
                <Item name="name" label="姓名" required>
                    <StatusEditor />
                </Item>
            </Form>);
        };
        const { container } = await render(<Demo />);
        await flush();
        try {
            await formApi.validateFields();
        }
        catch {
            // 校验失败由 Item 内部展示，这里只关心 UI 呈现
        }
        flushSync();
        await flush();
        const editor = container.querySelector('[data-testid="editor"]');
        expect(editor?.getAttribute("data-status")).toBe("error");
        const alert = container.querySelector('[role="alert"]');
        expect(alert?.textContent).toContain("请输入姓名");
        expect(alert?.hasAttribute('data-form-message')).toBe(true);
        expect(alert?.hasAttribute('hidden')).toBe(false);
        expect(editor?.getAttribute('aria-describedby')).toBe(alert?.getAttribute('id'));
        expect(container.querySelector('button')).toBeNull();
    });
    it("warning 规则：向编辑器透传 status=warning，并以 role=alert 承载警告文案", async () => {
        let formApi!: ReturnType<typeof useForm<TestRecord>>[0];
        const Demo = () => {
            const [form] = useForm<TestRecord>();
            formApi = form;
            return (<Form form={form} defaultValue={{ f: "x" }}>
                <Item name="f" label="字段" rules={[{
                    type: RuleType.WARNING,
                    validator: async () => {
                        throw new Error("请注意该项存在风险");
                    }
                }]}>
                    <StatusEditor />
                </Item>
            </Form>);
        };
        const { container } = await render(<Demo />);
        await flush();
        try {
            await formApi.validateFields(["f"]);
        }
        catch {
            // 忽略
        }
        flushSync();
        await flush();
        const editor = container.querySelector('[data-testid="editor"]');
        expect(editor?.getAttribute("data-status")).toBe("warning");
        expect(container.querySelector('[role="alert"]')?.textContent).toContain("请注意该项存在风险");
    });
    it("校验通过：无错误说明或 alert，编辑器 status 为空", async () => {
        let formApi!: ReturnType<typeof useForm<TestRecord>>[0];
        const Demo = () => {
            const [form] = useForm<TestRecord>();
            formApi = form;
            return (<Form form={form} defaultValue={{ f: "ok" }}>
                <Item name="f" label="字段" required>
                    <StatusEditor />
                </Item>
            </Form>);
        };
        const { container } = await render(<Demo />);
        await flush();
        await formApi.validateFields(["f"]);
        flushSync();
        await flush();
        const editor = container.querySelector('[data-testid="editor"]');
        expect(editor?.getAttribute("data-status")).toBe("");
        expect(container.querySelector('button[aria-label="查看校验提示"]')).toBeNull();
        expect(container.querySelector('[role="alert"]')).toBeNull();
    });
    it("重新编辑时清除上一轮错误说明及其关联、status 归零", async () => {
        let formApi!: ReturnType<typeof useForm<TestRecord>>[0];
        const Demo = () => {
            const [form] = useForm<TestRecord>();
            formApi = form;
            return (<Form form={form} defaultValue={{ name: "" }}>
                <Item name="name" label="姓名" required>
                    <StatusEditor />
                </Item>
            </Form>);
        };
        const { container } = await render(<Demo />);
        await flush();
        try {
            await formApi.validateFields();
        }
        catch {
            // 忽略
        }
        flushSync();
        await flush();
        expect(container.querySelector('[data-form-message]')?.textContent).toContain('请输入姓名');
        // 用户在编辑器中输入 → 触发编辑器 onChange，清除校验态
        const editor = container.querySelector('[data-testid="editor"]') as HTMLInputElement;
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
        setter?.call(editor, "Ada");
        editor.dispatchEvent(new Event("input", { bubbles: true }));
        flushSync();
        await flush();
        expect(editor.getAttribute("data-status")).toBe("");
        expect(editor.getAttribute('aria-describedby')).toBeNull();
        expect(container.querySelector('[data-form-message]')).toBeNull();
        expect(container.querySelector('button[aria-label="查看校验提示"]')).toBeNull();
        expect(container.querySelector('[role="alert"]')).toBeNull();
    });
});

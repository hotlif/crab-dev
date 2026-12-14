import { describe, expect, it, mock } from "@crab-dev/wake/test";
import { fireEvent, render, renderComponent, screen } from "@crab-dev/wake/test/dom";
import { useState } from "@crab-dev/aot-dom";
import ConfigProvider from "@crab-dev/rc-config-provider";
import LineEdit from "../lineEdit.js";

const queryActionButton = (label: string) => document.querySelector(`button[aria-label="${label}"]`) as HTMLButtonElement | null;
const getActionButton = (label: string) => {
    const button = queryActionButton(label);
    if (!button) {
        throw new Error(`Unable to find action button: ${label}`);
    }
    return button;
};
const handleInputChange = () => undefined;
function inputByLabel(text: string): HTMLInputElement {
    const label = [...document.querySelectorAll('label')].find(node => node.textContent === text);
    const input = label ? document.getElementById(label.htmlFor) : null;
    if (!(input instanceof HTMLInputElement)) throw new Error(`Missing input label: ${text}`);
    return input;
}
async function enterText(input: HTMLInputElement, value: string) {
    input.value = value;
    await fireEvent.input(input);
}

describe("LineEdit", () => {
    it("无标签输入出现和清除错误时保留输入节点、草稿和焦点", async () => {
        const props = { defaultValue: "草稿", "aria-label": "备注" };
        const view = await renderComponent(LineEdit, props);
        const field = () => screen.getByRole("textbox") as HTMLInputElement;
        const input = field();
        input.focus();
        input.value = "修改中";
        await fireEvent.input(input);
        for (const errorText of ["请填写完整", undefined]) {
            await view.updateProps({ ...props, errorText });
            expect(field() === input).toBe(true);
            expect(document.activeElement === input).toBe(true);
            expect(input.value).toBe("修改中");
            expect(input.hasAttribute("aria-describedby")).toBe(Boolean(errorText));
        }
    });
    it("挂载后可以添加和移除标签与说明", async () => {
        const view = await renderComponent(LineEdit, { defaultValue: "Crab" });
        await view.updateProps({ defaultValue: "Crab", label: "Name", supportingText: "Enter a name" });
        const field = screen.getByRole("textbox", { name: "Name" });
        expect(document.getElementById(field.getAttribute("aria-describedby")!)?.textContent).toBe("Enter a name");
        await view.updateProps({ defaultValue: "Crab" });
        expect(view.container.querySelector("label")).toBeNull();
        expect(screen.getByRole("textbox").getAttribute("aria-describedby")).toBeNull();
    });
    it("切换错误提示的语言时保留原有说明节点和关联", async () => {
        const view = await renderComponent(LineEdit, { label: "Name", errorText: "请输入名称" });
        const input = screen.getByRole("textbox");
        const alert = screen.getByRole("alert");
        await view.updateProps({ label: "Name", errorText: "Enter a name" });
        expect(screen.getByRole("alert")).toBe(alert);
        expect(alert.textContent).toBe("Enter a name");
        expect(input.getAttribute("aria-describedby")).toBe(alert.id);
    });
    it('counts joined characters and keeps a native length limit in UTF-16 units', async () => {
        const value = '👩‍💻e\u0301';
        const view = await render(<LineEdit label="Name" value={value} showCount />);
        expect(view.container.querySelector('[data-field-support]')?.textContent).toBe('2');
        await view.rerender(<LineEdit label="Name" value={value} maxLength={10} showCount />);
        expect(view.container.querySelector('[data-field-support]')?.textContent).toBe(`${value.length}/10`);
    });
    it('updates field action labels with the configured locale without remounting the input', async () => {
        const field = <LineEdit type="password" aria-label="Password" defaultValue="Crab" allowClear showCount />;
        const view = await renderComponent(ConfigProvider, { locale: "zh-CN", children: field });
        const input = view.container.querySelector('input');
        expect(screen.getByRole('button', { name: '清除' })).toBeTruthy();
        await view.updateProps({ locale: "en-US", children: field });
        expect(view.container.querySelector('input')).toBe(input);
        expect(screen.getByRole('button', { name: 'Clear' })).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Show password' })).toBeTruthy();
        expect(view.container.querySelector('[aria-label="4 characters"]')).toBeTruthy();
    });
    it('reports value details separately from native change events and ignores external updates', async () => {
        const onValueChange = mock.fn();
        const nativeValues: string[] = [];
        const changes = mock.fn();
        const view = await renderComponent(LineEdit, {
            "aria-label": "Name", defaultValue: "", onValueChange,
            onInput: event => nativeValues.push(event.currentTarget.value), onChange: changes,
        });
        const input = screen.getByRole('textbox') as HTMLInputElement;
        await enterText(input, 'Crab');
        expect(input.value).toBe('Crab');
        expect(nativeValues).toEqual(['Crab']);
        expect(changes).not.toHaveBeenCalled();
        await fireEvent.change(input);
        expect(changes).toHaveBeenCalledTimes(1);
        expect(onValueChange).toHaveBeenCalledTimes(1);
        expect(onValueChange).toHaveBeenCalledWith('Crab', expect.objectContaining({ reason: 'input', event: expect.anything() }));
        onValueChange.clear();
        await view.updateProps({ "aria-label": "Name", defaultValue: "Changed default", onValueChange });
        expect(input.value).toBe('Crab');
        expect(onValueChange).not.toHaveBeenCalled();
    });
    it("保留输入法合成中的草稿、焦点和选区，透传原生事件", async () => {
        const events: string[] = [];
        const handlers = {
            onCompositionStart: () => events.push("start"),
            onCompositionEnd: () => events.push("end"),
            onValueChange: (value: string) => events.push(value),
        };
        const view = await renderComponent(LineEdit, { label: "名称", ...handlers });
        const input = inputByLabel("名称");
        input.focus();
        await fireEvent(input, new Event("compositionstart", { bubbles: true }));
        await enterText(input, "你hao");
        input.setSelectionRange(1, 4);
        await view.updateProps({ label: "名称", errorText: "需确认", ...handlers });
        expect(inputByLabel("名称")).toBe(input);
        expect(document.activeElement).toBe(input);
        expect([input.value, input.selectionStart, input.selectionEnd]).toEqual(["你hao", 1, 4]);
        await fireEvent(input, new Event("compositionend", { bubbles: true }));
        await enterText(input, "你好");
        expect(events).toEqual(["start", "你hao", "end", "你好"]);
    });
    it("校验与输入更新时仍复用前缀、后缀和聚焦的操作按钮", async () => {
        const props = {
            label: "密码", type: "password", defaultValue: "word", allowClear: true,
            prefix: <b id="leading">A</b>, suffix: <button id="trailing" type="button">B</button>,
        };
        const view = await renderComponent(LineEdit, props);
        const prefix = document.getElementById("leading");
        const suffix = document.getElementById("trailing");
        const clear = getActionButton("清除");
        const visibility = getActionButton("显示密码");
        clear.focus();
        await view.updateProps({ ...props, errorText: "不满足要求" });
        expect(document.activeElement).toBe(clear);
        expect(document.getElementById("leading")).toBe(prefix);
        expect(document.getElementById("trailing")).toBe(suffix);
        expect(getActionButton("显示密码")).toBe(visibility);
        await fireEvent.click(visibility);
        expect(getActionButton("隐藏密码")).toBe(visibility);
    });
    it("必填标记独立隐藏于无障碍树，必填本身不触发错误状态", async () => {
        await render(<LineEdit label="姓名" required />);
        // Wake's label-name query includes aria-hidden text; exact names are verified in the browser.
        const input = screen.getByRole('textbox') as HTMLInputElement;
        expect(input.required).toBe(true);
        expect(input.childNodes.length).toBe(0);
        expect(input.labels?.length).toBe(1);
        expect(input.labels?.[0].querySelector('[data-field-label-text]')?.textContent).toBe('姓名');
        expect(input.getAttribute('aria-invalid')).toBeNull();
        expect(input.labels?.[0].querySelector('[data-required-marker]')?.getAttribute('aria-hidden')).toBe('true');
    });
    it("切换全局设计风格时保留单一语义标签、输入节点和输入值", async () => {
        const field = <LineEdit label="账户" defaultValue="Crab" supportingText="请输入账户" />;
        const { updateProps } = await renderComponent(ConfigProvider, { colorMode: "light", children: field });
        const input = inputByLabel("账户");
        expect(document.querySelectorAll('label[for="' + input.id + '"]').length).toBe(1);
        expect(input.parentElement?.querySelector('fieldset, legend')).toBeNull();
        expect(input.hasAttribute('placeholder')).toBe(false);
        await enterText(input, "新的账户");
        await updateProps({ colorMode: "dark", children: field });
        expect(inputByLabel("账户")).toBe(input);
        expect(input.value).toBe("新的账户");
        expect(input.closest('[data-crab-design]')?.getAttribute('data-crab-design')).toBe("crab");
        expect(document.querySelectorAll('label[for="' + input.id + '"]').length).toBe(1);
        await updateProps({ colorMode: "light", children: field });
        expect(inputByLabel("账户")).toBe(input);
        expect(input.value).toBe("新的账户");
    });
    it("Filled 前后缀字段保持关联标签和可编辑内容，切换风格不卸载输入", async () => {
        const field = <LineEdit appearance="filled" label="搜索项目" prefix={<svg aria-hidden="true" />} suffix={<svg aria-hidden="true" />} defaultValue="Crab" allowClear />;
        const { updateProps } = await renderComponent(ConfigProvider, { colorMode: "light", children: field });
        const input = inputByLabel("搜索项目");
        expect(input.parentElement?.getAttribute("data-prefix")).toBe("true");
        expect(input.parentElement?.getAttribute("data-suffix")).toBe("true");
        expect(input.parentElement?.querySelector('[data-field-prefix] svg')).toBeTruthy();
        expect(input.parentElement?.querySelector('[data-field-suffix] svg')).toBeTruthy();
        await enterText(input, "设计系统");
        await updateProps({ colorMode: "dark", children: field });
        expect(inputByLabel("搜索项目")).toBe(input);
        expect(input.value).toBe("设计系统");
        await fireEvent.click(getActionButton("清除"));
        expect(input.value).toBe("");
        expect(document.activeElement).toBe(input);
    });
    it("错误信息单独通告并在修复后恢复辅助说明和计数关联", async () => {
        const props = { label: "项目", value: "Crab", onValueChange: handleInputChange, supportingText: "最多十字", showCount: true, maxLength: 10 };
        const { updateProps } = await renderComponent(LineEdit, { ...props, errorText: "名称已使用" });
        const input = inputByLabel("项目");
        expect(screen.getByRole("alert").textContent).toBe("名称已使用");
        const count = document.querySelector('[aria-label="4 / 10 字符"]');
        expect(count).toBeTruthy();
        expect(input.getAttribute('aria-describedby')).toContain(count!.id);
        await updateProps(props);
        expect(screen.queryByRole("alert")).toBeNull();
        expect(screen.getByText("最多十字")).toBeTruthy();
        expect(input.hasAttribute("aria-invalid")).toBe(false);
    });
    it('clears an uncontrolled value through onValueChange and updates its count', async () => {
        const changes: string[] = [];
        await render(<LineEdit aria-label='field' defaultValue='hello' showCount allowClear onValueChange={value => changes.push(value)} />);
        await fireEvent.click(getActionButton('清除'));
        expect((screen.getByLabelText('field') as HTMLInputElement).value).toBe('');
        expect(changes).toEqual(['']);
        expect(screen.getByText('0')).toBeTruthy();
        expect(queryActionButton('清除')).toBeNull();
    });
    it('restores the controlled value when a parent rejects clear', async () => {
        const changes: string[] = [];
        await render(<LineEdit aria-label='field' value='keep' allowClear onValueChange={value => changes.push(value)} />);
        await fireEvent.click(getActionButton('清除'));
        expect(changes).toEqual(['']);
        expect((screen.getByLabelText('field') as HTMLInputElement).value).toBe('keep');
    });
    it("位于可聚焦页面内时，点击内边距仍将焦点放入编辑区", async () => {
        await render(<main tabIndex={-1}><LineEdit label="工作区" defaultValue="北区" /></main>);
        const editor = screen.getByRole("textbox", { name: "工作区" });
        await fireEvent.click(editor.parentElement!);
        expect(document.activeElement).toBe(editor);
    });
    it('错误优先于警告和帮助，恢复后保留字段、关联和计数', async () => {
        const props = { label: "项目", supportingText: "填写项目", showCount: true, defaultValue: "Crab" };
        const view = await renderComponent(LineEdit, props);
        const field = screen.getByRole("textbox", { name: "项目" });
        const association = field.getAttribute("aria-describedby")!;
        const message = () => document.getElementById(association.split(" ")[0])!;
        const warning = { ...props, warningText: "名称相似" };
        await view.updateProps(warning);
        expect(message().textContent).toBe("名称相似");
        expect(message().querySelector('svg[aria-hidden="true"]')).toBeTruthy();
        expect(field.getAttribute("aria-invalid")).toBeNull();
        await view.updateProps({ ...warning, errorText: "名称已被占用" });
        expect(message().textContent).toBe("名称已被占用");
        expect(message().getAttribute("role")).toBe("alert");
        expect(message().querySelector('svg[aria-hidden="true"]')).toBeTruthy();
        expect(field.getAttribute("aria-invalid")).toBe("true");
        await view.updateProps(props);
        expect(message().textContent).toBe("填写项目");
        expect(message().querySelector("svg")).toBeNull();
        expect(field.getAttribute("aria-describedby")).toBe(association);
        expect(field.getAttribute("aria-invalid")).toBeNull();
        expect(field.isConnected).toBe(true);
    });
    it("外置标签和说明使用唯一 ID，错误替换辅助说明并保留外部关联", async () => {
        const { rerender } = await render(<><p id="external">外部说明</p><LineEdit label="项目名称" supportingText="最多十字" aria-describedby="external" value="Crab" onValueChange={handleInputChange} maxLength={10} showCount /><LineEdit label="团队名称" /></>);
        const input = inputByLabel("项目名称") as HTMLInputElement;
        const other = inputByLabel("团队名称") as HTMLInputElement;
        expect(input.id === other.id).toBe(false);
        const descriptions = input.getAttribute("aria-describedby")!.split(" ").map(id => document.getElementById(id)?.textContent);
        expect(descriptions).toEqual(["外部说明", "最多十字", "4/10"]);
        await rerender(<LineEdit label="项目名称" supportingText="最多十字" errorText="名称已被使用，请换一个" />);
        const invalid = inputByLabel("项目名称");
        expect(invalid.getAttribute("aria-invalid")).toBe("true");
        expect(document.getElementById(invalid.getAttribute("aria-describedby")!)?.textContent).toBe("名称已被使用，请换一个");
        expect(screen.queryByText("最多十字")).toBeNull();
    });
    it("外观切换保留原生输入值，borderless 仍提供关联标签", async () => {
        const { updateProps } = await renderComponent(LineEdit, { appearance: "filled", label: "名称", defaultValue: "Crab" });
        const input = inputByLabel("名称") as HTMLInputElement;
        await enterText(input, "新项目");
        await updateProps({ appearance: "outlined", label: "名称", defaultValue: "Crab" });
        expect((inputByLabel("名称") as HTMLInputElement).value).toBe("新项目");
        expect(inputByLabel("名称")).toBe(input);
        await updateProps({ bordered: false, appearance: "filled", label: "名称", defaultValue: "Crab" });
        expect(inputByLabel("名称").parentElement?.getAttribute("data-appearance")).toBeNull();
    });
    it("禁用密码框不能通过按钮显示内容，只读框仍可查看", async () => {
        await render(<><LineEdit type="password" disabled aria-label="禁用密码" /><LineEdit type="password" readOnly aria-label="只读密码" /></>);
        const buttons = document.querySelectorAll<HTMLButtonElement>('button[aria-label="显示密码"]');
        expect(buttons[0].disabled).toBe(true);
        await fireEvent.click(buttons[0]);
        expect(screen.getByLabelText("禁用密码").getAttribute("type")).toBe("password");
        await fireEvent.click(buttons[1]);
        expect(screen.getByLabelText("只读密码").getAttribute("type")).toBe("text");
    });
    it("受控清除后焦点回到输入框，允许立即继续编辑", async () => {
        function Editor() {
            const [value, setValue] = useState("项目名称");
            return <LineEdit aria-label="项目" value={value} allowClear onValueChange={setValue} />;
        }
        await render(<Editor />);
        const clear = getActionButton("清除");
        clear.focus();
        await fireEvent.click(clear);
        const input = screen.getByLabelText("项目") as HTMLInputElement;
        expect(input.value).toBe("");
        expect(document.activeElement).toBe(input);
        expect(queryActionButton("清除")).toBeNull();
    });
    it("错误状态提供无效语义，并尊重显式校验语义", async () => {
        await render(<><LineEdit status="error" aria-label="错误" /><LineEdit status="warning" aria-label="提醒" /><LineEdit status="error" aria-invalid="grammar" aria-label="显式" /></>);
        expect(screen.getByLabelText("错误").getAttribute("aria-invalid")).toBe("true");
        expect(screen.getByLabelText("提醒").hasAttribute("aria-invalid")).toBe(false);
        expect(screen.getByLabelText("显式").getAttribute("aria-invalid")).toBe("grammar");
    });
    describe("基础渲染", () => {
        it("应渲染 input 元素", async () => {
            await render(<LineEdit />);
            expect(document.querySelector("input")).toBeTruthy();
        });
        it("prefix 应渲染到 input 左侧", async () => {
            await render(<LineEdit prefix={<span data-testid="prefix-icon"/>}/>);
            expect(screen.getByTestId("prefix-icon")).toBeTruthy();
        });
        it("suffix 应渲染到 input 右侧", async () => {
            await render(<LineEdit suffix={<span data-testid="suffix-icon"/>}/>);
            expect(screen.getByTestId("suffix-icon")).toBeTruthy();
        });
    });
    describe("bordered", () => {
        it("bordered={false} 时应仍渲染 input 且不报错", async () => {
            await render(<LineEdit bordered={false} value="x" onValueChange={handleInputChange}/>);
            const input = document.querySelector("input") as HTMLInputElement;
            expect(input.value).toBe("x");
        });
    });
    describe("disabled 状态", () => {
        it("disabled 时 input 应被禁用", async () => {
            await render(<LineEdit disabled/>);
            const input = document.querySelector("input") as HTMLInputElement;
            expect(input.disabled).toBe(true);
        });
        it("disabled 时容器应有 aria-disabled 属性", async () => {
            const { container } = await render(<LineEdit disabled/>);
            expect((container.firstChild as HTMLElement).getAttribute("aria-disabled")).toBe("true");
        });
        it("非 disabled 时容器不应有 aria-disabled 属性", async () => {
            const { container } = await render(<LineEdit />);
            expect((container.firstChild as HTMLElement).hasAttribute("aria-disabled")).toBe(false);
        });
    });
    describe("allowClear", () => {
        it("有值且 allowClear 时应显示清除按钮", async () => {
            await render(<LineEdit value="hello" allowClear onValueChange={handleInputChange} onClear={mock.fn()}/>);
            expect(getActionButton("清除")).toBeTruthy();
        });
        it("值为空时不应显示清除按钮", async () => {
            await render(<LineEdit value="" allowClear onValueChange={handleInputChange} onClear={mock.fn()}/>);
            expect(queryActionButton("清除")).toBeNull();
        });
        it("未传 allowClear 时不应显示清除按钮", async () => {
            await render(<LineEdit value="hello" onValueChange={handleInputChange}/>);
            expect(queryActionButton("清除")).toBeNull();
        });
        it("disabled 时不应显示清除按钮", async () => {
            await render(<LineEdit value="hello" allowClear disabled onValueChange={handleInputChange} onClear={mock.fn()}/>);
            expect(queryActionButton("清除")).toBeNull();
        });
        it("readOnly 时不应显示清除按钮", async () => {
            await render(<LineEdit value="hello" allowClear readOnly onValueChange={handleInputChange} onClear={mock.fn()}/>);
            expect(queryActionButton("清除")).toBeNull();
        });
        it("点击清除按钮应触发 onClear 回调", async () => {
            const handleClear = mock.fn();
            await render(<LineEdit value="hello" allowClear onValueChange={handleInputChange} onClear={handleClear}/>);
            await fireEvent.click(getActionButton("清除"));
            expect(handleClear).toHaveBeenCalledTimes(1);
        });
    });
    describe("密码可见性切换", () => {
        it("type=password 时应显示密码切换按钮", async () => {
            await render(<LineEdit type="password"/>);
            expect(getActionButton("显示密码")).toBeTruthy();
        });
        it("非 password 类型时不应显示切换按钮", async () => {
            await render(<LineEdit type="text"/>);
            expect(queryActionButton("显示密码")).toBeNull();
            expect(queryActionButton("隐藏密码")).toBeNull();
        });
        it("点击切换按钮后 input type 应变为 text", async () => {
            await render(<LineEdit type="password"/>);
            const input = document.querySelector("input") as HTMLInputElement;
            expect(input.type).toBe("password");
            await fireEvent.click(getActionButton("显示密码"));
            expect(input.type).toBe("text");
        });
        it("再次点击应切换回 password", async () => {
            await render(<LineEdit type="password"/>);
            const input = document.querySelector("input") as HTMLInputElement;
            await fireEvent.click(getActionButton("显示密码"));
            await fireEvent.click(getActionButton("隐藏密码"));
            expect(input.type).toBe("password");
        });
    });
    describe("showCount 字符计数", () => {
        it("showCount 有值时应显示字符数", async () => {
            await render(<LineEdit value="hello" showCount onValueChange={handleInputChange}/>);
            expect(screen.getByText("5")).toBeTruthy();
        });
        it("showCount + maxLength 应显示 count/max 格式", async () => {
            await render(<LineEdit value="hello" showCount maxLength={10} onValueChange={handleInputChange}/>);
            expect(screen.getByText("5/10")).toBeTruthy();
        });
        it("showCount 时 maxLength 应传给 input", async () => {
            await render(<LineEdit value="hi" showCount maxLength={20} onValueChange={handleInputChange}/>);
            const input = document.querySelector("input") as HTMLInputElement;
            expect(input.maxLength).toBe(20);
        });
        it("非受控空输入显示零字符计数", async () => {
            await render(<LineEdit showCount/>);
            // 受控与非受控使用一致的计数语义
            expect(screen.getByText("0")).toBeTruthy();
        });
    });
    describe("maxLength 传递", () => {
        it("maxLength 应正确传递给 input 元素", async () => {
            await render(<LineEdit maxLength={50}/>);
            const input = document.querySelector("input") as HTMLInputElement;
            expect(input.maxLength).toBe(50);
        });
    });
});

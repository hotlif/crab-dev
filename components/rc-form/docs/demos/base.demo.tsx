export const meta = {
    title: "基础用法",
    description: "字段标签与校验反馈由 LineEdit 自行呈现，使用当前主题的标签布局；表单实例操作的结果直接显示在下方。",
};

import { css } from "@crab-dev/css";
import { useState } from "@crab-dev/aot-dom";
import token from "@crab-dev/rc-token-semantic";
import Button from "@crab-dev/rc-button";
import LineEdit from "@crab-dev/rc-line-edit";
import Form, { Item, useForm } from "../../src/index.js";

interface UserInfo {
    user: {
        username: string;
        password: string;
    };
}

const formStyle = css`
    max-width: 480px;
    & summary {
        cursor: pointer;
        color: ${token.color.text.secondary};
        padding-block: ${token.space["component-gap"]};
    }
`;

const actionRowStyle = css`
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 4px;
`;

const resultStyle = css`
    display: block;
    margin-block: ${token.space['stack-gap']};
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    color: ${token.color.text.secondary};
`;

function summarize({ username, password }: { username: unknown; password: unknown }) {
    return `用户「${username || "未填写"}」，密码${password ? "已填写" : "未填写"}。`;
}

const SimpleFrame = () => {
    const [form] = useForm<UserInfo>();
    const [result, setResult] = useState("仅供本地演示，请勿输入真实密码。");

    return (
        <Form
            className={formStyle}
            form={form}
            defaultValue={{
                user: {
                    username: "ada",
                    password: "password",
                },
            }}
            onSubmitSuccess={async (values) => {
                setResult(`提交成功。${summarize(values.user)}`);
            }}
            onSubmitFailed={async () => {
                setResult("提交未通过，请根据字段下方的错误提示补全内容。");
            }}
        >
            <Item label="用户名" labelPlacement="control" name={["user", "username"]} adapter="value" required>
                <LineEdit placeholder="请输入用户名" />
            </Item>
            <Item label="密码" labelPlacement="control" name={["user", "password"]} adapter="value" required>
                <LineEdit type="password" placeholder="请输入密码" />
            </Item>

            <div className={actionRowStyle}>
                <Button type="button" appearance="primary" onClick={async () => { await form.submit(); }}>
                    提交
                </Button>
                <Button type="button" onClick={async () => {
                    await form.resetFields();
                    setResult("已恢复初始值，并清除校验反馈。");
                }}>
                    重置
                </Button>
            </div>
            <output className={resultStyle} aria-live="polite">{result}</output>
            <details>
                <summary>查看表单 API 操作</summary>
                <div className={actionRowStyle}>
                    <Button
                        type="button"
                        appearance="subtle"
                        onClick={() => {
                            setResult(`getFieldsValue：${summarize(form.getFieldsValue().user)}`);
                        }}
                    >
                        getFieldsValue
                    </Button>
                    <Button
                        type="button"
                        appearance="subtle"
                        onClick={() => {
                            const username = form.getFieldValue(["user", "username"]);
                            const password = form.getFieldValue(["user", "password"]);
                            setResult(`getFieldValue：${summarize({ username, password })}`);
                        }}
                    >
                        getFieldValue
                    </Button>
                    <Button
                        type="button"
                        appearance="subtle"
                        onClick={() => {
                            form.setFieldsValue({
                                user: {
                                    username: `user-${crypto.randomUUID().slice(0, 8)}`,
                                    password: `pwd-${crypto.randomUUID().slice(0, 8)}`,
                                },
                            });
                            setResult("setFieldsValue：已同时更新用户名与密码。");
                        }}
                    >
                        setFieldsValue
                    </Button>
                    <Button
                        type="button"
                        appearance="subtle"
                        onClick={() => {
                            form.setFieldValue(["user", "username"], crypto.randomUUID().slice(0, 8));
                            setResult("setFieldValue：已更新用户名，密码保持不变。");
                        }}
                    >
                        setFieldValue
                    </Button>
                </div>
            </details>
        </Form>
    );
};

export default SimpleFrame;

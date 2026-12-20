export const meta = {
    title: "附件校验与重置",
    description: "选择最多 3 份 PDF 或 CSV 文件，每份不超过 5 MiB。这里只检查文件，不会上传。",
};

import { useState } from "@crab-dev/aot-dom";
import { css } from "@crab-dev/css";
import Button from "@crab-dev/rc-button";
import Form, { Item, useForm } from "@crab-dev/rc-form";
import token from "@crab-dev/rc-token-semantic";
import Upload, { type UploadFile } from "@crab-dev/rc-upload";

interface Expense {
    attachments: UploadFile[];
}

const actions = css`
    display: flex;
    gap: ${token.space['component-gap']};
    flex-wrap: wrap;
    align-items: center;
`;

export default function AttachmentForm() {
    const [form] = useForm<Expense>();
    const [result, setResult] = useState("");
    return (
        <Form
            form={form}
            defaultValue={{ attachments: [] }}
            onFieldValueChange={() => setResult("")}
            onSubmitSuccess={({ attachments }) => {
                const bytes = attachments.reduce((sum, item) => sum + item.file.size, 0);
                setResult(`已选 ${attachments.length} 个附件，合计 ${bytes} 字节。`);
            }}
        >
            <Item name="attachments" label="报销附件" adapter="value" required>
                <Upload multiple accept=".csv,.pdf" maxCount={3} maxSize={5 * 1024 * 1024} />
            </Item>
            <div className={actions}>
                <Button type="submit" appearance="primary">检查附件</Button>
                <Button type="button" onClick={() => {
                    form.resetFields();
                    setResult("");
                }}>重置</Button>
                <output aria-live="polite">{result}</output>
            </div>
        </Form>
    );
}

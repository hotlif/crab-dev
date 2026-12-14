export const meta = {
    title: "基础用法",
    description: "四种类型的警告提示，通过 `type` 属性设置",
};

import { css } from "@crab-dev/css";
import Alert from "../../src/index.js";

const BasicDemo = () => {
    return (
        <div
            className={css`
                display: flex;
                flex-direction: column;
                gap: 1rem;
            `}
        >
            <Alert type="success">项目设置已保存。</Alert>
            <Alert type="info">分享链接将在 7 天后失效。</Alert>
            <Alert type="warning">存储空间仅剩 2 GB。</Alert>
            <Alert type="error">保存失败，请检查网络后重试。</Alert>
        </div>
    );
};

export default BasicDemo;

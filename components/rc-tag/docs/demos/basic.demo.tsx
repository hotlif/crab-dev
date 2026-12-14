export const meta = {
    title: "基础用法",
    description: "基础的标签展示，通过 `color` 属性设置不同颜色预设",
};

import { css } from "@crab-dev/css";
import Tag from "../../src/index.js";

const BasicDemo = () => {
    return (
        <div
            className={css`
                display: flex;
                align-items: center;
                gap: 0.5rem;
                flex-wrap: wrap;
            `}
        >
            <Tag>待开始</Tag>
            <Tag color="primary">进行中</Tag>
            <Tag color="success">已完成</Tag>
            <Tag color="warning">即将到期</Tag>
            <Tag color="error">已逾期</Tag>
        </div>
    );
};

export default BasicDemo;

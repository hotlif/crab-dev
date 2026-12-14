export const meta = {
    title: "标签尺寸",
    description: "通过 `size` 属性设置标签尺寸",
};

import { css } from "@crab-dev/css";
import { useId, useState } from "@crab-dev/aot-dom";
import Tag from "../../src/index.js";

const SizeDemo = () => {
    const controlId = useId();
    const [size, setSize] = useState<"large" | "medium" | "small">("medium");

    return (
        <div>
            <div
                className={css`
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    margin-bottom: 1.5rem;
                `}
            >
                <label htmlFor={controlId}>请选择大小</label>
                <select
                    id={controlId}
                    value={size}
                    onChange={e => setSize(e.currentTarget.value as "large" | "medium" | "small")}
                >
                    <option value="large">Large</option>
                    <option value="medium">Medium</option>
                    <option value="small">Small</option>
                </select>
            </div>
            <div
                className={css`
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    flex-wrap: wrap;
                `}
            >
                <Tag size={size}>Default</Tag>
                <Tag size={size} color="primary">Primary</Tag>
                <Tag size={size} color="success">Success</Tag>
                <Tag size={size} color="warning">Warning</Tag>
                <Tag size={size} color="error">Error</Tag>
            </div>
        </div>
    );
};

export default SizeDemo;

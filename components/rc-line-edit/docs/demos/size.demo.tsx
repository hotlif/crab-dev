export const meta = {
    title: "尺寸",
    description: "通过 `size` 属性设置输入框尺寸",
};

import { css } from "@crab-dev/css";
import { useId, useState } from "@crab-dev/aot-dom";
import LineEdit from "../../src/index.js";

const SizeDemo = () => {
    const controlId = useId();
    const [size, setSize] = useState<"large" | "medium" | "small">("medium");

    return (
        <div
            className={css`
                padding: 1rem;
            `}
        >
            <div
                className={css`
					display: flex;
					align-items: flex-start;
					gap: 0.5rem;
					margin-bottom: 1rem;
				`}
            >
                <label htmlFor={controlId}>请选择大小</label>
                <select
                    id={controlId}
                    value={size}
                    onChange={(e) =>
                        setSize(e.currentTarget.value as "large" | "medium" | "small")
                    }
                >
                    <option value="large">Large</option>
                    <option value="medium">Medium</option>
                    <option value="small">Small</option>
                </select>
            </div>
            <LineEdit size={size} placeholder="请输入内容" />
        </div>
    );
};

export default SizeDemo;

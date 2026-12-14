export const meta = {
    title: "开关尺寸",
    description: "通过 `size` 属性设置开关尺寸, 支持 `large`、`medium`、`small` 三种",
};

import { css } from "@crab-dev/css";
import { useState } from "@crab-dev/aot-dom";
import Switch from "../../src/index.js";

const SizeDemo = () => {
    const [checked, setChecked] = useState(false);

    return (
        <div
            className={css`
                display: flex;
                align-items: center;
                gap: 1rem;
            `}
        >
            <Switch
                size="large"
                checked={checked}
                onCheckedChange={(val) => setChecked(val)}
            >
                Large
            </Switch>
            <Switch
                size="medium"
                checked={checked}
                onCheckedChange={(val) => setChecked(val)}
            >
                Middle
            </Switch>
            <Switch
                size="small"
                checked={checked}
                onCheckedChange={(val) => setChecked(val)}
            >
                Small
            </Switch>
        </div>
    );
};

export default SizeDemo;

export const meta = {
    title: "基础用法",
    description: "点击文字或按空格键切换勾选状态。",
};

import { useState } from "@crab-dev/aot-dom";
import Checkbox from "../../src/index.js";

const BasicDemo = () => {
    const [checked, setChecked] = useState(false);

    return (
        <Checkbox
            checked={checked}
            onCheckedChange={(val) => setChecked(val)}
        >
            同时通知项目成员
        </Checkbox>
    );
};

export default BasicDemo;

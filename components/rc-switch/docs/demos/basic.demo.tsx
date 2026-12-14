export const meta = {
    title: "基础用法",
    description: "切换后立即生效，点击说明文字也能切换。",
};

import { useState } from "@crab-dev/aot-dom";
import Switch from "../../src/index.js";

const BasicDemo = () => {
    const [checked, setChecked] = useState(false);

    return (
        <Switch
            checked={checked}
            onCheckedChange={(val) => setChecked(val)}
        >
            接收评论提醒
        </Switch>
    );
};

export default BasicDemo;

export const meta = {
    title: "基础用法",
    description: "通过 `open` 控制显示，点击遮罩、关闭按钮或按 `Esc` 均可关闭。",
};

import { useState } from "@crab-dev/aot-dom";
import Button from "@crab-dev/rc-button";

import Drawer from "../../src/index.js";

const BasicDemo = () => {
    const [open, setOpen] = useState(false);
    return (
        <div>
            <Button onClick={() => setOpen(true)}>打开抽屉</Button>
            <Drawer open={open} onOpenChange={setOpen} title="基本信息">
                <p>项目名称　移动端体验优化</p>
                <p>负责人　林夏</p>
            </Drawer>
        </div>
    );
};

export default BasicDemo;

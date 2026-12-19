import { useState } from "@crab-dev/aot-dom";
import Button from "@crab-dev/rc-button";
import { EyeIcon } from "@crab-dev/rc-icon";

export default function Example() {
    const [open, setOpen] = useState(false);
    return <>
        <Button icon={<EyeIcon />} aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? "收起摘要" : "查看摘要"}
        </Button>
        {open && <p>5 份巡检报告已归档。</p>}
    </>;
}

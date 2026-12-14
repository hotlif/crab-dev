import { useState } from "@crab-dev/aot-dom";
import Button from "@crab-dev/rc-button";
import Dialog from "../../src/index.js";

export const meta = {
    title: "发布前确认",
    description: "先说明发布范围。确认后可恢复草稿，取消或按 Esc 不改变原来的状态。",
};

export default function BaseDemo() {
    const [open, setOpen] = useState(false);
    const [published, setPublished] = useState(false);
    return (
        <div>
            <Button appearance={published ? "outlined" : "primary"}
                onClick={() => published ? setPublished(false) : setOpen(true)}>
                {published ? "恢复草稿" : "发布项目周报"}
            </Button>
            <p role="status">{published ? "周报已发布，团队成员可见。" : "草稿仅自己可见。"}</p>
            <Dialog title="发布项目周报？" open={open} onOpenChange={setOpen}
                i18n={{ confirmText: "确认发布", cancelText: "继续编辑" }}
                onConfirm={() => {
                    setPublished(true);
                    return true;
                }}>
                发布后，团队成员可以查看这份周报。你可以随时将它恢复为草稿。
            </Dialog>
        </div>
    );
}

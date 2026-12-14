import { useState } from "@crab-dev/aot-dom";
import { css } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";
import Checkbox from "@crab-dev/rc-checkbox";
const layout = css`
    display: grid;
    gap: ${token.space["group-gap"]};
`;
export default function Example() {
    const [checked, setChecked] = useState(true);
    return (
        <div className={layout}>
            <Checkbox checked={checked} onCheckedChange={setChecked}>
                接收项目通知
            </Checkbox>
            <output aria-live="polite">通知{checked ? "已开启" : "已关闭"}</output>
        </div>
    );
}

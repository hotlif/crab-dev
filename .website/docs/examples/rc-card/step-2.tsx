import { useState } from "@crab-dev/aot-dom";
import Card from "@crab-dev/rc-card";
import Button from "@crab-dev/rc-button";
export default function Example() {
    const [saved, setSaved] = useState(false);
    return (
        <Card
            title="设计规范"
            extra={
                <Button onClick={() => setSaved((value) => !value)}>
                    {saved ? "取消收藏" : "收藏"}
                </Button>
            }
        >
            统一团队的组件用法和交互细节。
            <p aria-live="polite">{saved ? "已收藏" : "尚未收藏"}</p>
        </Card>
    );
}

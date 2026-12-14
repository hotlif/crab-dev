
export const meta = {
    title: "基本",
    description: "选择通知的出现位置，预览一条项目更新。",
};

import { useState } from "@crab-dev/aot-dom";
import { type Direction, useNotification } from "../../src/index.js";
import { css } from "@crab-dev/css";
import Button from "@crab-dev/rc-button";
import Select from "@crab-dev/rc-select";
import token from "@crab-dev/rc-token-semantic";

const directionOptions: Array<{ label: string; value: Direction }> = [
    { label: "顶部居中", value: "top" },
    { label: "左上角", value: "topLeft" },
    { label: "右上角", value: "topRight" },
    { label: "底部居中", value: "bottom" },
    { label: "左下角", value: "bottomLeft" },
    { label: "右下角", value: "bottomRight" },
];

const layoutStyle = css`
    display: grid;
    gap: ${token.space["section-gap"]};
    width: 100%;
    max-width: calc(${token.size[64]} * 5);
    margin-bottom: ${token.space["section-gap"]};
`;

const SizeDemo = () => {
    const [direction, setDirection] = useState<Direction>("topRight")
    const [notification, contextHolder] = useNotification();
    return (
        <div className={layoutStyle}>
            <Select
                label="通知位置"
                value={direction}
                options={directionOptions}
                onValueChange={value => {
                    const option = directionOptions.find(item => item.value === value);
                    if (option) setDirection(option.value);
                }}
            />

            <Button
                onClick={() => {
                    notification.open({
                        title: "周报已生成",
                        description: "本周完成 12 项任务，可在项目动态中查看。",
                        direction: direction,
                        duration: 3000
                    })
                }}
            >
                发送通知
            </Button>
            {contextHolder}
        </div>
    )
}

export default SizeDemo;

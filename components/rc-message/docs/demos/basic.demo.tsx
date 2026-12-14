export const meta = {
    title: "基础用法",
    description: "通过 `useMessage` Hook 创建消息实例，支持五种类型的消息提示",
};

import { css } from "@crab-dev/css";
import Button from "@crab-dev/rc-button";
import token from "@crab-dev/rc-token-semantic";
import { useMessage } from "../../src/index.js";

const BasicDemo = () => {
    const [message, contextHolder] = useMessage();

    return (
        <div>
            {contextHolder}
            <div
                className={css`
                    display: flex;
                    gap: ${token.space["component-gap"]};
                    flex-wrap: wrap;
                `}
            >
                <Button onClick={() => { message.success("修改已保存"); }}>
                    保存成功
                </Button>
                <Button onClick={() => { message.error("同步失败，请检查网络后重试"); }}>
                    同步失败
                </Button>
                <Button onClick={() => { message.warning("空间不足，请先清理文件"); }}>
                    空间不足
                </Button>
                <Button onClick={() => { message.info("已切换到只读模式"); }}>
                    只读提示
                </Button>
                <Button onClick={() => { message.loading("正在生成预览…", 1800); }}>
                    加载预览
                </Button>
            </div>
        </div>
    );
};

export default BasicDemo;

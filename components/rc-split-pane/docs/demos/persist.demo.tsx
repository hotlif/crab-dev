export const meta = {
    title: "记住尺寸与键盘调整",
    description: "persistKey 记住用户调整（刷新页面后仍生效）；Tab 聚焦分隔条后可用方向键步进、Home/End 到边界、Enter 复位",
};

import { useState } from '@crab-dev/aot-dom';
import { cx } from '@crab-dev/css';
import { useDemoBounds, frameStyle, paneStyle, sidebarStyle } from '../demo-style.js';
import SplitPane from '../../src/index.js';


const PersistDemo = () => {
    const bounds = useDemoBounds(120, 400);
    const [size, setSize] = useState<number | null>(null);

    return (
        <div ref={bounds.frame} className={frameStyle}>
            <SplitPane
                defaultSize={200}
                min={bounds.min}
                max={bounds.max}
                step={24}
                persistKey="rc-split-pane-demo"
                onSizeChange={setSize}
            >
                <div className={cx(paneStyle, sidebarStyle)}>
                    {size === null ? '项目目录' : `${Math.round(size)}px`}
                </div>
                <div className={paneStyle}>内容区</div>
            </SplitPane>
        </div>
    );
};

export default PersistDemo;

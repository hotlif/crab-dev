export const meta = {
    title: "基础用法",
    description: "拖动分隔条或按左右方向键调整目录宽度，双击或按 Enter 复位。",
};

import { cx } from '@crab-dev/css';
import { useDemoBounds, frameStyle, paneStyle, sidebarStyle } from '../demo-style.js';
import SplitPane from '../../src/index.js';


const BasicDemo = () => {
    const bounds = useDemoBounds(120, 360);
    return (
        <div ref={bounds.frame} className={frameStyle}>
            <SplitPane defaultSize={200} min={bounds.min} max={bounds.max}>
                <div className={cx(paneStyle, sidebarStyle)}>项目目录</div>
                <div className={paneStyle}>内容区</div>
            </SplitPane>
        </div>
    );
};

export default BasicDemo;

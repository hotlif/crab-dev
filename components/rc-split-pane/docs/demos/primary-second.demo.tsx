export const meta = {
    title: "定宽侧在后",
    description: "primary=second 时右侧面板定宽（编辑器右挂侧栏的典型布局），拖拽方向自动反转",
};

import { cx } from '@crab-dev/css';
import { useDemoBounds, frameStyle, paneStyle, sidebarStyle } from '../demo-style.js';
import SplitPane from '../../src/index.js';


const PrimarySecondDemo = () => {
    const bounds = useDemoBounds(160, 400);
    return (
        <div ref={bounds.frame} className={frameStyle}>
            <SplitPane primary="second" defaultSize={220} min={bounds.min} max={bounds.max}>
                <div className={paneStyle}>内容区</div>
                <div className={cx(paneStyle, sidebarStyle)}>属性栏</div>
            </SplitPane>
        </div>
    );
};

export default PrimarySecondDemo;

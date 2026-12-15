import { useState } from '@crab-dev/aot-dom';
import Button from '@crab-dev/rc-button';
import { useMediaQuery } from '../../src/index.js';

export const meta = {
    title: "useMediaQuery 响应媒体查询",
    description: "切换宽度断点或调整预览窗口，查看当前预览视口是否匹配。",
};

export default function Demo() {
    const [limit, setLimit] = useState(640);
    const matches = useMediaQuery(() => '(max-width: ' + limit + 'px)');

    return (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center" }}>
            <Button type="button" size="s" onClick={() => setLimit(limit === 640 ? 960 : 640)}>切换断点</Button>
            <output>视口宽度 ≤ {limit}px · {matches() ? '匹配' : '未匹配'}</output>
        </div>
    );
}

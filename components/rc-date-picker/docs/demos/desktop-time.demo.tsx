import { TimePicker } from '@crab-dev/rc-date-picker';
import { css } from '@crab-dev/css';
import token from '@crab-dev/rc-token-semantic';

export const meta = { title: '数字时间输入', description: '使用数字字段编辑时间，空间充足时可切换到表盘。' };
const frame = css`padding: ${token.space['section-gap']}; max-width: 320px;`;
export default function DesktopTimeDemo() {
    return <div className={frame}>
        <TimePicker label="开始时间" panelProps={{ defaultMode: "input" }} defaultValue={{ hour: 9, minute: 30, second: 0 }} supportingText="打开后可用键盘调整小时与分钟。" />
    </div>;
}

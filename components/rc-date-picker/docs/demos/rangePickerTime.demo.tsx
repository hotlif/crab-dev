import { css } from '@crab-dev/css';
import { useState } from '@crab-dev/aot-dom';
import { RangePicker, toPickerDateTime, type RangePickerValue } from '@crab-dev/rc-date-picker';

export const meta = {
    title: '日期时间区间',
    description: '为跨年维护窗口选择起止日期和时分。仅可选择排班期内的日期。',
};

const start = toPickerDateTime('2026-12-31T22:30+08:00[Asia/Shanghai]');
const overnight: RangePickerValue = [start, start.add({ hours: 4 })];

export default function RangePickerTimeDemo() {
    const [period, setPeriod] = useState<RangePickerValue | null>(overnight);
    return <div className={css`width: 100%; max-width: 28rem;`}>
        <RangePicker
            showTime
            timeZone="Asia/Shanghai"
            label="维护时间"
            supportingText="排班期为 2026 年 12 月 28 日至 2027 年 1 月 5 日。"
            value={period}
            onValueChange={setPeriod}
            range={{ start: start.subtract({ days: 3 }), end: start.add({ days: 5 }) }}
            presets={[
                { label: '跨年维护', value: overnight },
                { label: '元旦上午', value: [start.add({ hours: 11 }), start.add({ hours: 13 })] },
            ]}
        />
    </div>;
}

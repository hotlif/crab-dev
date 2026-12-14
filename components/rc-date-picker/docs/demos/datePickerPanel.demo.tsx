import { toPickerDateTime } from '@crab-dev/rc-date-picker';

export const meta = {
    title: "日期面板",
    description: "基础的日期选择面板组件示例。",
};

import DatePickerPanel from "../../src/panels/datePickerPanel.js";


const now = toPickerDateTime(`${new Date().toISOString()}[${Intl.DateTimeFormat().resolvedOptions().timeZone}]`);

const SizeDemo = () => {

    return (
        <div
            style={{
                width: '250px'
            }}
        >
            <DatePickerPanel
                value={now}
                weekStartDay={1}
                range={{
                    start: now.subtract({ days: 7 }),
                    end: now.add({ days: 7 }),
                }}
            />
        </div>
    )
}

export default SizeDemo;

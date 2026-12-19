import { useState } from "@crab-dev/aot-dom";
import { RangePicker, type RangePickerValue } from "@crab-dev/rc-date-picker";

export default function Example() {
    const [period, setPeriod] = useState<RangePickerValue | null>(null);
    return <>
        <RangePicker label="统计区间" timeZone="Asia/Shanghai" value={period} onValueChange={setPeriod} />
        <output>{period ? period.map(day => day.toPlainDate().toString()).join(" 至 ") : "未选择区间"}</output>
    </>;
}

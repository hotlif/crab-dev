import Radio, { RadioGroup } from "@crab-dev/rc-radio";

export default function Example() {
    return (
        <RadioGroup aria-label="通知频率" defaultValue="weekly">
            <Radio value="daily">每天摘要</Radio>
            <Radio value="weekly">每周摘要</Radio>
        </RadioGroup>
    );
}

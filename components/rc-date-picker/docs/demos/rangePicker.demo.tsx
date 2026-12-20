import { RangePicker } from '@crab-dev/rc-date-picker';

export const meta = {
    title: '日期区间',
    description: '分别点击起止日，或用快捷区间选择最近一周。确认后更新统计范围。',
};

export default function RangePickerDemo() {
    return <RangePicker label="统计区间" timeZone="Asia/Shanghai"
        supportingText="按上海时间统计，包含开始和结束当天。" />;
}

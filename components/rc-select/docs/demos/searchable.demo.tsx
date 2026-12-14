import { css } from "@crab-dev/css";
import Select from "@crab-dev/rc-select";

export const meta = {
    title: "搜索城市",
    description: "设置 searchable 后，输入城市名称就能筛选已有选项。选择后可用清除按钮重新选择。",
    group: "数据录入",
    component: "Select 选择器",
    order: 30,
};

const field = css`width: min(100%, 20rem); margin-inline: auto;`;
const cities = [
    { value: "hz", label: "杭州" },
    { value: "sh", label: "上海" },
    { value: "sg", label: "新加坡" },
    { value: "sz", label: "深圳" },
    { value: "gz", label: "广州" },
];

export default function SearchableDemo() {
    return <div className={field}>
        <Select label="工作城市" placeholder="搜索城市" options={cities}
            defaultValue="sh" searchable allowClear />
    </div>;
}

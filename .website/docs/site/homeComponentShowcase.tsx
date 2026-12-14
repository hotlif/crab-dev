import Alert from "@crab-dev/rc-alert";
import { AvatarGroup } from "@crab-dev/rc-avatar";
import Button from "@crab-dev/rc-button";
import Card from "@crab-dev/rc-card";
import Checkbox, { CheckboxGroup } from "@crab-dev/rc-checkbox";
import ColorPicker, { type OKLCHValue } from "@crab-dev/rc-color-picker";
import ConfigProvider, {
    type ConfigSize,
    type ConfigColorMode,
} from "@crab-dev/rc-config-provider";
import { DatePicker } from "@crab-dev/rc-date-picker";
import LineEdit from "@crab-dev/rc-line-edit";
import Radio, { RadioGroup } from "@crab-dev/rc-radio";
import Segmented, { type SegmentedValue } from "@crab-dev/rc-segmented";
import Select from "@crab-dev/rc-select";
import Slider from "@crab-dev/rc-slider";
import Switch from "@crab-dev/rc-switch";
import Tag from "@crab-dev/rc-tag";
import { useId, useState } from "@crab-dev/aot-dom";

const brandColors = {
    默认: null,
    海蓝: "#2563eb",
    葡萄紫: "#7c3aed",
    琥珀: "#c16b0c",
} as const;

type BrandName = keyof typeof brandColors;

const selectOptions = [
    { label: "设计系统", value: "design" },
    { label: "数据应用", value: "data" },
    { label: "业务后台", value: "admin" },
];

function toBrandName(value: SegmentedValue): BrandName {
    return typeof value === "string" && value in brandColors ? value as BrandName : "默认";
}

function toTheme(value: SegmentedValue): ConfigColorMode | undefined {
    return value === "dark" || value === "light" ? value : undefined;
}

function toSize(value: SegmentedValue): ConfigSize {
    return value === "small" || value === "large" ? value : "medium";
}

export default function HomeComponentShowcase() {
    const id = useId();
    const [theme, setTheme] = useState<ConfigColorMode | undefined>();
    const [brandName, setBrandName] = useState<BrandName>("默认");
    const [size, setSize] = useState<ConfigSize>("medium");
    const [name, setName] = useState("Crab Design");
    const [projects, setProjects] = useState(["design", "data"]);
    const [date, setDate] = useState<Temporal.ZonedDateTime | null>(null);
    const [color, setColor] = useState<OKLCHValue>({
        lightness: 0.205,
        chroma: 0,
        hue: 0,
        alpha: 1,
    });
    const [channels, setChannels] = useState<Array<string | number>>(["product", "design"]);
    const [frequency, setFrequency] = useState<string | number>("weekly");
    const [notifications, setNotifications] = useState(true);
    const [view, setView] = useState<SegmentedValue>("概览");
    const [progress, setProgress] = useState(68);
    const [message, setMessage] = useState("外观设置只影响此处的预览。");

    const resetAppearance = () => {
        setTheme(undefined);
        setSize("medium");
        setBrandName("默认");
    };

    return (
        <section className="crab-home-demo" aria-labelledby={`${id}-title`}>
            <header className="crab-home-section-heading crab-home-demo-heading">
                <h2 id={`${id}-title`}>组件预览</h2>
                <Button type="button" size="s" appearance="text" onClick={resetAppearance}
                    disabled={!theme && size === "medium" && brandName === "默认"}>
                    重置外观
                </Button>
            </header>
            <div className="crab-home-theme-controls" role="group" aria-label="预览外观">
                <div>
                    <span id={`${id}-theme`}>主题</span>
                    <Segmented block
                        aria-labelledby={`${id}-theme`}
                        size="small"
                        options={[{ label: "跟随全站", value: "inherit" }, { label: "亮色", value: "light" }, { label: "暗色", value: "dark" }]}
                        value={theme ?? "inherit"}
                        onValueChange={(value) => setTheme(toTheme(value))}
                    />
                </div>
                <div>
                    <span id={`${id}-size`}>尺寸</span>
                    <Segmented block
                        aria-labelledby={`${id}-size`}
                        size="small"
                        options={[{ label: "小", value: "small" }, { label: "中", value: "medium" }, { label: "大", value: "large" }]}
                        value={size}
                        onValueChange={(value) => setSize(toSize(value))}
                    />
                </div>
                <div>
                    <span id={`${id}-brand`}>品牌色</span>
                    <Segmented block
                        aria-labelledby={`${id}-brand`}
                        size="small"
                        options={(Object.keys(brandColors) as BrandName[]).map(key => ({
                            label: <span className="crab-home-swatch-label">
                                <span aria-hidden="true" className="crab-home-swatch" style={{ backgroundColor: brandColors[key] ?? undefined }} />
                                {key}
                            </span>,
                            value: key,
                        }))}
                        value={brandName}
                        onValueChange={(value) => setBrandName(toBrandName(value))}
                    />
                </div>
            </div>
            <ConfigProvider
                className="crab-home-demo-surface"
                colorMode={theme}
                size={size}
                brandColor={brandColors[brandName]}
            >
                <div className="crab-home-component-wall">
                    <div className="crab-home-component-column">
                        <Card variant="elevated" title="创建工作区" extra={<Tag color="primary" bordered={false}>表单</Tag>}>
                            <div className="crab-home-control-stack">
                                <div className="crab-home-field">
                                    <LineEdit
                                        label="工作区名称"
                                        supportingText="最多 24 字，可随时修改。"
                                        value={name}
                                        allowClear
                                        maxLength={24}
                                        onClear={() => setName("")}
                                        onValueChange={(value) => setName(value)}
                                    />
                                </div>
                                <div className="crab-home-field">
                                    <span id={`${id}-projects`}>应用类型</span>
                                    <Select
                                        aria-labelledby={`${id}-projects`}
                                        multiple
                                        allowClear
                                        maxTagCount={2}
                                        options={selectOptions}
                                        value={projects}
                                        onValueChange={setProjects}
                                    />
                                </div>
                                <div className="crab-home-inline-fields">
                                    <div className="crab-home-field">
                                        <span id={`${id}-date`}>计划日期</span>
                                        <DatePicker
                                            aria-labelledby={`${id}-date`}
                                            value={date}
                                            onValueChange={setDate}
                                            renderDisplayString={(value) => value?.toPlainDate().toString() ?? ""}
                                        />
                                    </div>
                                    <div className="crab-home-field crab-home-color-field">
                                        <span id={`${id}-color`}>强调色</span>
                                        <ColorPicker
                                            aria-labelledby={`${id}-color`}
                                            value={color}
                                            format="hex"
                                            showAlpha={false}
                                            onValueChange={(value) => value && setColor(value)}
                                        />
                                    </div>
                                </div>
                                <Button
                                    appearance="primary"
                                    shouldFitContainer
                                    disabled={!name.trim() || projects.length === 0}
                                    onClick={() => setMessage(`“${name.trim()}”工作区已在本地示例中创建。`)}
                                >
                                    创建工作区
                                </Button>
                            </div>
                        </Card>
                        <Card variant="filled" title="发布进度" extra={<strong>{progress}%</strong>}>
                            <div className="crab-home-control-stack">
                                <Slider
                                    value={progress}
                                    min={0}
                                    max={100}
                                    step={1}
                                    aria-label="发布进度"
                                    onValueChange={setProgress}
                                />
                                <div className="crab-home-status-row">
                                    <span><span className="crab-home-status-dot" aria-hidden="true" />自动检查</span>
                                    <Tag color={progress === 100 ? "success" : "warning"}>{progress === 100 ? "已完成" : "进行中"}</Tag>
                                </div>
                            </div>
                        </Card>
                    </div>
                    <div className="crab-home-component-column">
                        <Card variant="elevated" title="团队协作">
                            <div className="crab-home-control-stack">
                                <div className="crab-home-team-row">
                                    <AvatarGroup max={4} size="large" aria-label="项目成员" items={[
                                        { variant: "primary", children: "林" },
                                        { variant: "success", children: "周" },
                                        { variant: "warning", children: "陈" },
                                        { variant: "error", children: "许" },
                                        { children: "吴" },
                                        { variant: "primary", children: "+1" },
                                    ]} />
                                    <span>6 位成员在线</span>
                                </div>
                                <fieldset className="crab-home-fieldset">
                                    <legend>参与频道</legend>
                                    <CheckboxGroup value={channels} onValueChange={setChannels}>
                                        <Checkbox value="product">产品</Checkbox>
                                        <Checkbox value="design">设计</Checkbox>
                                        <Checkbox value="engineering">研发</Checkbox>
                                    </CheckboxGroup>
                                </fieldset>
                                <fieldset className="crab-home-fieldset">
                                    <legend>摘要频率</legend>
                                    <RadioGroup value={frequency} onValueChange={setFrequency} aria-label="摘要频率">
                                        <Radio value="daily">每天</Radio>
                                        <Radio value="weekly">每周</Radio>
                                    </RadioGroup>
                                </fieldset>
                                <div className="crab-home-switch-row">
                                    <span><strong>消息提醒</strong><small>仅发送与你有关的更新</small></span>
                                    <Switch
                                        checked={notifications}
                                        aria-label="消息提醒"
                                        onCheckedChange={setNotifications}
                                    >
                                        {notifications ? "开" : "关"}
                                    </Switch>
                                </div>
                            </div>
                        </Card>
                        <Alert type="success" title="设计令牌已同步" showIcon>
                            颜色、间距和圆角已更新到当前预览。
                        </Alert>
                    </div>
                    <div className="crab-home-component-column">
                        <Card variant="elevated" className="crab-home-account-card">
                            <div className="crab-home-account-mark" aria-hidden="true">C</div>
                            <h3>欢迎使用 Crab UI</h3>
                            <p>用一致的组件和设计令牌，更快构建企业应用。</p>
                            <Button appearance="primary" shouldFitContainer onClick={() => setMessage("欢迎回来，交互示例已准备就绪。")}>立即开始</Button>
                            <div className="crab-home-divider"><span>或者</span></div>
                            <Button shouldFitContainer onClick={() => setMessage("已切换到团队工作区示例。")}>进入团队工作区</Button>
                        </Card>
                        <Card variant="filled" title={<span id={`${id}-view`}>视图设置</span>}>
                            <div className="crab-home-control-stack">
                                <Segmented aria-labelledby={`${id}-view`} block options={["概览", "任务", "成员"]} value={view} onValueChange={setView} />
                                <div className="crab-home-tag-row" aria-label="当前状态">
                                    <Tag color="success">运行正常</Tag>
                                    <Tag color="primary">{String(view)}</Tag>
                                    <Tag>{channels.length} 个频道</Tag>
                                </div>
                                <div className="crab-home-button-row">
                                    <Button appearance="primary" onClick={() => setMessage("修改已保存到本地示例。")}>保存</Button>
                                    <Button appearance="danger" onClick={() => setMessage("已撤销本地示例中的修改。")}>撤销</Button>
                                </div>
                            </div>
                        </Card>
                    </div>
                </div>
                <output className="crab-home-demo-feedback" aria-live="polite">{message}</output>
            </ConfigProvider>
        </section>
    );
}

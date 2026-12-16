import Alert from "@crab-dev/rc-alert";
import { AvatarGroup } from "@crab-dev/rc-avatar";
import Button from "@crab-dev/rc-button";
import Card from "@crab-dev/rc-card";
import Checkbox, { CheckboxGroup } from "@crab-dev/rc-checkbox";
import ColorPicker from "@crab-dev/rc-color-picker";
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
import { useEffect, useId, useRef, useState } from "@crab-dev/aot-dom";

import { accent, createTour, initialPreview, type Preview, type TourMode } from "./home/showcaseTour.js";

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
    const [preview, setPreview] = useState<Preview>(initialPreview());
    const patch = (change: Partial<Preview>) => setPreview(current => ({ ...current, ...change }));
    const root = useRef<HTMLElement>(null);
    const tour = useRef<ReturnType<typeof createTour> | null>(null);
    const [mode, setMode] = useState<TourMode>("paused");
    useEffect(() => {
        if (!root.current || typeof IntersectionObserver === "undefined" || !window.matchMedia) return;
        const controller = createTour(root.current, () => preview, patch, setMode);
        tour.current = controller;
        return () => controller.destroy();
    }, []);

    const resetAppearance = () => {
        patch({ theme: undefined, size: "medium", brandName: "默认" });
    };

    return (
        <section id="component-preview" ref={root} className="crab-home-demo" data-tour={mode} aria-labelledby={`${id}-title`}>
            <header className="crab-home-section-heading crab-home-demo-heading">
                <h2 id={`${id}-title`}>组件预览</h2>
                <Button type="button" size="s" appearance="text" onClick={resetAppearance}
                    disabled={!preview.theme && preview.size === "medium" && preview.brandName === "默认"}>
                    重置外观
                </Button>
            </header>
            <div className="crab-tour-controls" role="group" aria-label="演示控制">
                <span role="status">{mode === "manual" ? "你正在控制" : mode === "paused" ? "已暂停" : "自动演示中"}</span>
                <Button type="button" size="xs" appearance="primary" onClick={() => tour.current?.control()}>
                    {mode === "manual" ? "释放控制" : "获取控制"}
                </Button>
                <Button type="button" size="xs" appearance="text" disabled={mode === "manual"}
                    aria-label={mode === "playing" ? "暂停演示" : "继续演示"} onClick={() => tour.current?.toggle()}>
                    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
                        <path d={mode === "playing" ? "M4 2h3v12H4zM9 2h3v12H9z" : "M4 2L14 8L4 14Z"} />
                    </svg>
                </Button>
                <Button type="button" size="xs" appearance="text" disabled={mode === "manual"}
                    aria-label="重新播放" onClick={() => tour.current?.replay()}>
                    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M2 3v4h4M2.3 7a5.8 5.8 0 1 1 .9 4.4" />
                    </svg>
                </Button>
            </div>
            <div className="crab-home-theme-controls" role="group" aria-label="预览外观">
                <div>
                    <span id={`${id}-theme`}>主题</span>
                    <Segmented block
                        aria-labelledby={`${id}-theme`}
                        size="small"
                        options={[{ label: "跟随全站", value: "inherit" }, { label: "亮色", value: "light" }, { label: "暗色", value: "dark" }]}
                        value={preview.theme ?? "inherit"}
                        onValueChange={(value) => patch({ theme: toTheme(value) })}
                    />
                </div>
                <div>
                    <span id={`${id}-size`}>尺寸</span>
                    <Segmented block
                        aria-labelledby={`${id}-size`}
                        size="small"
                        options={[{ label: "小", value: "small" }, { label: "中", value: "medium" }, { label: "大", value: "large" }]}
                        value={preview.size}
                        onValueChange={(value) => patch({ size: toSize(value) })}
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
                        value={preview.brandName}
                        onValueChange={(value) => patch({ brandName: toBrandName(value) })}
                    />
                </div>
            </div>
            <div className="crab-tour-boundary" inert={mode !== "manual" && !!preview.panel}>
            <ConfigProvider
                className="crab-home-demo-surface"
                colorMode={preview.theme}
                size={preview.size}
                brandColor={brandColors[preview.brandName]}
            >
                <div className="crab-home-component-wall">
                    <div className="crab-home-component-column">
                        <Card variant="elevated" title="创建工作区" extra={<Tag color="primary" bordered={false}>表单</Tag>}>
                            <div className="crab-home-control-stack">
                                <div className="crab-home-field">
                                    <LineEdit
                                        label="工作区名称"
                                        supportingText="最多 24 字，可随时修改。"
                                        value={preview.name}
                                        allowClear
                                        maxLength={24}
                                        onClear={() => patch({ name: "" })}
                                        onValueChange={(value) => patch({ name: value })}
                                    />
                                </div>
                                <div className="crab-home-field">
                                    <span id={`${id}-projects`}>应用类型</span>
                                    <Select
                                        open={preview.panel === "projects"}
                                        onOpenChange={next => { if (mode === "manual") patch({ panel: next ? "projects" : null }); }}
                                        aria-labelledby={`${id}-projects`}
                                        multiple
                                        allowClear
                                        maxTagCount={2}
                                        options={selectOptions}
                                        value={preview.projects}
                                        onValueChange={value => patch({ projects: value })}
                                    />
                                </div>
                                <div className="crab-home-inline-fields">
                                    <div className="crab-home-field">
                                        <span id={`${id}-date`}>计划日期</span>
                                        <DatePicker
                                            open={preview.panel === "date"}
                                            onOpenChange={next => { if (mode === "manual") patch({ panel: next ? "date" : null }); }}
                                            aria-labelledby={`${id}-date`}
                                            value={preview.date}
                                            onValueChange={value => patch({ date: value })}
                                            renderDisplayString={(value) => value?.toPlainDate().toString() ?? ""}
                                        />
                                    </div>
                                    <div className="crab-home-field crab-home-color-field">
                                        <span id={`${id}-color`}>强调色</span>
                                        <ColorPicker
                                            open={preview.panel === "color"}
                                            onOpenChange={next => { if (mode === "manual") patch({ panel: next ? "color" : null }); }}
                                            presets={mode !== "manual" ? [accent] : undefined}
                                            aria-labelledby={`${id}-color`}
                                            value={preview.color}
                                            format="hex"
                                            showAlpha={false}
                                            onValueChange={(value) => value && patch({ color: value })}
                                        />
                                    </div>
                                </div>
                                <Button
                                    appearance="primary"
                                    shouldFitContainer
                                    disabled={!preview.name.trim() || preview.projects.length === 0}
                                    onClick={() => patch({ message: `“${preview.name.trim()}”工作区已在本地示例中创建。` })}
                                >
                                    创建工作区
                                </Button>
                            </div>
                        </Card>
                        <Card variant="filled" title="发布进度" extra={<strong>{preview.progress}%</strong>}>
                            <div className="crab-home-control-stack">
                                <Slider
                                    value={preview.progress}
                                    min={0}
                                    max={100}
                                    step={1}
                                    aria-label="发布进度"
                                    onValueChange={value => patch({ progress: value })}
                                />
                                <div className="crab-home-status-row">
                                    <span><span className="crab-home-status-dot" aria-hidden="true" />自动检查</span>
                                    <Tag color={preview.progress === 100 ? "success" : "warning"}>{preview.progress === 100 ? "已完成" : "进行中"}</Tag>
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
                                    <CheckboxGroup value={preview.channels} onValueChange={value => patch({ channels: value })}>
                                        <Checkbox value="product">产品</Checkbox>
                                        <Checkbox value="design">设计</Checkbox>
                                        <Checkbox value="engineering">研发</Checkbox>
                                    </CheckboxGroup>
                                </fieldset>
                                <fieldset className="crab-home-fieldset">
                                    <legend>摘要频率</legend>
                                    <RadioGroup value={preview.frequency} onValueChange={value => patch({ frequency: value })} aria-label="摘要频率">
                                        <Radio value="daily">每天</Radio>
                                        <Radio value="weekly">每周</Radio>
                                    </RadioGroup>
                                </fieldset>
                                <div className="crab-home-switch-row">
                                    <span><strong>消息提醒</strong><small>仅发送与你有关的更新</small></span>
                                    <Switch
                                        checked={preview.notifications}
                                        aria-label="消息提醒"
                                        onCheckedChange={value => patch({ notifications: value })}
                                    >
                                        {preview.notifications ? "开" : "关"}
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
                            <Button appearance="primary" shouldFitContainer onClick={() => patch({ message: "欢迎回来，交互示例已准备就绪。" })}>立即开始</Button>
                            <div className="crab-home-divider"><span>或者</span></div>
                            <Button shouldFitContainer onClick={() => patch({ message: "已切换到团队工作区示例。" })}>进入团队工作区</Button>
                        </Card>
                        <Card variant="filled" title={<span id={`${id}-view`}>视图设置</span>}>
                            <div className="crab-home-control-stack">
                                <Segmented aria-labelledby={`${id}-view`} block options={["概览", "任务", "成员"]} value={preview.view} onValueChange={value => patch({ view: value })} />
                                <div className="crab-home-tag-row" aria-label="当前状态">
                                    <Tag color="success">运行正常</Tag>
                                    <Tag color="primary">{String(preview.view)}</Tag>
                                    <Tag>{preview.channels.length} 个频道</Tag>
                                </div>
                                <div className="crab-home-button-row">
                                    <Button appearance="primary" onClick={() => patch({ message: "修改已保存到本地示例。" })}>保存</Button>
                                    <Button appearance="danger" onClick={() => patch({ message: "已撤销本地示例中的修改。" })}>撤销</Button>
                                </div>
                            </div>
                        </Card>
                    </div>
                </div>
                <output className="crab-home-demo-feedback" aria-live={mode === "manual" ? "polite" : "off"}>{preview.message}</output>
            </ConfigProvider>
            </div>
            <div className="crab-tour-overlay" aria-hidden="true">
                <div className="crab-tour-pointer">
                    <svg viewBox="0 0 28 32" width="28" height="32">
                        <path d="M3 4Q2.6 1.5 5 3L24 16Q26 17.6 23 18.2L15.6 19.7Q14.4 20 13.8 21L10 28Q8.6 30.5 8 27.8Z" fill="currentColor" stroke="white" strokeWidth="1.9" strokeLinejoin="round" />
                    </svg>
                </div>
            </div>
        </section>
    );
}

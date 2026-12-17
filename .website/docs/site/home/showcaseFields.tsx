import { cx } from "@crab-dev/css";
import * as showcaseStyles from "./showcase.styles.js";
import * as showcaseFieldsStyles from "./showcaseFields.styles.js";
import Alert from "@crab-dev/rc-alert";
import { AvatarGroup } from "@crab-dev/rc-avatar";
import Button from "@crab-dev/rc-button";
import Card from "@crab-dev/rc-card";
import Checkbox, { CheckboxGroup } from "@crab-dev/rc-checkbox";
import ColorPicker from "@crab-dev/rc-color-picker";
import ConfigProvider from "@crab-dev/rc-config-provider";
import { DatePicker } from "@crab-dev/rc-date-picker";
import LineEdit from "@crab-dev/rc-line-edit";
import Radio, { RadioGroup } from "@crab-dev/rc-radio";
import Segmented from "@crab-dev/rc-segmented";
import Select from "@crab-dev/rc-select";
import Slider from "@crab-dev/rc-slider";
import Switch from "@crab-dev/rc-switch";
import Tag from "@crab-dev/rc-tag";
import { accent, type Preview, type TourMode } from "./showcaseTour.js";

const selectOptions = [
    { label: "设计系统", value: "design" },
    { label: "数据应用", value: "data" },
    { label: "业务后台", value: "admin" },
];

export default function ShowcaseFields({ id, mode, preview, patch, brandColor }: {
    id: string;
    mode: TourMode;
    preview: Preview;
    patch: (change: Partial<Preview>) => void;
    brandColor: string | null;
}) {
    return (
        <div className={showcaseStyles.tourBoundary} inert={mode !== "manual" && !!preview.panel}>
            <ConfigProvider
                className={cx(showcaseFieldsStyles.demoSurface, "crab-home-demo-surface")}
                colorMode={preview.theme}
                size={preview.size}
                brandColor={brandColor}
            >
                <div className={cx(showcaseFieldsStyles.componentWall, "crab-home-component-wall")}>
                    <div className={showcaseFieldsStyles.componentColumn}>
                        <Card variant="elevated" title="创建工作区" extra={<Tag color="primary" bordered={false}>表单</Tag>}>
                            <div className={showcaseFieldsStyles.controlStack}>
                                <div className={cx(showcaseFieldsStyles.field, "crab-home-field")}>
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
                                <div className={cx(showcaseFieldsStyles.field, "crab-home-field")}>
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
                                <div className={cx(showcaseFieldsStyles.inlineFields, "crab-home-inline-fields")}>
                                    <div className={cx(showcaseFieldsStyles.field, "crab-home-field")}>
                                        <span id={`${id}-date`}>计划日期</span>
                                        {typeof globalThis.Temporal !== "undefined" ? <DatePicker
                                            open={preview.panel === "date"}
                                            onOpenChange={next => { if (mode === "manual") patch({ panel: next ? "date" : null }); }}
                                            aria-labelledby={`${id}-date`}
                                            value={preview.date}
                                            onValueChange={value => patch({ date: value })}
                                            renderDisplayString={(value) => value?.toPlainDate().toString() ?? ""}
                                        /> : <span>当前浏览器不支持 Temporal，日期选择不可用。</span>}
                                    </div>
                                    <div className={cx(showcaseFieldsStyles.field, showcaseFieldsStyles.colorField, "crab-home-field crab-home-color-field")}>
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
                            <div className={showcaseFieldsStyles.controlStack}>
                                <Slider
                                    value={preview.progress}
                                    min={0}
                                    max={100}
                                    step={1}
                                    aria-label="发布进度"
                                    onValueChange={value => patch({ progress: value })}
                                />
                                <div className={showcaseFieldsStyles.statusRow}>
                                    <span><span className={showcaseFieldsStyles.statusDot} aria-hidden="true" />自动检查</span>
                                    <Tag color={preview.progress === 100 ? "success" : "warning"}>{preview.progress === 100 ? "已完成" : "进行中"}</Tag>
                                </div>
                            </div>
                        </Card>
                    </div>
                    <div className={showcaseFieldsStyles.componentColumn}>
                        <Card variant="elevated" title="团队协作">
                            <div className={showcaseFieldsStyles.controlStack}>
                                <div className={showcaseFieldsStyles.teamRow}>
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
                                <fieldset className={showcaseFieldsStyles.fieldset}>
                                    <legend>参与频道</legend>
                                    <CheckboxGroup value={preview.channels} onValueChange={value => patch({ channels: value })}>
                                        <Checkbox value="product">产品</Checkbox>
                                        <Checkbox value="design">设计</Checkbox>
                                        <Checkbox value="engineering">研发</Checkbox>
                                    </CheckboxGroup>
                                </fieldset>
                                <fieldset className={showcaseFieldsStyles.fieldset}>
                                    <legend>摘要频率</legend>
                                    <RadioGroup value={preview.frequency} onValueChange={value => patch({ frequency: value })} aria-label="摘要频率">
                                        <Radio value="daily">每天</Radio>
                                        <Radio value="weekly">每周</Radio>
                                    </RadioGroup>
                                </fieldset>
                                <div className={showcaseFieldsStyles.switchRow}>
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
                    <div className={showcaseFieldsStyles.componentColumn}>
                        <Card variant="elevated" className={showcaseFieldsStyles.accountCard}>
                            <div className={showcaseFieldsStyles.accountMark} aria-hidden="true">C</div>
                            <h3>欢迎使用 Crab UI</h3>
                            <p>用一致的组件和设计令牌，更快构建企业应用。</p>
                            <Button appearance="primary" shouldFitContainer onClick={() => patch({ message: "欢迎回来，交互示例已准备就绪。" })}>立即开始</Button>
                            <div className={showcaseFieldsStyles.divider}><span>或者</span></div>
                            <Button shouldFitContainer onClick={() => patch({ message: "已切换到团队工作区示例。" })}>进入团队工作区</Button>
                        </Card>
                        <Card variant="filled" title={<span id={`${id}-view`}>视图设置</span>}>
                            <div className={showcaseFieldsStyles.controlStack}>
                                <Segmented aria-labelledby={`${id}-view`} block options={["概览", "任务", "成员"]} value={preview.view} onValueChange={value => patch({ view: value })} />
                                <div className={showcaseFieldsStyles.tagRow} aria-label="当前状态">
                                    <Tag color="success">运行正常</Tag>
                                    <Tag color="primary">{String(preview.view)}</Tag>
                                    <Tag>{preview.channels.length} 个频道</Tag>
                                </div>
                                <div className={showcaseFieldsStyles.buttonRow}>
                                    <Button appearance="primary" onClick={() => patch({ message: "修改已保存到本地示例。" })}>保存</Button>
                                    <Button appearance="danger" onClick={() => patch({ message: "已撤销本地示例中的修改。" })}>撤销</Button>
                                </div>
                            </div>
                        </Card>
                    </div>
                </div>
                <output className={cx(showcaseFieldsStyles.demoFeedback, "crab-home-demo-feedback")} aria-live={mode === "manual" ? "polite" : "off"}>{preview.message}</output>
            </ConfigProvider>
        </div>
    );
}

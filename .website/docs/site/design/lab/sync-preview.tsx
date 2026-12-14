import ConfigProvider from "@crab-dev/rc-config-provider";
import Button from "@crab-dev/rc-button";
import LineEdit from "@crab-dev/rc-line-edit";
import Select from "@crab-dev/rc-select";
import Switch from "@crab-dev/rc-switch";
import Checkbox from "@crab-dev/rc-checkbox";
import Icon from "./icons.js";
import { options } from "./common.js";
import { profileErrors } from "./model.js";
import { scenes } from "./scenery.js";
import { colorDesign, longProject, mixStyle, type Recipe, type Sample, type Size, type Density } from "./study.js";

export const projects = options(["山野影像", "设计资料", "灵感收集", longProject]);
type Props = {
    mono: boolean; dark: boolean; recipe: Recipe; size: Size; density: Density;
    sample: Sample; edit: (patch: Partial<Sample>) => void;
};

export default function SyncPreview({ mono, dark, recipe, size, density, sample, edit }: Props) {
    const design = colorDesign(recipe);
    const id = mono ? "mono" : "color";
    const title = mono ? "去色预览" : "原色预览";
    const error = profileErrors("User", sample.email).email;
    function save() {
        if (sample.loading || sample.saved) return;
        if (error || !sample.project) {
            edit({ attempted: true });
            document.getElementById(id + (sample.project ? "-email" : "-project"))?.focus();
            return;
        }
        edit({ email: sample.email.trim(), loading: true, attempted: false });
    }
    return <ConfigProvider className="lab sync-preview" size={size} density={density} data-form={recipe.shape}
        data-surface={recipe.material} data-easing={recipe.motion} data-space={density} data-size={size}
        data-design={design.id} data-custom="no" data-sample={id} colorMode={dark ? "dark" : "light"}
        brandColor={design.color} style={{ "--lab-hue": design.color, ...mixStyle(recipe) }}>
        <div className="sync-head">
            <img src={scenes[0]} alt="" />
            <span><Icon name={mono ? "mono" : "eye"} size={15} />{title}</span>
            <h2>项目同步</h2>
        </div>
        <div className="sync-fields" role="group" aria-label={title}>
            <div className="sync-field">
                <label htmlFor={id + "-project"}>项目空间</label>
                <Select id={id + "-project"} aria-label="项目空间" options={projects} value={sample.project}
                    errorText={sample.attempted && !sample.project ? "请选择项目空间" : undefined}
                    placeholder="选择项目空间" onValueChange={project => edit({ project })} />
            </div>
            <div className="sync-field">
                <label htmlFor={id + "-email"}>接收邮箱</label>
                <LineEdit id={id + "-email"} aria-label="接收邮箱" prefix={<Icon name="mail" />} value={sample.email}
                    supportingText={sample.remind ? "同步完成后，通知将发送到此邮箱" : "已关闭邮件通知"}
                    errorText={sample.attempted ? error : undefined} onKeyDown={event => {
                        if (event.key === "Enter" && !event.isComposing) { event.preventDefault(); save(); }
                    }}
                    allowClear placeholder="接收邮箱" onValueChange={email => edit({ email })} />
            </div>
            <div className="sync-options">
                <Switch className="sync-toggle" aria-label="自动同步" checked={sample.sync} onCheckedChange={sync => edit({ sync })}>
                    <strong>自动同步</strong>
                    <span>{sample.sync ? "文件更新时自动同步" : "仅在手动操作时同步"}</span>
                </Switch>
                <Checkbox checked={sample.remind} onCheckedChange={remind => edit({ remind })}>完成后通知我</Checkbox>
            </div>
            <div className="sync-actions">
                <span role="status">{sample.saved ? "已保存在本页" : sample.attempted && error ? "请检查邮箱" : "仅在本页生效"}</span>
                <Button appearance="primary" disabled={sample.saved} loading={!!sample.loading} icon={<Icon name={sample.saved ? "check" : "save"} />}
                    onClick={save}>{sample.loading ? "保存中" : sample.saved ? "已保存" : "保存更改"}</Button>
            </div>
        </div>
    </ConfigProvider>;
}

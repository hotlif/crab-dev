import { useState } from "@crab-dev/aot-dom";
import Button from "@crab-dev/rc-button";
import LineEdit from "@crab-dev/rc-line-edit";
import Select from "@crab-dev/rc-select";
import Checkbox from "@crab-dev/rc-checkbox";
import Radio from "@crab-dev/rc-radio";
import Switch from "@crab-dev/rc-switch";
import Tag from "@crab-dev/rc-tag";
import Card from "@crab-dev/rc-card";
import Dialog from "@crab-dev/rc-dialog";
import Icon from "./icons.js";
import { Dropdown, Example, downloadImage, download, options, type Notice } from "./common.js";
import { scenes, locations } from "./scenery.js";
import { profileErrors } from "./model.js";

function Buttons({ create, scene, applied, notify }: { create: (cover: number) => void; scene: number; applied: number; notify: Notice }) {
    const [saving, setSaving] = useState(false);
    const [preview, setPreview] = useState(false);
    const [stars, setStars] = useState<number[]>([]);
    const [small, setSmall] = useState(false);
    const star = stars.includes(scene);
    async function save() {
        setSaving(true);
        try {
            await downloadImage(scenes[scene]!, locations[scene]!);
            notify("已生成 PNG 图片");
        } catch {
            notify("图片导出失败，请重试");
        } finally {
            setSaving(false);
        }
    }
    return <Example title="按钮" name="Button"
        tool={<div className="lab-segment mini" role="group" aria-label="按钮尺寸">
            <Button data-lab-tool="true" appearance="text" aria-pressed={small} onClick={() => setSmall(true)}>小</Button>
            <Button data-lab-tool="true" appearance="text" aria-pressed={!small} onClick={() => setSmall(false)}>默认</Button>
        </div>}>
        <div className="lab-row">
            <Button appearance="primary" size={small ? "xs" : undefined} icon={<Icon name="plus" />} onClick={() => create(applied)}>新建</Button>
            <Button appearance="tonal" size={small ? "xs" : undefined} loading={saving} onClick={save}>下载</Button>
            <Button appearance="outlined" size={small ? "xs" : undefined} aria-pressed={star}
                icon={<Icon name="star" solid={star} size={15} />} onClick={() => setStars(star ? stars.filter(id => id !== scene) : [...stars, scene])}>{star ? "已收藏" : "收藏"}</Button>
        </div>
        <div className="lab-row">
            <Button appearance="text" size={small ? "xs" : undefined} onClick={() => setPreview(true)}>预览</Button>
            <Button appearance="outlined" size={small ? "xs" : undefined} danger disabled={!stars.length} onClick={() => {
                const previous = stars;
                setStars([]);
                notify("已清空 " + previous.length + " 项收藏", () =>
                    setStars(latest => [...new Set([...previous, ...latest])]));
            }}>清空收藏</Button>
            <Button size={small ? "xs" : undefined} disabled>不可用</Button>
        </div>
        <Dialog title={locations[scene]} open={preview} onOpenChange={setPreview} footer={null}>
            <img className="full-preview" src={scenes[scene]} alt={locations[scene]} />
        </Dialog>
    </Example>;
}

function Inputs() {
    const [email, setEmail] = useState("hello@crab.design");
    const [check, setCheck] = useState(false);
    return <Example title="输入框" name="Input">
        <LineEdit aria-label="邮箱地址" type="email" value={email} allowClear prefix={<Icon name="mail" />}
            placeholder="邮箱地址" onValueChange={setEmail} onBlur={() => setCheck(true)}
            errorText={check ? profileErrors("User", email).email : undefined} />
        <LineEdit aria-label="示例密码" type="password" defaultValue="crab.design"
            prefix={<Icon name="lock" />} autoComplete="off" />
    </Example>;
}

function Members() {
    const [picked, setPicked] = useState(["设计", "开发"]);
    return <Example title="复选框" name="Checkbox">
        <Checkbox checked={picked.length === 3} indeterminate={picked.length > 0 && picked.length < 3}
            onCheckedChange={checked => setPicked(checked ? ["设计", "开发", "运营"] : [])}>全部成员</Checkbox>
        <div className="lab-row choices">{["设计", "开发", "运营"].map(label =>
            <Checkbox key={label} checked={picked.includes(label)}
                onCheckedChange={checked => setPicked(prev => checked ? [...prev, label] : prev.filter(item => item !== label))}>{label}</Checkbox>)}</div>
    </Example>;
}

function Access() {
    const [access, setAccess] = useState("仅自己");
    return <Example title="单选框" name="Radio" className="detail">
        <span className="micro">谁可以查看此项目？</span>
        <div className="lab-row choices">{["仅自己", "团队", "公开"].map(label =>
            <Radio key={label} name="access" value={label} checked={access === label}
                onChange={() => setAccess(label)}>{label}</Radio>)}</div>
    </Example>;
}

function Tags() {
    const tags = ["设计", "插画", "风景", "品牌"];
    const [active, setActive] = useState(tags.slice(0, 2));
    const next = tags.find(tag => !active.includes(tag));
    return <Example title="标签" name="Tag" className="detail">
        <div className="lab-row"><Tag color="success">已发布</Tag><Tag color="warning">审核中</Tag><Tag>草稿</Tag></div>
        <div className="lab-row">{active.map(tag => <Tag color="primary" closable key={tag} closeAriaLabel={"移除" + tag}
            onClose={() => setActive(prev => prev.filter(item => item !== tag))}>{tag}</Tag>)}
            {next && <Button data-lab-tool="true" appearance="text" className="add-tag" aria-label="添加标签" onClick={() => setActive([...active, next])}><Icon name="plus" size={14} /></Button>}
        </div>
    </Example>;
}

export default function Gallery({ create, edit, notify }: { create: (cover: number) => void; edit: (scene: number) => void; notify: Notice }) {
    const [scene, setScene] = useState(0);
    const [applied, setApplied] = useState(0);
    const changed = scene !== applied;
    const [favorites, setFavorites] = useState<number[]>([]);
    const liked = favorites.includes(scene);
    function toggleLike() {
        setFavorites(prev => prev.includes(scene) ? prev.filter(id => id !== scene) : [...prev, scene]);
    }
    const [open, setOpen] = useState(false);
    const [project, setProject] = useState("灵感收集");
    const [draft, setDraft] = useState(project);
    return <div className="lab-grid">
        <section className="lab-box work-cover" aria-label="山野系列封面">
            <Example title="卡片" name="Card" className="post" tool={<span className="folio">
                <strong>{String(scene + 1).padStart(2, "0")}</strong> / {String(locations.length).padStart(2, "0")}
            </span>}>
                <Card className="photo" variant="outlined" cover={<div className="post-cover">
                    <img src={scenes[scene]} alt={locations[scene]} />
                    <Button data-lab-tool="true" appearance="text" className="lab-icon favorite" aria-label="喜欢这张作品" aria-pressed={liked}
                        onClick={toggleLike}><Icon name="heart" solid={liked} size={18} /></Button>
                </div>}>
                    <div className="post-text"><div><p>山野系列</p><h3 aria-live="polite">{locations[scene]}</h3></div>
                        <Button appearance="outlined" onClick={() => edit(scene)} iconAfter={<Icon name="arrow" size={15} />}>编辑</Button>
                    </div>
                </Card>
            </Example>
            <Example title="作品封面" name="Select" className="selector"
                tool={<span className="cover-state" role="status">{changed ? "预览中" : "已应用"}</span>}>
                <Select id="lab-scene" aria-label="作品封面" value={locations[scene]!} options={options(locations)}
                    onValueChange={(value: string | null) => { if (value) setScene(locations.indexOf(value)); }} />
                <div className="cover-options" role="radiogroup" aria-label="试选作品封面">
                    {locations.map((location, index) => <Radio key={location} name="cover-option" aria-label={location}
                        checked={scene === index} value={location} onChange={() => setScene(index)}>
                        <span className="cover-option"><img alt="" src={scenes[index]} />{location}
                            {changed && applied === index && <small className="cover-current">当前</small>}
                        </span>
                    </Radio>)}
                </div>
                <div className="cover-actions">
                    <Button appearance="text" disabled={!changed} onClick={() => setScene(applied)}>还原</Button>
                    <Button appearance="primary" disabled={!changed} onClick={() => setApplied(scene)}>应用封面</Button>
                </div>
            </Example>
        </section>
        <Buttons create={create} scene={scene} applied={applied} notify={notify} />
        <Inputs />
        <Example title="开关" name="Switch">
            <Switch className="switch-line" aria-label="消息通知" defaultChecked><Icon name="bell" />消息通知</Switch>
            <Switch className="switch-line" aria-label="自动同步"><Icon name="bolt" />自动同步</Switch>
        </Example>
        <Members />
        <Access />
        <Tags />
        <Example title="对话框" name="Dialog" className="detail action">
            <div className="lab-between"><span>{project}</span>
                <Button appearance="outlined" icon={<Icon name="edit" size={16} />}
                    onClick={() => { setDraft(project); setOpen(true); }}>修改名称</Button></div>
            <Dialog open={open} onOpenChange={setOpen} title="修改项目名称" i18n={{ confirmText: "保存", cancelText: "取消" }}
                onConfirm={() => { if (!draft.trim()) return false; setProject(draft.trim()); notify("项目名称已更新"); return true; }}>
                <div className="lab-form"><label htmlFor="project-name">项目名称</label>
                    <LineEdit id="project-name" autoFocus value={draft} onValueChange={setDraft} maxLength={30}
                        errorText={draft.trim() ? undefined : "请填写项目名称"} /></div>
            </Dialog>
        </Example>
        <Example title="下拉菜单" name="Dropdown" className="detail action">
            <div className="lab-between"><span>{locations[scene]}.svg</span>
                <Dropdown label="更多操作" items={[
                    { title: "在工作台编辑", icon: "edit", action: () => edit(scene) },
                    { title: "下载原图", icon: "download", action: () => download(scenes[scene]!, locations[scene] + ".svg") },
                    { title: liked ? "取消喜欢" : "喜欢作品", icon: "heart", action: () => { notify(liked ? "已取消喜欢" : "已加入喜欢"); toggleLike(); } },
                ]} /></div>
        </Example>
    </div>;
}

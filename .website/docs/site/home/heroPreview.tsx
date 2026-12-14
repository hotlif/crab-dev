import { useState } from "@crab-dev/aot-dom";
import Button from "@crab-dev/rc-button";
import Card from "@crab-dev/rc-card";
import LineEdit from "@crab-dev/rc-line-edit";
import Switch from "@crab-dev/rc-switch";
import Segmented from "@crab-dev/rc-segmented";

const initialName = "设计协作空间";

export default function HeroPreview() {
    const [name, setName] = useState(initialName);
    const [collaboration, setCollaboration] = useState(true);
    const [view, setView] = useState<string | number>("概览");
    const [created, setCreated] = useState<{ name: string; collaboration: boolean } | undefined>(undefined);
    function reset() {
        setName(initialName);
        setCollaboration(true);
        setView("概览");
        setCreated(undefined);
    }
    return (
        <div className="crab-home-hero-preview" role="region" aria-label="交互组件预览">
            <svg className="crab-home-ornaments" viewBox="0 0 600 480" aria-hidden="true" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor">
                <g opacity=".22">
                    {Array.from({ length: 25 }, (_, index) => <path key={index}
                        d={`M-40 ${80 + index * 14} C110 ${-60 + index * 21} 128 ${500 - index * 10} 320 ${350 - index * 9} S520 ${120 + index * 18} 660 ${index * 15 - 35}`} />)}
                </g>
                <path opacity=".6" d="M33 38h10m-5-5v10m519-5h10m-5-5v10M33 442h10m-5-5v10m519-5h10m-5-5v10" />
            </svg>
            <div className="crab-home-specimen">
                <Card className="crab-home-sample-card" variant="outlined" title="项目设置"
                    extra={<Button appearance="text" size="xs" onClick={reset}>重置示例</Button>}>
                    <div className="crab-home-preview-form">
                        <LineEdit label="项目名称" aria-label="示例项目名称" value={name} maxLength={40} onValueChange={setName} />
                        <Switch className="crab-home-preview-option" aria-label="允许团队协作" checked={collaboration}
                            onCheckedChange={setCollaboration}>
                            <strong>团队协作</strong><span>允许成员一起编辑项目</span>
                        </Switch>
                        <Button appearance="primary" disabled={!name.trim()} onClick={() => setCreated({ name: name.trim(), collaboration })}>
                            创建项目
                        </Button>
                        <p className="crab-home-preview-status" role="status">{created && (created.name !== name.trim() || created.collaboration !== collaboration)
                            ? "当前内容尚未创建，上次结果可在活动中查看。"
                            : created
                            ? `已创建「${created.name}」，${created.collaboration ? "团队协作已开启" : "仅自己可见"}。`
                            : "仅在本页演示，不会保存到服务器。"}</p>
                    </div>
                </Card>
                <div className="crab-home-preview-note">
                    <Segmented size="small" aria-label="示例视图" options={["概览", "活动"]} value={view} onValueChange={setView} />
                    <span>{view === "概览" ? name.trim() || "未命名项目" : created ? `已创建 · ${created.name}` : "还没有创建项目"}</span>
                </div>
            </div>
        </div>
    );
}

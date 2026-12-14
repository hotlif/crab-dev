import { useState, useLayoutEffect } from "@crab-dev/aot-dom";
import Button from "@crab-dev/rc-button";
import LineEdit from "@crab-dev/rc-line-edit";
import Select from "@crab-dev/rc-select";
import Checkbox from "@crab-dev/rc-checkbox";
import Switch from "@crab-dev/rc-switch";
import Tag from "@crab-dev/rc-tag";
import { Dropdown, ExperimentTools, options, type Notice } from "./common.js";
import Icon from "./icons.js";
import { scenes, locations } from "./scenery.js";
import { selectVisible, visibleAssets, type Asset } from "./model.js";

const states = ["已发布", "审核中", "草稿", "已归档"];
export const initialAssets: Asset[] = [...locations, "松林纪行", "暮光之城", "月色漫步", "冬日来信"].map((name, i) => ({
    id: 100 - i, name, scene: i % 4, owner: ["林夕", "陈浩", "苏晴", "Kai"][i % 4]!,
    state: states[i % 3]!, date: ["12 月 12 日", "12 月 11 日", "12 月 10 日", "12 月 9 日",
        "12 月 7 日", "12 月 6 日", "12 月 4 日", "12 月 2 日"][i]!,
}));

const pageSize = 20;
function moreAssets() {
    return Array.from({ length: 1000 - initialAssets.length }, (_, i) => {
        const base = initialAssets[i % initialAssets.length]!;
        const day = new Date(Date.UTC(2026, 11, 1 - Math.floor(i / 12)));
        return { ...base, id: -i - 1, name: base.name + " · " + String(i + 1).padStart(3, "0"),
            date: day.getUTCMonth() + 1 + " 月 " + day.getUTCDate() + " 日" };
    });
}

type Props = {
    list: Asset[];
    revision: number;
    update: (value: Asset[] | ((prev: Asset[]) => Asset[])) => void;
    create: () => void;
    edit: (work: Asset) => void;
    notify: Notice;
};

export default function Assets({ list, revision, update, create, edit, notify }: Props) {
    const [expanded, setExpanded] = useState(false);
    const [extra, setExtra] = useState<Asset[]>([]);
    const [page, setPage] = useState(0);
    const [query, setQuery] = useState("");
    const [filter, setFilter] = useState("全部状态");
    const [reverse, setReverse] = useState(false);
    const [selected, setSelected] = useState<number[]>([]);
    useLayoutEffect(() => {
        if (revision > 0) {
            setQuery("");
            setFilter("全部状态");
            setReverse(false);
            setPage(0);
        }
    });

    const [visible, setVisible] = useState(list);
    const [matches, setMatches] = useState(list.length);
    const pages = Math.max(1, Math.ceil(matches / pageSize));
    useLayoutEffect(() => {
        const filtered = visibleAssets(expanded ? [...list, ...extra] : list, query, filter);
        setMatches(filtered.length);
        const index = Math.min(page, Math.max(0, Math.ceil(filtered.length / pageSize) - 1));
        if (index !== page) setPage(index);
        if (reverse) filtered.reverse();
        setVisible(filtered.slice(index * pageSize, (index + 1) * pageSize));
    });
    const chosen = visible.filter(row => selected.includes(row.id));
    const targets = chosen.filter(row => row.state !== "已归档");
    function editLists(transform: (rows: Asset[]) => Asset[]) {
        update(transform);
        if (extra.length) setExtra(transform);
    }
    function setState(items: Asset[], state: string) {
        const prev = new Map(items.map(item => [item.id, item.state]));
        editLists(records => records.map(row => prev.has(row.id) ? { ...row, state } : row));
        setSelected(ids => ids.filter(id => !prev.has(id)));
        notify(items.length + " 份素材" + (state === "草稿" ? "已转为草稿" : state), () =>
            editLists(records => records.map(row => prev.has(row.id) ? { ...row, state: prev.get(row.id)! } : row)));
    }
    return <section className="lab-box assets" aria-label="作品列表">
        <div className="list-head">
            <div className="asset-search"><LineEdit aria-label="搜索素材" prefix={<Icon name="search" />}
                placeholder="搜索素材或作者" allowClear value={query} onValueChange={value => { setQuery(value); setPage(0); }} /></div>
            <div className="filter"><Select aria-label="发布状态" value={filter} options={options(["全部状态", ...states])}
                onValueChange={value => { setFilter(value ?? "全部状态"); setPage(0); }} /></div>
            <ExperimentTools active={expanded}>
                <Switch className="stress-switch" aria-label="千条素材" checked={expanded}
                    onCheckedChange={next => {
                        if (next && !extra.length) setExtra(moreAssets());
                        setExpanded(next);
                        setPage(0);
                        if (!next) setSelected(ids => ids.filter(id => id >= 0));
                    }}>千条素材</Switch>
            </ExperimentTools>
            <Button icon={<Icon name="plus" />} onClick={create} appearance="primary">新建素材</Button>
        </div>
        {selected.length > 0 && <div className="bulk">
            <span>本页已选 {chosen.length} 项{selected.length > chosen.length ? " · 另有 " + (selected.length - chosen.length) + " 项已隐藏" : ""}</span>
            <Button appearance="outlined" disabled={!targets.length} onClick={() => setState(targets, "已归档")}>归档所选</Button>
            <Button appearance="text" onClick={() => setSelected([])}>清空选择</Button>
        </div>}
        <div className="table-scroll"><table aria-label="素材"><thead><tr>
            <th><Checkbox aria-label="全选当前结果" checked={!!visible.length && chosen.length === visible.length}
                disabled={!visible.length} indeterminate={chosen.length > 0 && chosen.length < visible.length}
                onCheckedChange={checked => setSelected(selectVisible(selected, visible, checked))} /></th>
            <th>素材名称</th><th className="owner">作者</th><th>状态</th>
            <th className="date" aria-sort={reverse ? "ascending" : "descending"}>
                <Button data-lab-tool="true" appearance="text" className="text-action" onClick={() => { setReverse(!reverse); setPage(0); }}>创建时间<Icon name="sort" size={14} /></Button></th><th>操作</th>
        </tr></thead>
        <tbody>{visible.map(row => <tr key={row.id} data-picked={selected.includes(row.id) ? "yes" : "no"}>
            <td><Checkbox aria-label={"选择" + row.name} checked={selected.includes(row.id)}
                onCheckedChange={checked => setSelected(prev => selectVisible(prev, [row], checked))} /></td>
            <td><Button data-lab-tool="true" appearance="text" className="asset-title" onClick={() => edit(row)}>
                <img alt="" src={scenes[row.scene]} /><strong>{row.name}</strong></Button></td>
            <td className="owner">{row.owner}</td>
            <td><Tag color={row.state === "已发布" ? "success" : row.state === "审核中" ? "warning" : "default"}>{row.state}</Tag></td>
            <td className="date">{row.date}</td>
            <td><Dropdown compact label={row.name + "的操作"} items={[
                { title: "编辑画面", icon: "edit", action: () => edit(row) },
                row.state === "已归档"
                    ? { title: "恢复为草稿", icon: "reset", action: () => setState([row], "草稿") }
                    : { title: "归档", icon: "archive", action: () => setState([row], "已归档") },
                row.state === "已发布"
                    ? { title: "撤回发布", icon: "reset", action: () => setState([row], "草稿") }
                    : { title: "发布", icon: "check", action: () => setState([row], "已发布") },
            ]} /></td>
        </tr>)}</tbody></table></div>
        {!visible.length && <div className="empty"><Icon name="search" size={28} /><h3>没有匹配的素材</h3>
            <Button appearance="outlined" onClick={() => { setQuery(""); setFilter("全部状态"); }}>清除筛选</Button></div>}
        <div className="list-count">
            <span role="status">显示 {visible.length} 项，<span>共 {expanded ? list.length + extra.length : list.length} 项</span></span>
            {(expanded || pages > 1) && <div className="pagination">
                <Button appearance="outlined" disabled={!page} onClick={() => setPage(page - 1)}>上一页</Button>
                <span aria-live="polite">{page + 1} / {pages}</span>
                <Button appearance="outlined" disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>下一页</Button>
            </div>}
        </div>
    </section>;
}

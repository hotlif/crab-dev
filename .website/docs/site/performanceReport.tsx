import { useEffect, useState } from "@crab-dev/aot-dom";
import { cx } from "@crab-dev/css";
import * as baseStyles from "./styles/base.js";
import * as surfacesStyles from "./styles/surfaces.js";
import { date, environment, reports } from "../_generated/performance-details.js";
import { watchFragment } from "./documentNavigation.js";
import { useSiteHref } from "./siteContext.js";

function Commit({ revision }: { revision: string }) {
    return <a href={"https://github.com/hotlif/crab-dev/commit/" + revision}>{revision.slice(0, 8)}</a>;
}

function Results({ slug }: { slug: string }) {
    const href = useSiteHref();
    const report = reports[slug];
    if (!report) return <p>请从<a href={href("guides/performance-report")}>全部组件性能报告</a>选择一个组件。</p>;
    return <>
        <h2>{report.title} · {report.status}</h2>
        <p>{report.passed} / {report.total} 项达标 · {date.slice(0, 16).replace("T", " ")} UTC · {environment}</p>
        <p>提交 <Commit revision={report.revisions[report.revisions.length - 1]} />
            {report.base ? <> · 对比 <Commit revision={report.base} /></> : " · 暂无基线"}
            {" · "}<a href={href("guides/performance")}>测试规范</a>
            {" · "}<a href={href("guides/performance-report")}>全部组件</a>
            {" · "}<a href={href("performance/samples.json")}>原始样本 JSON</a>
        </p>
        {report.sections.map(section => <section key={section.name} className={cx(baseStyles.prose, surfacesStyles.prose)}>
            <h3>{section.name}</h3>
            <p>{section.href && <><a href={href(section.href)}>{section.link}</a>{" · "}</>}{section.method}</p>
            <div className="table-scroll" tabIndex={0} role="region" aria-label={section.name}>
                <table>
                    <thead><tr><th>指标</th><th>{section.name === "生命周期与内存" ? "末轮" : section.href ? "中位数" : "产物大小"}</th><th>预算</th><th>{section.name === "生命周期与内存" ? "第 4 轮" : "基线"}</th><th>变化</th><th>结果</th></tr></thead>
                    <tbody>{section.rows.map((row, rowIndex) => <tr key={row[0] + rowIndex}>{row.map((cell, index) => <td key={index}>{cell}</td>)}</tr>)}</tbody>
                </table>
            </div>
        </section>)}
        <h2>历史趋势</h2>
        <ul>{report.trend.map(line => <li key={line}>{line}</li>)}</ul>
        <p>{report.revisions.map((revision, index) => <span key={revision}>{index > 0 ? " → " : ""}<Commit revision={revision} /></span>)}</p>
    </>;
}

export default function Report({ name }: { name?: string }) {
    const [slug, setSlug] = useState(name ?? window.location.hash.slice(1));
    useEffect(() => name ? undefined : watchFragment(setSlug), []);
    return <Results key={slug} slug={slug} />;
}

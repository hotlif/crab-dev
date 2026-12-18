import { cx } from "@crab-dev/css";
import * as categoriesStyles from "./categories.styles.js";
import * as heroStyles from "./hero.styles.js";
import * as sectionsStyles from "./sections.styles.js";
import Button from "@crab-dev/rc-button";
import type { HomeSectionProps } from "./hero.js";

const categories = [
    { id: "home-inputs-actions", title: "输入与操作", path: "M5 5h16a2 2 0 0 1 2 2v7m-12 5H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM7 9v6m7-3 9 6-4 1-2 4Z", items: [["按钮", "button"], ["表单", "form"], ["选择器", "select"], ["文本输入", "line-edit"]] },
    { id: "home-content-display", title: "信息展示", path: "M7 4h14a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM9 9h10m-10 5h6M2 9v10a3 3 0 0 0 3 3h13", items: [["卡片", "card"], ["头像", "avatar"], ["标签", "tag"], ["空状态", "empty"]] },
    { id: "home-feedback-overlays", title: "反馈与浮层", path: "M6 4h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-8l-6 4v-4a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Zm3 7 3 3 5-5", items: [["对话框", "dialog"], ["抽屉", "drawer"], ["警告提示", "alert"], ["文字提示", "tooltip"]] },
    { id: "home-navigation", title: "导航", path: "M23 13a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM9 17l2.5-5.5L17 9l-2.5 5.5Z", items: [["标签页", "tabs"], ["菜单", "menu"], ["分页", "pagination"], ["路由", "router"]] },
    { id: "home-layout-performance", title: "布局与性能", path: "M5 4h16a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm5 0v18m0-11h13", items: [["分栏", "split-pane"], ["虚拟滚动", "virtual"], ["瀑布流", "masonry"], ["自动尺寸", "auto-sizer"]] },
    { id: "home-data-visualization", title: "数据与可视化", path: "M3 22h20M5 18v-7h3v7m4 0V4h3v14m4 0v-4h3v4", items: [["表格", "table"], ["树形结构", "tree"], ["柱状图", "bar-chart"], ["画布", "canvas"]] },
] as const;

export default function HomeCategories({ href }: HomeSectionProps) {
    return (
        <section className={cx(heroStyles.section, sectionsStyles.section, categoriesStyles.categoriesSection)} id="components" aria-labelledby="component-title">
            <header className={cx(heroStyles.sectionHeading, sectionsStyles.sectionHeading, "crab-home-section-heading")}>
                <h2 id="component-title">按用途查找组件</h2>
                <Button appearance="text" aria-label="查看全部组件" className={sectionsStyles.catalogAction} href={href("learn/components")}>查看全部组件 <span aria-hidden="true">→</span></Button>
            </header>
            <div className={categoriesStyles.categories}>
                {categories.map((category) => (
                    <article className={categoriesStyles.category} id={category.id} aria-labelledby={`${category.id}-title`} key={category.id}>
                        <div className={cx(categoriesStyles.categoryPanel, "crab-home-category-panel")}>
                            <h3 id={`${category.id}-title`}>
                                <svg width="24" height="24" viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <path d={category.path} />
                                </svg>
                                {category.title}
                            </h3>
                            <nav className={cx(categoriesStyles.componentLinks, "crab-home-component-links")} aria-label={`${category.title}组件`}>
                                {category.items.map(([label, slug]) => (
                                    <a key={slug} className="crab-home-category-link" href={href(`components/rc-${slug}`)}>{label}</a>
                                ))}
                            </nav>
                        </div>
                    </article>
                ))}
            </div>
        </section>
    );
}

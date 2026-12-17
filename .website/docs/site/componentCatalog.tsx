import { cx } from "@crab-dev/css";
import * as motionStyles from "./styles/motion.js";
import Button from "@crab-dev/rc-button";
import LineEdit from "@crab-dev/rc-line-edit";
import { useId, useRef, useState } from "@crab-dev/aot-dom";
import { SearchIcon } from "./ui/icons.js";
import CatalogPreview from "./catalog/preview.js";
import type { CatalogPreviewName } from "./catalog/preview.js";
import { useSiteHref } from "./siteContext.js";
import { useCatalogReveal } from "./siteMotion.js";
import * as catalogStyles from "./catalogStyles.js";

interface Category {
    title: string;
    count: number;
}

function Arrow() {
    return (
        <svg viewBox="0 0 20 20" aria-hidden="true" className={cx(catalogStyles.catalogArrow, motionStyles.catalogArrow, "crab-catalog-arrow")}>
            <path d="M4 10h12m-5-5 5 5-5 5" />
        </svg>
    );
}

export function CatalogIntro({ categories }: { categories: Category[] }) {
    const href = useSiteHref();
    const ref = useCatalogReveal();
    const input = useRef<HTMLInputElement>(null);
    const [query, setQuery] = useState("");
    const [matches, setMatches] = useState(categories);
    // Keep the generated MDX headings and their original fragment targets in place.
    function filter(value: string) {
        const words = value.toLowerCase().split(/\s+/).filter(Boolean);
        const sections = ref.current!.closest(".crab-docs-prose")!.querySelectorAll<HTMLElement>(".crab-catalog-section");
        const results = categories.map(({ title }, index) => {
            const section = sections[index]!;
            let count = 0;
            for (const card of section.querySelectorAll<HTMLElement>("[data-catalog-search]")) {
                card.hidden = !words.every(word => card.dataset.catalogSearch!.includes(word));
                if (!card.hidden) count++;
            }
            section.hidden = count === 0;
            const badge = section.querySelector(".crab-catalog-count");
            if (badge) badge.textContent = `${count} 个`;
            return { title, count };
        });
        setQuery(value);
        setMatches(results.filter(category => category.count > 0));
    }
    return (
        <div className={cx(catalogStyles.catalogIntro, motionStyles.catalogIntro)} ref={ref}>
            <div className={catalogStyles.catalogActions}>
                <LineEdit ref={input} className={catalogStyles.catalogFilter} aria-label="筛选组件"
                    placeholder="组件名、包名或用途，可组合搜索" prefix={<SearchIcon />}
                    value={query} onValueChange={filter} />
                <span role="status" className={catalogStyles.catalogResult}>
                    {query.trim() && (matches.length ? `找到 ${matches.reduce((sum, group) => sum + group.count, 0)} 个` : "没有匹配的组件")}
                </span>
                {query && <Button appearance="text" onClick={() => { filter(""); input.current?.focus(); }}>清除筛选</Button>}
                <Button appearance="text" href={href("guides/getting-started")}>
                    开始使用
                </Button>
            </div>
            <nav className={catalogStyles.catalogCategories} role="navigation" aria-label="组件分类索引">
                {matches.map((category) => (
                    <Button
                        key={category.title}
                        appearance="text"
                        href={href(`learn/components#${encodeURIComponent(category.title)}`)}
                    >
                        <span>{category.title}</span>
                        <span className={catalogStyles.catalogCategoryCount}>{category.count}</span>
                    </Button>
                ))}
            </nav>
        </div>
    );
}

interface CatalogEntry {
    href: string;
    name: string;
    label: string;
    description: string;
    preview: CatalogPreviewName;
    category?: string;
}

export function CatalogItem({ item }: { item: CatalogEntry }) {
    const { href: slug, name, label, description, preview, category } = item;
    const href = useSiteHref();
    const descriptionId = useId();
    return (
        <Button
            className={cx(catalogStyles.catalogItem, motionStyles.catalogItem, "crab-catalog-item")}
            data-catalog-search={`${name} ${label} @crab-dev/${preview} ${category ?? ""} ${description}`.toLowerCase()}
            appearance="text"
            href={href(slug)}
            aria-label={`${name} ${label}`.trim()}
            aria-describedby={descriptionId}
        >
            <span className={cx(catalogStyles.catalogArtwork, "crab-catalog-artwork")}>
                {category && <span className={catalogStyles.catalogPurpose}>{category}</span>}
                <CatalogPreview name={preview} />
            </span>
            <span className={cx(catalogStyles.catalogItemHeading, "crab-catalog-item-heading")}>
                <span className={catalogStyles.catalogItemTitle}><strong>{name}</strong><span className={catalogStyles.catalogItemLabel}>{label}</span></span>
                <Arrow />
            </span>
            <span className={catalogStyles.catalogItemDescription} id={descriptionId}>{description}</span>
        </Button>
    );
}

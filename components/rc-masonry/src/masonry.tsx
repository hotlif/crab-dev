import { css, cx } from '@crab-dev/css';
import { isMountable, useLayoutEffect, useRef, type Child } from '@crab-dev/aot-dom';
import token from './token.js';
import type { MasonryProps } from './types.js';

const containerStyle = css`
    position: relative;
    width: 100%;
    column-gap: ${token.root.gap};
`;

const itemStyle = css`
    position: absolute;
    inset-block-start: 0;
    inset-inline-start: 0;
    transform: translate(var(--masonry-inline-offset, 0px), var(--masonry-block-offset, 0px));
    &:dir(rtl) {
        transform: translate(calc(0px - var(--masonry-inline-offset, 0px)), var(--masonry-block-offset, 0px));
    }
    transition: ${token.root.transition};
    @media (prefers-reduced-motion: reduce) { transition: none; }
`;

// AOT 子项既可以是 JSX 挂载操作，也可以是由编译器生成的动态读取函数。
function collectItems(child: Child, items: Child[]) {
    if (child == null || typeof child === 'boolean') return;
    if (Array.isArray(child)) {
        for (const item of child) collectItems(item, items);
    } else if (typeof child === 'function' && !isMountable(child)) {
        collectItems(child(), items);
    } else {
        items.push(child);
    }
}

const Masonry = ({
    columns = 2,
    gutter,
    sequential = false,
    children,
    className,
    style,
    ...restProps
}: MasonryProps) => {
    const containerRef = useRef<HTMLDivElement>(null);
    let containerWidth = 0;
    let tokenGap = 0;
    let observed = new Set<Element>();
    let itemObserver: ResizeObserver;

    function computeLayout() {
        const container = containerRef.current;
        if (!container) return;
        // 直接读取提交后的 DOM 顺序，已重排的节点无需重新创建 ref 或观察器。
        const items = Array.from(container.children) as HTMLElement[];
        if (!containerWidth || !items.length) {
            container.style.height = '';
            for (const item of items) item.style.visibility = 'hidden';
            return;
        }
        const cols = Math.max(1, Math.floor(columns));
        const gap = gutter ?? tokenGap;
        const colWidth = (containerWidth - gap * (cols - 1)) / cols;
        const colHeights = new Array<number>(cols).fill(0);
        // 在一批写入前集中读取高度，避免各项交替读写触发同步布局。
        const heights = items.map(item => item.offsetHeight);
        items.forEach((item, index) => {
            let col = index % cols;
            if (!sequential) {
                col = 0;
                for (let next = 1; next < cols; next++) {
                    if (colHeights[next] < colHeights[col]) col = next;
                }
            }
            const top = colHeights[col];
            // 以行内起始边为原点；CSS 按实际 dir 镜像。
            item.style.setProperty('--masonry-inline-offset', `${col * (colWidth + gap)}px`);
            item.style.setProperty('--masonry-block-offset', `${top}px`);
            item.style.width = `${colWidth}px`;
            item.style.visibility = '';
            colHeights[col] = top + heights[index] + gap;
        });
        const height = Math.max(...colHeights) - gap;
        container.style.height = height > 0 ? `${height}px` : '';
    }

    useLayoutEffect(() => {
        const container = containerRef.current;
        if (!container) return;
        const observer = new ResizeObserver(entries => {
            for (const entry of entries) containerWidth = entry.contentRect.width;
            computeLayout();
        });
        observer.observe(container);
        itemObserver = new ResizeObserver(computeLayout);
        return () => {
            observer.disconnect();
            itemObserver.disconnect();
            observed.clear();
        };
    }, []);

    useLayoutEffect(() => {
        const container = containerRef.current;
        if (!container || gutter !== undefined) return;
        // 从 CSS var / rem 的实际计算值取得间距，跟随最近的密度边界。
        const readGap = () => {
            const value = Number.parseFloat(getComputedStyle(container).columnGap);
            const gap = Number.isFinite(value) ? value : 0;
            if (gap === tokenGap) return;
            tokenGap = gap;
            computeLayout();
        };
        readGap();
        const observer = new MutationObserver(readGap);
        for (let target: Element | null = container; target; target = target.parentElement) {
            observer.observe(target, {
                attributes: true,
                attributeFilter: ['class', 'style', 'data-theme', 'data-color-scheme', 'data-crab-design', 'data-crab-density'],
            });
        }
        return () => observer.disconnect();
    }, () => [gutter]);

    useLayoutEffect(() => {
        const container = containerRef.current;
        if (!container) return;
        const next = new Set(Array.from(container.children));
        for (const item of observed) if (!next.has(item)) itemObserver.unobserve(item);
        for (const item of next) if (!observed.has(item)) itemObserver.observe(item);
        observed = next;
        computeLayout();
    });

    const renderItems = () => {
        const items: Child[] = [];
        collectItems(children, items);
        return items.map((child, index) => (
            <div key={isMountable(child) && child.key != null ? child.key : index} className={itemStyle}>
                {child}
            </div>
        ));
    };

    return (
        <div ref={containerRef} className={cx(containerStyle, className)} style={style} {...restProps}>
            {renderItems}
        </div>
    );
};

export default Masonry;

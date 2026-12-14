import { cx } from '@crab-dev/css';
import { bind, mergeProps, useCell, useEffect, useId } from '@crab-dev/aot-dom';
import Button from '@crab-dev/rc-button';
import { useLocale } from '@crab-dev/rc-config-provider';
import type { Child, ComponentProps } from '@crab-dev/aot-dom';
import { Description, safeURL } from './description.js';
import { loadSource } from './source-loader.js';
import { CheckIcon, CodeIcon, CopyIcon, ExternalLinkIcon, EyeIcon } from './icons.js';
import { cardStyle, stageStyle, stageContentStyle, stageCompactStyle, stageSpaciousStyle, metaInfoStyle, stageWithActionsStyle, metaTitleStyle, metaDescStyle, metaActionsStyle, copyStatusStyle, sourceFrameStyle, sourceFrameExpandedStyle, sourceFrameDarkStyle, sourceClipStyle, sourceScrollStyle, sourceLoadingStyle, sourceLoadingDarkStyle } from "./preview.styles.js";
export type PreviewDensity = 'compact' | 'regular' | 'spacious';
export type PreviewCodeTheme = 'light' | 'dark';

export interface PreviewProps extends Omit<ComponentProps<'article'>, 'title'> {
    /** 预览顶部的标题，支持文本或自定义节点。 */
    title?: Child;
    /**
     * 描述内容（标题下方一行）。
     * - 传入 string 时按 Markdown 内联语法渲染；
     * - 传入 Child 时原样渲染。
     */
    description?: Child;
    /** 预览底部的附加操作，排在内置图标按钮之前。 */
    actions?: Child;
    /** 在新窗口打开的 URL；为空时隐藏外链按钮 */
    path?: string;
    /** 展示在源码区的代码字符串；为空时隐藏「源码」按钮 */
    sourceCode?: string;
    /** 源码语言，默认 tsx。TSX、JSX、TypeScript、JavaScript 和 AOT DOM 使用同一分词器，其他语言按纯文本展示。 */
    language?: string;
    /** 源码高亮主题，默认 light */
    codeTheme?: PreviewCodeTheme;
    /** 预览区密度，控制舞台留白 */
    density?: PreviewDensity;
    /** 默认是否展开代码，默认 false */
    defaultExpanded?: boolean;
    /** 自定义新窗口打开方式，默认 window.open */
    onOpenExternal?: (path: string) => void;
    /** 自定义复制行为；默认 navigator.clipboard.writeText */
    onCopyCode?: (code: string) => Promise<void> | void;
}

const COPY_FEEDBACK_MS = 1400;

const writeToClipboard = async (code: string): Promise<boolean> => {
    if (typeof navigator === 'undefined') return false;
    const clipboard = navigator.clipboard;
    if (!clipboard?.writeText) return false;
    try {
        await clipboard.writeText(code);
        return true;
    } catch {
        return false;
    }
};

interface SourceProps {
    readonly preview: PreviewProps;
    readonly loading: () => string;
}

function AsyncSource({ preview, loading }: SourceProps) {
    const [module, setModule] = useCell<Awaited<ReturnType<typeof loadSource>> | null | undefined>(undefined);
    useEffect(() => {
        let active = true;
        void loadSource().then(loaded => {
            if (active) setModule(loaded);
        }, () => {
            if (active) setModule(null);
        });
        return () => { active = false; };
    }, []);

    return <>{bind(() => {
        const loaded = module();
        if (loaded === undefined) return <div role="status" className={bind(() => cx(
            sourceLoadingStyle, preview.codeTheme === 'dark' && sourceLoadingDarkStyle,
        ))}>{loading}</div>;
        if (!loaded) return <pre><code data-source-language={bind(() => preview.language ?? 'tsx')}>{() => preview.sourceCode}</code></pre>;
        const { SourceCode } = loaded;
        return <SourceCode sourceCode={bind(() => preview.sourceCode ?? '')}
            language={bind(() => preview.language ?? 'tsx')} />;
    }, () => [module()])}</>;
}

function Preview(props: PreviewProps) {
    const config = useLocale();
    const copy = () => config.locale === 'en-US'
        ? { actions: 'Preview actions', copyCode: 'Copy code', copied: 'Copied', hideSource: 'Hide source', showSource: 'Show source', sourceRegion: 'Example source', open: 'Open in new window', loading: 'Loading syntax highlighting…' }
        : { actions: '预览操作', copyCode: '复制代码', copied: '已复制', hideSource: '收起源码', showSource: '查看源码', sourceRegion: '示例源码', open: '在新窗口打开', loading: '正在加载源码高亮…' };
    const native = mergeProps(() => {
        const {
            actions: _actions, title: _title, description: _description, children: _children, sourceCode: _source,
            path: _path, language: _language, codeTheme: _codeTheme, density: _density, defaultExpanded: _expanded,
            onOpenExternal: _open, onCopyCode: _copy, className: _class, ...attributes
        } = props;
        return attributes;
    });
    const hasSource = () => Boolean(props.sourceCode);
    const hasPath = () => Boolean(props.path && (props.onOpenExternal || safeURL(props.path)));
    const hasDescription = () => props.description != null && props.description !== '';
    const hasActions = () => props.actions != null || hasSource() || hasPath();
    const initiallyOpen = Boolean(props.defaultExpanded && hasSource());
    const [expanded, setExpanded] = useCell(initiallyOpen);
    const [sourceMounted, setSourceMounted] = useCell(initiallyOpen);
    const [copied, setCopied] = useCell(false);
    const sourceId = useId();
    let timer: ReturnType<typeof setTimeout> | undefined;
    let active = true;
    useEffect(() => () => {
        active = false;
        if (timer != null) clearTimeout(timer);
    }, []);

    const handleCopy = async () => {
        const source = props.sourceCode;
        if (!source) return;
        try {
            if (props.onCopyCode) await props.onCopyCode(source);
            else if (!await writeToClipboard(source)) return;
        } catch {
            // The caller can report its own clipboard error without a false success.
            return;
        }
        if (!active || source !== props.sourceCode) return;
        setCopied(true);
        if (timer != null) clearTimeout(timer);
        timer = setTimeout(() => setCopied(false), COPY_FEEDBACK_MS);
    };

    const handleToggle = () => {
        setSourceMounted(true);
        setExpanded(value => !value);
    };

    const handleOpen = () => {
        const path = props.path;
        if (!path) return;
        if (props.onOpenExternal) props.onOpenExternal(path);
        else if (typeof window !== 'undefined' && safeURL(path)) window.open(path, '_blank', 'noopener,noreferrer');
    };

    const sourceLabel = () => expanded() ? copy().hideSource : copy().showSource;
    const hasHeader = () => props.title != null || hasDescription();
    const actions = () => hasActions() && (
        <div className={metaActionsStyle} data-preview-actions="" role="group" aria-label={bind(() => copy().actions)}>
            {() => props.actions}
            {bind(() => hasSource() && <>
                <Button appearance="text" size="xs" type="button"
                    icon={() => copied() ? <CheckIcon /> : <CopyIcon />}
                    onClick={handleCopy} aria-label={bind(() => copy().copyCode)}
                    title={bind(() => copied() ? copy().copied : copy().copyCode)} />
                <span className={copyStatusStyle} aria-live="polite">{() => copied() ? copy().copied : ''}</span>
                <Button appearance="text" size="xs" type="button" isSelected={bind(expanded)}
                    icon={() => expanded() ? <EyeIcon /> : <CodeIcon />} onClick={handleToggle}
                    aria-expanded={bind(expanded)} aria-controls={sourceId}
                    aria-label={bind(sourceLabel)} title={bind(sourceLabel)} />
            </>, () => [hasSource()])}
            {bind(() => hasPath() && (
                <Button appearance="text" size="xs" type="button" icon={<ExternalLinkIcon />}
                    onClick={handleOpen} aria-label={bind(() => copy().open)} title={bind(() => copy().open)} />
            ), () => [hasPath()])}
        </div>
    );

    return (
        <article {...native} className={bind(() => cx(cardStyle, props.className))}>
            {bind(() => hasHeader() && (
                <header className={metaInfoStyle}>
                    {() => props.title != null && <span className={metaTitleStyle}>{props.title}</span>}
                    {() => hasDescription() && <div className={metaDescStyle}>
                        {typeof props.description === 'string' ? <Description text={props.description} /> : props.description}
                    </div>}
                </header>
            ), () => [hasHeader()])}
            <div className={bind(() => cx(stageStyle,
                props.density === 'compact' && stageCompactStyle,
                props.density === 'spacious' && stageSpaciousStyle,
                hasActions() && stageWithActionsStyle,
            ))}>
                <div className={stageContentStyle}>{() => props.children}</div>
                {bind(actions, () => [hasActions()])}
            </div>
            {bind(() => hasSource() && (
                <div id={sourceId} className={bind(() => cx(sourceFrameStyle,
                    props.codeTheme === 'dark' && sourceFrameDarkStyle,
                    expanded() && sourceFrameExpandedStyle,
                ))} aria-hidden={bind(() => !expanded())} inert={bind(() => !expanded())}>
                    <div className={sourceClipStyle}>
                        {bind(() => sourceMounted() && (
                            <div className={sourceScrollStyle} tabIndex={0} role="region" aria-label={bind(() => copy().sourceRegion)} dir="ltr">
                                <AsyncSource preview={props} loading={() => copy().loading} />
                            </div>
                        ), () => [sourceMounted()])}
                    </div>
                </div>
            ), () => [hasSource()])}
        </article>
    );
}

export default Preview;

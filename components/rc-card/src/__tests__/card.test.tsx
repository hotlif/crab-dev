import { describe, expect, it, mock, fireEvent, render, renderComponent, screen } from "@crab-dev/wake/test/dom";
import { useContext, useEffect, useState, type CSSProperties } from "@crab-dev/aot-dom";
import { TokenVars as skeletonVars } from '@crab-dev/rc-skeleton';
import Card from '../card.js';
import { CardContext } from '../context.js';

function MountProbe({ name, onMount, onUnmount }: {
    name: string;
    onMount: (name: string) => void;
    onUnmount: (name: string) => void;
}) {
    useEffect(() => {
        onMount(name);
        return () => onUnmount(name);
    });
    return <span data-mounted={name}>{name}</span>;
}

function ContextProbe() {
    const { size, clickable } = useContext(CardContext);
    return <span data-card-context="" data-size={size} data-clickable={String(clickable)} />;
}

describe('Card', () => {
    // ─── 结构编排 ────────────────────────────────────────────────────────────
    it('renders title, extra and children', async () => {
        const { container } = await render(<Card title="标题" extra={<button type="button">更多</button>}>
                正文内容
        </Card>);
        expect(screen.getByText('标题')).toBeTruthy();
        expect(screen.getByText('更多')).toBeTruthy();
        expect(container.textContent).toContain('正文内容');
    });
    it('renders cover before header in DOM order', async () => {
        const { container } = await render(<Card title="标题" cover={<img src="x.png" alt="封面"/>}>
                内容
        </Card>);
        const root = container.firstElementChild as HTMLElement;
        const first = root.firstElementChild as HTMLElement;
        expect(first.querySelector('img')).toBeTruthy();
    });
    it('renders actions inside a footer region', async () => {
        const onEdit = mock.fn();
        await render(<Card actions={[
            <button key="edit" type="button" onClick={onEdit}>
                        编辑
            </button>,
            <button key="share" type="button">
                        分享
            </button>,
        ]}>
                内容
        </Card>);
        await fireEvent.click(screen.getByText('编辑'));
        expect(onEdit).toHaveBeenCalledTimes(1);
        expect(screen.getByText('分享')).toBeTruthy();
    });
    it('supports free composition via structural sub-components', async () => {
        const { container } = await render(<Card compound>
            <Card.Cover>
                <img src="x.png" alt="封面"/>
            </Card.Cover>
            <Card.Header title="自由标题"/>
            <Card.Body>自由内容</Card.Body>
            <Card.Footer>
                <button type="button">操作</button>
            </Card.Footer>
        </Card>);
        expect(container.firstElementChild?.children).toHaveLength(4);
        expect(screen.getByText('自由标题')).toBeTruthy();
        expect(screen.getByText('自由内容')).toBeTruthy();
        expect(screen.getByText('操作')).toBeTruthy();
        expect(container.querySelector('img')).toBeTruthy();
    });
    it('renders Meta with avatar, title and description', async () => {
        await render(<Card>
            <Card.Meta avatar={<img src="a.png" alt="头像"/>} title="张三" description="前端工程师"/>
        </Card>);
        expect(screen.getByAltText('头像')).toBeTruthy();
        expect(screen.getByText('张三')).toBeTruthy();
        expect(screen.getByText('前端工程师')).toBeTruthy();
    });
    // ─── 整卡可点击 ──────────────────────────────────────────────────────────
    it('exposes button semantics when clickable', async () => {
        const { container } = await render(<Card clickable>内容</Card>);
        const root = container.firstElementChild as HTMLElement;
        expect(root.getAttribute('role')).toBe('button');
        expect(root.getAttribute('tabindex')).toBe('0');
    });
    it('has no interactive semantics by default', async () => {
        const { container } = await render(<Card>内容</Card>);
        const root = container.firstElementChild as HTMLElement;
        expect(root.getAttribute('role')).toBeNull();
        expect(root.getAttribute('tabindex')).toBeNull();
    });
    it('fires onClick on click and keyboard activation', async () => {
        const onClick = mock.fn();
        const { container } = await render(<Card clickable onClick={onClick}>
                内容
        </Card>);
        const root = container.firstElementChild as HTMLElement;
        await fireEvent.click(root);
        expect(onClick).toHaveBeenCalledTimes(1);
        await fireEvent.keyDown(root, { key: 'Enter' });
        expect(onClick).toHaveBeenCalledTimes(2);
        await fireEvent.keyDown(root, { key: ' ' });
        expect(onClick).toHaveBeenCalledTimes(3);
    });
    it('isolates extra clicks from the card onClick', async () => {
        const onCard = mock.fn();
        const onExtra = mock.fn();
        await render(<Card clickable onClick={onCard} title="标题" extra={<button type="button" onClick={onExtra}>
                        更多
        </button>}>
                内容
        </Card>);
        await fireEvent.click(screen.getByText('更多'));
        expect(onExtra).toHaveBeenCalledTimes(1);
        expect(onCard).not.toHaveBeenCalled();
    });
    it('isolates action clicks from the card onClick', async () => {
        const onCard = mock.fn();
        const onAction = mock.fn();
        await render(<Card clickable onClick={onCard} actions={[
            <button key="edit" type="button" onClick={onAction}>
                        编辑
            </button>,
        ]}>
                内容
        </Card>);
        await fireEvent.click(screen.getByText('编辑'));
        expect(onAction).toHaveBeenCalledTimes(1);
        expect(onCard).not.toHaveBeenCalled();
    });
    it('keeps a keyed action focused when it updates the card body', async () => {
        const onCard = mock.fn();
        const Fixture = () => {
            const [count, setCount] = useState(0);
            return <Card clickable title="Project" onClick={onCard}
                actions={[<button key="edit" type="button" onClick={() => setCount(n => n + 1)}>Edit</button>]}>
                <span role="status">{count}</span>
            </Card>;
        };
        await render(<Fixture />);
        const edit = screen.getByRole('button', { name: 'Edit' });
        edit.focus();
        await fireEvent.click(edit);
        expect(screen.getByRole('status').textContent).toBe('1');
        expect(onCard).not.toHaveBeenCalled();
        expect(screen.getByRole('button', { name: 'Edit' })).toBe(edit);
        expect(document.activeElement).toBe(edit);
    });
    it('ignores a secondary action even when its click removes the footer', async () => {
        const onCard = mock.fn();
        const Fixture = () => {
            const [editing, setEditing] = useState(false);
            return <Card clickable onClick={onCard}
                actions={editing ? [] : [<button key="edit" type="button" onClick={() => setEditing(true)}>Edit</button>]}>
                {editing ? 'Editing' : 'View'}
            </Card>;
        };
        await render(<Fixture />);
        await fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
        expect(screen.queryByRole('button', { name: 'Edit' })).toBeNull();
        expect(onCard).not.toHaveBeenCalled();
    });
    it('keeps secondary actions outside the primary button semantics', async () => {
        const onCard = mock.fn();
        await render(<Card clickable onClick={onCard} title="Project" extra={<button type="button">More</button>}
            actions={[<button key="edit" type="button">Edit</button>]}>Content</Card>);
        const primary = screen.getByRole('button', { name: 'Project' });
        expect(primary.tabIndex).toBe(0);
        expect(primary.contains(screen.getByRole('button', { name: 'More' }))).toBe(false);
        expect(primary.contains(screen.getByRole('button', { name: 'Edit' }))).toBe(false);
        await fireEvent.click(primary);
        expect(onCard).toHaveBeenCalledTimes(1);
        await fireEvent.click(screen.getByText('Content'));
        expect(onCard).toHaveBeenCalledTimes(2);
    });
    it('leaves nested extra and footer keyboard activation to their controls', async () => {
        const onCard = mock.fn();
        await render(<Card clickable onClick={onCard}
            extra={<button type="button">More options</button>}
            actions={[<button key="edit" type="button">Edit item</button>]}>
            Content
        </Card>);
        for (const name of ['More options', 'Edit item']) {
            const control = screen.getByText(name);
            await fireEvent.keyDown(control, { key: 'Enter' });
            await fireEvent.keyDown(control, { key: ' ' });
        }
        expect(onCard).not.toHaveBeenCalled();
    });
    // ─── 防错：disabled / loading 撤销交互 ───────────────────────────────────
    it('does not fire onClick when disabled', async () => {
        const onClick = mock.fn();
        const { container } = await render(<Card clickable disabled onClick={onClick}>
                内容
        </Card>);
        const root = container.firstElementChild as HTMLElement;
        expect(root.getAttribute('aria-disabled')).toBe('true');
        expect(root.getAttribute('tabindex')).toBeNull();
        await fireEvent.click(root);
        await fireEvent.keyDown(root, { key: 'Enter' });
        expect(onClick).not.toHaveBeenCalled();
    });
    it('does not fire onClick while loading', async () => {
        const onClick = mock.fn();
        const { container } = await render(<Card clickable loading onClick={onClick}>
                内容
        </Card>);
        const root = container.firstElementChild as HTMLElement;
        await fireEvent.click(root);
        expect(onClick).not.toHaveBeenCalled();
    });
    // ─── 加载骨架 ────────────────────────────────────────────────────────────
    it('replaces content with skeleton and sets aria-busy while loading', async () => {
        const { container } = await render(<Card title="标题" loading>
                真实内容
        </Card>);
        const root = container.firstElementChild as HTMLElement;
        expect(root.getAttribute('aria-busy')).toBe('true');
        expect(container.textContent).not.toContain('真实内容');
        expect(container.textContent).not.toContain('标题');
    });
    it('renders real content when loading is false', async () => {
        const { container } = await render(<Card title="标题" loading={false}>
                真实内容
        </Card>);
        const root = container.firstElementChild as HTMLElement;
        expect(root.getAttribute('aria-busy')).toBeNull();
        expect(container.textContent).toContain('真实内容');
    });
    it('restores content and activation after loading while preserving consumer overrides', async () => {
        const onClick = mock.fn();
        const style = { [skeletonVars['root.background-color']]: 'rgb(13, 47, 91)' } as CSSProperties;
        const Fixture = (props: { loading: boolean }) => <Card clickable loading={props.loading} onClick={onClick}
            className="consumer-card" style={style} title="Ready title">Ready content</Card>;
        const view = await renderComponent(Fixture, { loading: true });
        const root = view.container.firstElementChild as HTMLElement;
        expect(root.style.getPropertyValue(skeletonVars['root.background-color'])).toBe('rgb(13, 47, 91)');
        expect(root.classList.contains('consumer-card')).toBe(true);
        expect(root.getAttribute('aria-busy')).toBe('true');
        expect(root.querySelector('[role="status"]')).toBeTruthy();
        await fireEvent.click(root);
        expect(onClick).not.toHaveBeenCalled();

        await view.updateProps({ loading: false });
        expect(view.container.firstElementChild).toBe(root);
        expect(root.getAttribute('aria-busy')).toBeNull();
        expect(root.querySelector('[role="status"]')).toBeNull();
        expect(root.textContent).toContain('Ready title');
        expect(root.textContent).toContain('Ready content');
        expect(root.getAttribute('tabindex')).toBe('0');
        expect(root.classList.contains('consumer-card')).toBe(true);
        expect(root.style.getPropertyValue(skeletonVars['root.background-color'])).toBe('rgb(13, 47, 91)');
        await fireEvent.keyDown(root, { key: 'Enter' });
        expect(onClick).toHaveBeenCalledTimes(1);
    });
    it('mounts the complete custom loading slot in Card context without mounting real content', async () => {
        const onReadyMount = mock.fn();
        const onReadyUnmount = mock.fn();
        const onLoadingMount = mock.fn();
        const onLoadingUnmount = mock.fn();
        const onClick = mock.fn();
        const ready = (name: string) => <MountProbe name={name} onMount={onReadyMount} onUnmount={onReadyUnmount} />;
        const Fixture = (props: { loading: boolean }) => <Card loading={props.loading} size="small" clickable onClick={onClick}
            cover={ready('ready-cover')} title={ready('ready-title')} extra={ready('ready-extra')}
            actions={[<MountProbe key="action" name="ready-action" onMount={onReadyMount} onUnmount={onReadyUnmount} />]}
            loadingContent={<>
                <Card.Cover data-loading-cover="">
                    <MountProbe name="loading-cover" onMount={onLoadingMount} onUnmount={onLoadingUnmount} />
                </Card.Cover>
                <Card.Header data-loading-header="" title="Loading title" />
                <Card.Body data-loading-body=""><ContextProbe /></Card.Body>
                <Card.Footer data-loading-footer="">Loading footer</Card.Footer>
            </>}>
            {ready('ready-body')}
            <ContextProbe />
        </Card>;
        const view = await renderComponent(Fixture, { loading: true });
        const root = view.container.firstElementChild as HTMLElement;
        expect(root.getAttribute('aria-busy')).toBe('true');
        expect(root.getAttribute('tabindex')).toBeNull();
        expect(root.getAttribute('loadingcontent')).toBeNull();
        expect(onReadyMount).not.toHaveBeenCalled();
        expect(onLoadingMount).toHaveBeenCalledTimes(1);
        expect(root.querySelector('[data-mounted="ready-body"]')).toBeNull();
        expect(root.querySelector('span[aria-hidden="true"]')).toBeNull();
        // Structural loading slots are direct children, not wrapped in another Body.
        expect(root.children.length).toBe(4);
        for (const part of ['cover', 'header', 'body', 'footer']) {
            expect(root.querySelector(`[data-loading-${part}]`)?.parentElement).toBe(root);
        }
        expect(root.querySelector('[data-card-context]')?.getAttribute('data-size')).toBe('small');
        expect(root.querySelector('[data-card-context]')?.getAttribute('data-clickable')).toBe('false');
        await fireEvent.click(root);
        await fireEvent.keyDown(root, { key: 'Enter' });
        await fireEvent.keyDown(root, { key: ' ' });
        expect(onClick).not.toHaveBeenCalled();

        await view.updateProps({ loading: false });
        expect(view.container.firstElementChild).toBe(root);
        expect(onLoadingUnmount).toHaveBeenCalledTimes(1);
        expect(onReadyMount).toHaveBeenCalledTimes(5);
        expect(root.querySelector('[data-loading-cover]')).toBeNull();
        expect(root.querySelector('[data-loading-body]')).toBeNull();
        expect(root.getAttribute('aria-busy')).toBeNull();
        const primary = screen.getByRole('button');
        expect(primary.tabIndex).toBe(0);
        expect(root.getAttribute('tabindex')).toBeNull();
        expect(root.querySelector('[data-card-context]')?.getAttribute('data-size')).toBe('small');
        expect(root.querySelector('[data-card-context]')?.getAttribute('data-clickable')).toBe('true');
        await fireEvent.click(primary);
        expect(onClick).toHaveBeenCalledTimes(1);

        await view.updateProps({ loading: true });
        expect(view.container.firstElementChild).toBe(root);
        expect(onReadyUnmount).toHaveBeenCalledTimes(5);
        expect(onLoadingMount).toHaveBeenCalledTimes(2);
        expect(root.querySelector('[data-mounted="ready-body"]')).toBeNull();
        expect(root.children.length).toBe(4);
    });
    it('uses default placeholders only for an omitted or undefined loadingContent', async () => {
        const view = await renderComponent(Card, { loading: true, cover: <div>Real cover</div>, children: "Real body" });
        const root = view.container.firstElementChild as HTMLElement;
        expect(root.querySelectorAll('span[aria-hidden="true"]').length).toBe(5);
        await view.updateProps({ loading: true, loadingContent: undefined, cover: <div>Real cover</div>, children: "Real body" });
        expect(root.querySelectorAll('span[aria-hidden="true"]').length).toBe(5);

        for (const loadingContent of [null, false, 0] as const) {
            await view.updateProps({ loading: true, loadingContent, cover: <div>Real cover</div>, title: "Real title", children: "Real body" });
            expect(view.container.firstElementChild).toBe(root);
            expect(root.getAttribute('aria-busy')).toBe('true');
            expect(root.childElementCount).toBe(0);
            expect(root.textContent).toBe(loadingContent === 0 ? '0' : '');
            expect(root.getAttribute('loadingcontent')).toBeNull();
        }
    });
    it('does not mount a custom loading slot when initially ready', async () => {
        const onMount = mock.fn();
        const onUnmount = mock.fn();
        const { container } = await render(<Card loading={false}
            loadingContent={<MountProbe name="unused-loading" onMount={onMount} onUnmount={onUnmount} />}
            title="Ready title">Ready body</Card>);
        expect(onMount).not.toHaveBeenCalled();
        expect(onUnmount).not.toHaveBeenCalled();
        expect(container.textContent).toContain('Ready title');
        expect(container.textContent).toContain('Ready body');
        expect(container.querySelector('[data-mounted="unused-loading"]')).toBeNull();
    });
    // ─── 透传与 ref ──────────────────────────────────────────────────────────
    it('forwards ref to the root element', async () => {
        const ref = ({ current: null as HTMLDivElement | null });
        const { container } = await render(<Card ref={ref}>内容</Card>);
        expect(ref.current).toBe(container.firstElementChild);
    });
    it('merges rest props and className onto the root', async () => {
        const { container } = await render(<Card data-testid="my-card" className="custom-cls">
                内容
        </Card>);
        const root = container.firstElementChild as HTMLElement;
        expect(root.getAttribute('data-testid')).toBe('my-card');
        expect(root.className).toContain('custom-cls');
    });
});

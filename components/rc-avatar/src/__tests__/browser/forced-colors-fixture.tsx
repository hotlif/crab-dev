import { mount } from "@crab-dev/aot-dom";
import ConfigProvider from '@crab-dev/rc-config-provider';
import Badge from '@crab-dev/rc-badge';
import Avatar, { AvatarGroup } from '../../../esm/index.mjs';
import { screenshotPixels } from '../../../../../test/forced-color-pixels.mjs';

const search = new URLSearchParams(location.search);
const designSystem = search.get('designSystem') as 'crab';
const colorMode = search.get('colorMode') as 'light' | 'dark';
if (!['crab'].includes(designSystem) || !['light', 'dark'].includes(colorMode)) throw Error('Invalid forced-colors fixture configuration');
const host = document.getElementById('root');
if (!host) throw Error('Missing forced-colors fixture host');

const frame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
function check(condition: unknown, message: string): asserts condition { if (!condition) throw Error(message); }
function required(selector: string, scope: ParentNode = document): HTMLElement {
    const items = scope.querySelectorAll<HTMLElement>(selector);
    check(items.length === 1, `Expected one ${selector}; got ${items.length}`);
    return items[0]!;
}
function scene() {
    return <ConfigProvider designSystem={designSystem} colorMode={colorMode}>
        <main style={{ padding: '48px', width: '1180px', boxSizing: 'border-box' }}>
            <span data-reference="highlight" style={{ color: 'HighlightText', backgroundColor: 'Highlight', forcedColorAdjust: 'none' }} />
            <span data-reference="canvas" style={{ color: 'CanvasText', backgroundColor: 'Canvas', forcedColorAdjust: 'none' }} />
            {(['ltr', 'rtl'] as const).map(direction => <section key={direction} dir={direction} style={{ marginBottom: '48px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '32px', padding: '24px' }}>
                    {([undefined, 'default', 'processing', 'success', 'warning', 'error', '#e34b12'] as const).map((color, index) =>
                        <Badge key={color ?? 'base'} data-paint={`count-${direction}-${index}`} count={120} color={color} />)}
                    <Badge data-paint={`nested-${direction}`} count={<bdi dir="ltr">+3</bdi>} />
                    <Badge data-paint={`dot-${direction}`} dot />
                    <Badge data-paint={`wrapped-${direction}`} count={120} indicatorStyle={{ color: 'white', backgroundColor: 'white' }}>
                        <span style={{ display: 'inline-block', width: '32px', height: '32px' }}>Z</span>
                    </Badge>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '32px', padding: '24px' }}>
                    {(['primary', 'default', 'success', 'warning', 'error'] as const).map((variant, index) =>
                        <Avatar key={variant} data-avatar-paint={`${variant}-${direction}`} variant={variant}>{String.fromCharCode(65 + index)}</Avatar>)}
                    <div data-flow-case={`long-${direction}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '16px' }}>
                        <AvatarGroup data-group-paint={`group-${direction}`} max={2} renderExtra={count => `还有 ${count} 位`} items={[
                            { "data-avatar-paint": `primary-group-A-${direction}`, variant: "primary", children: "A" },
                            { "data-counter-anchor": true, "data-avatar-paint": `primary-group-F-${direction}`, variant: "primary", children: "F" },
                            { children: "C" },
                            { children: "D" },
                        ]} />
                        <AvatarGroup items={[{ "data-neighbor-avatar": true, children: "K" }, { children: "L" }]} />
                    </div>
                </div>
                <div style={{ display: 'flex', padding: '24px' }}>
                    <div data-flow-case={`small-${direction}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '16px' }}>
                        <AvatarGroup data-group-paint={`small-${direction}`} size="small" shape="square" spacing={-6} max={3} items={[
                            { children: "SQ" },
                            { children: "AR" },
                            { "data-counter-anchor": true, children: "E1" },
                            { children: "E2" },
                        ]} />
                        <AvatarGroup size="large" spacing={-14} items={[{ "data-neighbor-avatar": true, children: "K" }, { children: "L" }, { children: "M" }]} />
                    </div>
                </div>
            </section>)}
        </main>
    </ConfigProvider>;
}
function subjects() {
    return [
        ...Array.from(document.querySelectorAll<HTMLElement>('[data-paint]')).map(wrapper => ({ id: wrapper.dataset.paint!, element: required('[role="status"]', wrapper), pair: 'highlight' })),
        ...Array.from(document.querySelectorAll<HTMLElement>('[data-avatar-paint]')).map(element => ({ id: element.dataset.avatarPaint!, element, pair: element.dataset.avatarPaint!.startsWith('primary') ? 'highlight' : 'canvas' })),
        ...Array.from(document.querySelectorAll<HTMLElement>('[data-group-paint]')).map(wrapper => ({ id: wrapper.dataset.groupPaint!, element: required('[role="status"]', wrapper), pair: 'highlight' })),
    ];
}
function glyphs(element: HTMLElement) {
    const walker = document.createTreeWalker(element, globalThis.NodeFilter.SHOW_TEXT);
    const result: { text: string; rect: ReturnType<DOMRect['toJSON']> }[] = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        for (let offset = 0; offset < (node.textContent?.length ?? 0); offset++) {
            const text = node.textContent![offset]!;
            if (!text.trim()) continue;
            const range = document.createRange();
            range.setStart(node, offset); range.setEnd(node, offset + 1);
            result.push({ text, rect: range.getBoundingClientRect().toJSON() });
        }
    }
    return result;
}
function snapshot() {
    return { href: location.href, config: { designSystem, colorMode },
        forcedColors: matchMedia('(forced-colors: active)').matches,
        viewport: { width: globalThis.innerWidth, height: globalThis.innerHeight, dpr: globalThis.devicePixelRatio },
        groups: Array.from(document.querySelectorAll<HTMLElement>('[data-flow-case]')).map(row => {
            const group = row.children[0] as HTMLElement;
            const adjacent = row.children[1] as HTMLElement;
            const indicator = required('[role="status"]', group);
            const avatar = required('[data-counter-anchor]', group);
            const neighbor = required('[data-neighbor-avatar]', adjacent);
            const bounds = indicator.getBoundingClientRect(), groupBounds = group.getBoundingClientRect();
            const avatarBounds = avatar.getBoundingClientRect(), adjacentBounds = adjacent.getBoundingClientRect();
            const neighborBounds = neighbor.getBoundingClientRect(), direction = getComputedStyle(group).direction;
            check(bounds.left >= groupBounds.left - 0.5 && bounds.right <= groupBounds.right + 0.5, 'Counter is outside group inline bounds');
            check(Math.abs((direction === 'rtl' ? bounds.right - avatarBounds.left : bounds.left - avatarBounds.right)) <= 0.5, 'Counter must touch actual avatar logical end');
            check(Math.abs(bounds.top + bounds.height / 2 - avatarBounds.top) <= 0.5, 'Counter vertical anchor changed');
            check(Math.abs((direction === 'rtl' ? groupBounds.left - adjacentBounds.right : adjacentBounds.left - groupBounds.right) - 16) <= 0.5, 'Adjacent group gap changed');
            check(bounds.right <= neighborBounds.left || bounds.left >= neighborBounds.right, 'Counter intersects adjacent avatar');
            return { id: row.dataset.flowCase, direction, group: groupBounds.toJSON(), avatar: avatarBounds.toJSON(), counter: bounds.toJSON(), adjacent: adjacentBounds.toJSON(), neighbor: neighborBounds.toJSON() };
        }),
        subjects: subjects().map(({ id, element, pair }) => {
            const style = getComputedStyle(element);
            return { id, pair, text: element.textContent, rect: element.getBoundingClientRect().toJSON(),
                color: style.color, background: style.backgroundColor, forcedColorAdjust: style.forcedColorAdjust, glyphs: glyphs(element) };
        }) };
}
async function prepare() {
    check(matchMedia('(forced-colors: active)').matches, 'Actual forced-colors media is required');
    mount(host!, scene());
    await document.fonts.ready; await frame(); await frame();
    const actual = snapshot();
    check(actual.subjects.length === 38, 'Both directions must contain all 19 indicator/initial subjects');
    check(actual.groups.length === 4, 'Both directions must include long and small adjacent-group geometry');
    for (const item of actual.subjects) {
        const pair = getComputedStyle(required(`[data-reference="${item.pair}"]`));
        check(item.color === pair.color && item.background === pair.backgroundColor && item.color !== item.background, `System pair mismatch: ${item.id}`);
        check(item.forcedColorAdjust === 'none', `Unexpected automatic text backplate: ${item.id}`);
        check(item.rect.width > 0 && item.rect.height > 0 && item.rect.left >= 0 && item.rect.top >= 0 && item.rect.right <= globalThis.innerWidth && item.rect.bottom <= globalThis.innerHeight, `Incomplete subject: ${item.id}`);
        if (!item.id.startsWith('dot')) check(item.glyphs.length > 0, `Missing actual text range: ${item.id}`);
    }
    return actual;
}
async function inspectPixels(base64: string) {
    // Decode only the actual CDP screenshot, never repaint component text to
    // infer visibility. Each real DOM glyph range must contain foreground ink.
    const image = await screenshotPixels(base64);
    check(image.width === globalThis.innerWidth && image.height === globalThis.innerHeight && globalThis.devicePixelRatio === 1, 'Pixel measurement requires the captured 1x viewport');
    const pixels = image.data;
    const rgb = (value: string, backdrop: number[]) => {
        const match = /^rgba?\(\s*([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)$/.exec(value);
        check(match, `Expected resolved system RGB: ${value}`);
        const alpha = match[4] === undefined ? 1 : Number(match[4]);
        return [1, 2, 3].map((index, channel) => Number(match[index]) * alpha + backdrop[channel]! * (1 - alpha));
    };
    const counts = (rect: DOMRect | ReturnType<DOMRect['toJSON']>, color: number[]) => {
        let matches = 0;
        for (let y = Math.max(0, Math.floor(rect.top)); y < Math.min(image.height, Math.ceil(rect.bottom)); y++) {
            for (let x = Math.max(0, Math.floor(rect.left)); x < Math.min(image.width, Math.ceil(rect.right)); x++) {
                const index = (y * image.width + x) * 4;
                if (color.every((channel, channelIndex) => Math.abs(channel - pixels[index + channelIndex]!) <= 48)) matches++;
            }
        }
        return matches;
    };
    return snapshot().subjects.map(item => {
        // System colors can be translucent (for example Linux Highlight).
        // The system Canvas is behind the indicator, and its fill is behind
        // the text; compare the composited colors seen in the capture.
        const canvas = rgb(getComputedStyle(required('[data-reference="canvas"]')).backgroundColor, [255, 255, 255]);
        const background = rgb(item.background, canvas);
        const foreground = rgb(item.color, background);
        const backgroundPixels = counts(item.rect, background);
        check(backgroundPixels > 2, `Missing actual indicator background pixels: ${item.id}`);
        const characters = item.glyphs.map(glyph => {
            const foregroundPixels = counts(glyph.rect, foreground);
            const glyphBackgroundPixels = counts(glyph.rect, background);
            check(foregroundPixels > 1, `Actual screenshot hides glyph ${glyph.text}: ${item.id}`);
            // A solid HighlightText-colored backplate also contains foreground
            // pixels; require the indicator fill between the glyph strokes.
            check(glyphBackgroundPixels > 1, `Text backplate hides glyph shape ${glyph.text}: ${item.id}`);
            return { ...glyph, foregroundPixels, backgroundPixels: glyphBackgroundPixels };
        });
        return { id: item.id, backgroundPixels, characters };
    });
}
Object.assign(window, { __badgeForced: { prepare, snapshot, inspectPixels } });

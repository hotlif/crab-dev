import { expect } from '@playwright/test';

// A busy button with an SVG can still display a black disk if the indicator
// stylesheet never reaches the demo. Check the computed paint and animation.
async function expectLoadingRings(root, count) {
    const rings = root.locator('button[aria-busy="true"] [data-button-part="progress"] svg');
    await expect(rings).toHaveCount(count);
    const states = await rings.evaluateAll(icons => icons.map(icon => {
        const svg = globalThis.getComputedStyle(icon);
        const circles = [...icon.querySelectorAll('circle')].map(circle => globalThis.getComputedStyle(circle));
        return {
            width: svg.width, height: svg.height, em: svg.fontSize,
            unfilled: circles.length > 0 && circles.every(circle => circle.fill === 'none'),
            visibleArc: circles.some(circle => circle.stroke === svg.color && parseFloat(circle.strokeWidth) > 0),
            spinning: icon.getAnimations().some(animation => animation.playState === 'running'
                && animation.effect.getKeyframes().some(frame => frame.transform?.includes('rotate'))),
        };
    }));
    for (const state of states) {
        expect(state).toMatchObject({
            width: state.em, height: state.em, unfilled: true, visibleArc: true, spinning: true,
        });
    }
}

function loadingButtons(slug, demo, name, count, trigger) {
    return {
        slug, demo, name, checkSite: true,
        async run(page, root = page.locator('.demo-default-preview')) {
            if (trigger) await root.getByRole('button', { name: trigger, exact: true }).click();
            await expectLoadingRings(root, count);
        },
    };
}

async function expectNoClickThrough(controls, count) {
    await expect(controls).toHaveCount(count);
    for (const control of await controls.all()) {
        const result = await control.evaluateHandle(element => {
            const parent = element.parentElement;
            const abort = new AbortController();
            const observed = { hit: false, bubbled: false };
            parent.addEventListener('pointerdown', event => {
                observed.hit = element.contains(event.target);
            }, { capture: true, signal: abort.signal });
            parent.addEventListener('click', () => { observed.bubbled = true; }, { signal: abort.signal });
            return () => {
                abort.abort();
                return observed;
            };
        });
        // Exercise the real hit target even when Playwright considers the control disabled.
        await control.click({ force: true });
        expect(await result.evaluate(read => read())).toEqual({ hit: true, bubbled: false });
        await result.dispose();
    }
}

function pendingDialog(action, label) {
    return {
        slug: 'rc-dialog', demo: 'visual-matrix', name: '异步' + label + '时显示旋转指示环',
        async run(page) {
            await page.getByLabel('验收状态').selectOption('pending-' + action);
            await page.getByText('打开验收对话框').click();
            const dialog = page.getByRole('dialog');
            await dialog.locator('[data-dialog-action="' + action + '"]').click();
            await expectLoadingRings(dialog, 1);
        },
    };
}

export const loading = [
    {
        slug: 'rc-button', demo: 'loading', name: '五种按钮显示等大的旋转指示环，点击不穿透父级',
        checkSite: true,
        async run(page, root = page.locator('.demo-default-preview')) {
            await expectLoadingRings(root, 5);
            await expectNoClickThrough(root.locator('button[aria-busy="true"]'), 5);
        },
    },
    {
        slug: 'rc-button', demo: 'disabled', name: '禁用按钮的点击不穿透父级', checkSite: true,
        async run(page, root = page.locator('.demo-default-preview')) {
            await expectNoClickThrough(root.locator('button:disabled'), 5);
        },
    },
    {
        slug: 'rc-button', demo: 'link-button', name: '禁用链接不响应点击或导航', checkSite: true,
        async run(page, root = page.locator('.demo-default-preview')) {
            const link = root.getByRole('link', { name: '禁用链接' });
            await expect(link).toHaveAttribute('tabindex', '-1');
            await expect(link).toHaveAttribute('aria-disabled', 'true');
            await expect(link).not.toHaveAttribute('href');
            await expectNoClickThrough(link, 1);
        },
    },
    loadingButtons('rc-button', 'danger', '危险操作的加载环继承前景色', 1),
    loadingButtons('rc-button', 'icon', '图标按钮切换到加载状态', 3, '显示加载状态'),
    loadingButtons('rc-skeleton', 'loaded', '重新加载时按钮显示旋转指示环', 1, '重新加载'),
    {
        slug: 'rc-button', demo: 'visual-matrix', name: '切换验收状态后加载环保持可见',
        async run(page) {
            await page.getByLabel('验收状态').selectOption('loading');
            await expectLoadingRings(page, 5);
        },
    },
    pendingDialog('confirm', '确认'), pendingDialog('cancel', '取消'),
];

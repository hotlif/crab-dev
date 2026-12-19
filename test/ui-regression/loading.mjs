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
    loadingButtons('rc-button', 'loading', '五种按钮显示等大的旋转指示环', 5),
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

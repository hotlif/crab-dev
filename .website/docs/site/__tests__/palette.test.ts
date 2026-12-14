import { describe, expect, it } from "@crab-dev/wake/test";
import { designColorContract, crabColorContract } from "@crab-dev/rc-token-semantic";
import { colors } from "../palette.js";
import { contrast, rgb } from "./colorAssertions.js";

describe("文档站与组件的设计体系色彩契约", () => {
    it("站点直接消费公共 Crab UI 契约", () => {
        expect(colors).toBe(designColorContract);
        expect(colors.crab).toBe(crabColorContract);
        expect(Object.keys(colors)).toEqual(["crab"]);
    });

    it("海绿色在明暗模式下都区别于中性画布", () => {
        for (const mode of ["light", "dark"] as const) {
            const [r, g, b] = rgb(colors.crab[mode].brand.primary);
            expect(g).toBeGreaterThan(r);
            expect(b).toBeGreaterThan(r);
        }
    });

    for (const [design, modes] of Object.entries(colors)) for (const [mode, color] of Object.entries(modes)) {
        it(`${design} / ${mode} 前景、边框与焦点在表面和状态层保持对比度`, () => {
            for (const surface of [color.surface.canvas, color.surface.content, color.surface.raised, color.background.hoverSubtle, color.background.activeSubtle]) {
                expect(contrast(color.text.primary, surface)).toBeGreaterThanOrEqual(4.5);
                expect(contrast(color.text.secondary, surface)).toBeGreaterThanOrEqual(4.5);
                expect(contrast(color.text.link, surface)).toBeGreaterThanOrEqual(4.5);
                expect(contrast(color.text.linkHover, surface)).toBeGreaterThanOrEqual(4.5);
                expect(contrast(color.focusRing, surface)).toBeGreaterThanOrEqual(3);
                expect(contrast(color.border.default, surface)).toBeGreaterThanOrEqual(3);
            }
            expect(contrast(color.selection.foreground, color.selection.background)).toBeGreaterThanOrEqual(4.5);
            for (const fill of [color.brand.primary, color.brand.hover, color.brand.active])
                expect(contrast(color.text.onBrand, fill)).toBeGreaterThanOrEqual(4.5);
        });

        for (const kind of ["error", "success", "warning", "info"] as const) {
            const feedback = color.feedback[kind];
            it(`${design} / ${mode} / ${kind} 反馈保留可读状态`, () => {
                expect(contrast(feedback.text, feedback.background)).toBeGreaterThanOrEqual(4.5);
                expect(contrast(feedback.icon, feedback.background)).toBeGreaterThanOrEqual(3);
                expect(contrast(feedback.border, feedback.background)).toBeGreaterThanOrEqual(3);
                for (const surface of [color.surface.canvas, color.surface.content, color.surface.raised]) {
                    expect(contrast(feedback.text, surface)).toBeGreaterThanOrEqual(4.5);
                    expect(contrast(feedback.icon, surface)).toBeGreaterThanOrEqual(3);
                }
                for (const state of [feedback.solid, feedback.solidHover, feedback.solidActive])
                    expect(contrast(feedback.onSolid, state)).toBeGreaterThanOrEqual(4.5);
            });
        }
    }
});

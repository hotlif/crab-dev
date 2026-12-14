import { describe, expect, it } from "@crab-dev/wake/test";
import { adjustments, selectVisible, visibleAssets, type Asset, profileErrors } from "./model.js";

describe("账户设置", () => {
    it("提交时拒绝空昵称和不完整的邮箱，并允许修正", () => {
        expect(profileErrors("   ", "lin@")).toEqual({ name: "请填写显示名称", email: "请输入完整的邮箱地址" });
        expect(profileErrors("林夕", "lin@example.com")).toEqual({});
    });
});

const assets: Asset[] = [
    { id: 1, name: "山海", state: "已发布", scene: 1, owner: "Kai", date: "12-08" },
    { id: 2, name: "云海", state: "草稿", scene: 2, owner: "林夕", date: "12-06" },
];
it("同时按名称或作者和当前状态过滤素材", () => {
    expect(visibleAssets(assets, " 海 ", "已发布")).toEqual([assets[0]]);
    expect(visibleAssets(assets, "kai", "全部状态")).toEqual([assets[0]]);
    expect(visibleAssets(assets, "云海", "已发布")).toEqual([]);
});

it("只切换当前筛选范围，保留其他行的选择且不重复添加", () => {
    expect(selectVisible([2], assets, true)).toEqual([2, 1]);
    expect(selectVisible([2, 1], assets.slice(0, 1), false)).toEqual([2]);
});

it("预览和导出使用相同的相对调节值，复位后保持原图", () => {
    expect(adjustments(-10, 20, 0)).toBe("brightness(90%) contrast(120%) saturate(100%)");
    expect(adjustments(0, 0, 0)).toBe("none");
});

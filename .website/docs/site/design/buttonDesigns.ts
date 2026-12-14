import { buttonStateOpacity } from "../../_generated/button-state.js";
import type { DesignSystem } from "@crab-dev/rc-token-semantic";

const percent = new Intl.NumberFormat("zh-CN", { style: "percent", maximumFractionDigits: 2 });
export const buttonDesigns = {
    crab: {
        save: "保存配置", busy: "保存中", retry: "重新保存",
        specimenAction: "校验配置",
        stateNote: `状态层不透明度为悬停 ${percent.format(buttonStateOpacity.hover)}、键盘焦点 ${percent.format(buttonStateOpacity.focus)}、按压 ${percent.format(buttonStateOpacity.active)}。按下、松开和切换选中时，圆角与按钮边界保持稳定。`,
        motion: "按住时显示状态层，松手后可见涟漪。选择成功或失败片段，体验加载和结果反馈。",
        formTitle: "操作员偏好", prototype: "在工作区配置中试用按钮，观察按压反馈、等待时的宽度和失败后的恢复方式。",
        scenario: "修改操作员名称和启动视图，观察草稿何时成为当前配置。",
        observation: "保存期间按钮保持原宽。失败后草稿保留，再次保存即可重试。",
    },
} as const satisfies Record<DesignSystem, {
    save: string; busy: string; retry: string; formTitle: string; prototype: string; scenario: string; observation: string; motion: string;
    specimenAction: string; stateNote: string;
}>;

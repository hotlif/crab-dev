import type { ControlledOpenProps } from '@crab-dev/rc-hooks';
import type { Placement } from '@floating-ui/dom';
import type { Child, Mountable } from '@crab-dev/aot-dom';

export interface TooltipTriggerProps {
    ref: (element: HTMLElement | null) => void;
}

export interface TooltipOpenChangeDetails {
    reason: 'hover' | 'focus' | 'escape' | 'outside-press' | 'trigger';
    event?: Event;
}

interface TooltipBaseProps {
    /**
     * 提示文字内容
     */
    title: Child;

    /**
     * 单个触发元素，或将 trigger.ref 交给原生控件的渲染函数
     */
    children: Mountable | ((trigger: TooltipTriggerProps) => Mountable);

    /**
     * 气泡相对于触发元素的位置
     * @default 'top'
     */
    placement?: Placement;

    /**
     * 鼠标移入后延迟显示的毫秒数
     * @default 100
     */
    mouseEnterDelay?: number;

    /**
     * 鼠标离开触发元素和提示区域后延迟隐藏的毫秒数
     * @default 1500
     */
    mouseLeaveDelay?: number;

    /**
     * 是否显示箭头；M3 plain tooltip 默认不显示，保留为扩展选项
     * @default false
     */
    arrow?: boolean;

    /**
     * 浮层的自定义类名
     */
    className?: string;
}

export type TooltipProps = TooltipBaseProps & ControlledOpenProps<TooltipOpenChangeDetails>;

import type { HTMLAttributes, Child, RefTarget, DOMEvent } from "@crab-dev/aot-dom";
import type { DropdownOpenChangeDetails } from '@crab-dev/rc-dropdown-container';
import type { ControlledValueProps, ControlledOpenProps } from '@crab-dev/rc-hooks';

// 这是 Select 组件的类型定义文件，包含：
// - 选项类型（单个选项、选项分组）
// - 内部扁平化选项类型（用于渲染列表或虚拟滚动）
// - 组件 Props 的通用与特化声明（单选/多选）

// ─── Option Types（选项类型）─────────────────────────────────────────────────

/**
 * 单个选项
 * - `label`: 渲染时显示的内容（可以是字符串或 AOT DOM 节点）
 * - `value`: 选项的唯一标识（字符串）
 * - `disabled`: 可选，是否禁用该选项
 */
export interface SelectOption {
    label: Child;
    value: string;
    disabled?: boolean;
}

/**
 * 选项分组
 * - `label`: 分组标题（用于在下拉列表中显示）
 * - `options`: 该分组包含的多个 `SelectOption`
 */
export interface SelectOptionGroup {
    label: Child;
    options: SelectOption[];
}

// 选项可以是单项或分组两种形式
export type SelectOptionOrGroup = SelectOption | SelectOptionGroup;

/**
 * 内部使用的扁平化选项结构
 * - 用于将分组结构展开为行（例如虚拟滚动或渲染索引）
 * - 当 `isGroupLabel` 为 true 时，该项表示一个分组标题行（不可选中）
 */
export interface FlatOption {
    label: Child;
    value: string;
    disabled?: boolean;
    isGroupLabel?: boolean;
}

// ─── Props（组件 Props）──────────────────────────────────────────────────────

/**
 * 基础 Props，适用于单选和多选。继承自 div 的 HTML 属性，但排除了
 * `defaultValue`；原生事件保持 DOM 签名，业务值使用 onValueChange。
 */
interface BaseSelectProps extends Omit<HTMLAttributes<HTMLDivElement>, "defaultValue"> {
    'aria-label'?: string;
    'aria-labelledby'?: string;
    'aria-describedby'?: string;
    // 字段外观，默认 outlined
    appearance?: "outlined" | "filled";
    // 始终显示在选择框上方的标签
    label?: string;
    // 字段下方的辅助说明
    supportingText?: string;
    // 错误说明；提供时自动启用 error 状态并替换辅助说明
    errorText?: string;
    /** 警告会替换帮助文字，保留有效输入，允许继续提交。 */
    warningText?: string;
    // 表单必填语义与标签星号
    required?: boolean;
    // combobox 容器 DOM 节点的 ref
    ref?: RefTarget<HTMLDivElement>;
    // 数据源：支持扁平选项数组或分组数组
    options: SelectOptionOrGroup[];
    // 占位符文本
    placeholder?: string;
    // 是否禁用整个组件
    disabled?: boolean;
    // 是否可搜索（显示输入框以过滤选项）
    searchable?: boolean;
    // 组件尺寸；省略时继承 ConfigProvider，未配置时为 medium
    size?: "large" | "medium" | "small";
    // 状态：用于显示错误或警告的边框样式
    status?: "error" | "warning";
    // 是否允许清除；有已选项且未禁用时，悬停字段或聚焦尾部按钮会将箭头切换为清除
    allowClear?: boolean;
    // 是否处于加载状态（显示加载指示器）
    loading?: boolean;
    // 多选时的最大展示 tag 数量，超出则简写为 +n
    maxTagCount?: number;
    // 是否自动聚焦输入
    autoFocus?: boolean;
    // 无匹配项时的自定义渲染内容
    notFoundContent?: Child;
    // 下拉菜单额外 className
    popupClassName?: string;
    // 下拉宽度是否与 Select 宽度保持一致
    popupMatchSelectWidth?: boolean;
    // 自定义选项渲染函数，提供当前选项及其选中状态
    optionRender?: (option: SelectOption, info: { selected: boolean }) => Child;
    // 自定义 tag 渲染（多选时）
    tagRender?: (option: SelectOption, onClose: (event?: DOMEvent<HTMLElement>) => void) => Child;
    // 自定义下拉菜单整体渲染（包裹原始菜单）
    dropdownRender?: (menu: Child) => Child;
}

/**
 * 单选模式 Props
 * - `multiple` 可选或 false
 * - `null` 表示受控空值；`undefined` 表示非受控
 */
export type SingleSelectProps = BaseSelectProps & ControlledValueProps<string | null, SelectChangeDetails> & ControlledOpenProps<DropdownOpenChangeDetails> & {
    multiple?: false;
};

/**
 * 多选模式 Props
 * - `multiple` 必须为 true
 * - `value` / `defaultValue` 为字符串数组
 */
export type MultiSelectProps = BaseSelectProps & ControlledValueProps<string[], SelectChangeDetails> & ControlledOpenProps<DropdownOpenChangeDetails> & {
    multiple: true;
};

// 组件 Props 的联合类型：单选或多选
export type SelectProps = SingleSelectProps | MultiSelectProps;

export interface SelectChangeDetails {
    reason: 'select' | 'deselect' | 'clear' | 'remove';
    options: readonly SelectOption[];
    option?: SelectOption;
    /** 由用户交互触发时保留原事件；自定义标签也可主动调用无事件的关闭命令。 */
    event?: DOMEvent<HTMLElement>;
}

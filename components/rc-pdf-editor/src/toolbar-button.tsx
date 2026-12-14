import Button, { type ButtonNativeProps } from '@crab-dev/rc-button';
import Tooltip from '@crab-dev/rc-tooltip';
import { cx } from '@crab-dev/css';
import { bind, type Mountable } from '@crab-dev/aot-dom';
import PdfIcon, { type PdfIconName } from './icon.js';
import { iconStyle, toolbarButtonStyle } from './styles.js';

interface ToolbarButtonProps extends Partial<Pick<ButtonNativeProps, 'id' | 'aria-controls' | 'aria-expanded'>> {
    label: string;
    icon: PdfIconName | Mountable;
    disabled?: boolean;
    danger?: boolean;
    className?: string;
    appearance?: 'text' | 'primary' | 'tonal';
    selected?: boolean;
    selectedIcon?: PdfIconName;
    tooltip?: string;
    tooltipPlacement?: 'top' | 'bottom';
    onClick: ButtonNativeProps['onClick'];
}

export default function ToolbarButton({ label, icon, disabled, danger, className, appearance = 'text', selected, selectedIcon, tooltip, tooltipPlacement = 'bottom', onClick, ...attributes }: ToolbarButtonProps) {
    const displayedIcon = () => selected && selectedIcon ? selectedIcon : icon;
    // 只有图标本身改变时才替换 SVG，绘制和提交中的状态更新沿用现有节点。
    const iconContent = bind(() => {
        const value = displayedIcon();
        return typeof value === 'string' ? <PdfIcon name={value} /> : <span className={iconStyle} aria-hidden="true">{value}</span>;
    }, () => [displayedIcon()]);
    return <Tooltip title={tooltip ?? label} placement={tooltipPlacement} arrow={false}>
        <Button {...attributes} aria-label={label} aria-pressed={selected} isSelected={appearance === 'tonal' ? selected : undefined}
            shape={"circle"} size="s" appearance={selected ? 'tonal' : appearance} icon={iconContent}
            className={cx(toolbarButtonStyle, className)} disabled={disabled} danger={danger} onClick={onClick} />
    </Tooltip>;
}

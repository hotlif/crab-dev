import Icon, { CalendarIcon, type GlyphProps, type IconProps } from '../index.js';

export function checkIconTypes() {
    const common: GlyphProps = { size: '1.2em', label: '日期', strokeWidth: 2 };
    const named = <CalendarIcon {...common} />;
    const options: IconProps = { ...common, path: 'M2 2h20v20H2Z', filled: true };
    const custom = <Icon {...options} />;
    // @ts-expect-error 自定义图形必须给出路径数据。
    const missingPath = <Icon label="日期" />;
    // @ts-expect-error 具名图标不接受替换路径。
    const wrongPath = <CalendarIcon path="M0 0Z" />;
    // @ts-expect-error 图标只负责绘制，交互交给有名称的按钮。
    const wrongHandler = <CalendarIcon onClick={() => undefined} />;
    return { named, custom, missingPath, wrongPath, wrongHandler };
}

export const meta = {
    title: '图标库',
    description: '输入中文用途或英文名称，找到可以直接导入的组件名。',
};

import { useState } from '@crab-dev/aot-dom';
import { css } from '@crab-dev/css';
import LineEdit from '@crab-dev/rc-line-edit';
import token from '@crab-dev/rc-token-semantic';
import * as icons from '../../src/index.js';

// 只有展示完整目录的页面需要引入全部图标。
const labels = {
    SearchIcon: '搜索',
    UploadIcon: '上传',
    DownloadIcon: '下载',
    FileIcon: '文件',
    FolderIcon: '文件夹',
    ImageIcon: '图片',
    TrashIcon: '删除',
    EyeIcon: '查看',
    CopyIcon: '复制',
    EditIcon: '编辑',
    CalendarIcon: '日历',
    ClockIcon: '时间',
    PlayIcon: '播放继续',
    PauseIcon: '暂停',
    RetryIcon: '重试',
    CheckIcon: '勾选完成',
    CloseIcon: '关闭',
    PlusIcon: '添加',
    MinusIcon: '减少',
    ArrowUpIcon: '向上',
    ArrowRightIcon: '向右',
    ArrowDownIcon: '向下',
    ArrowLeftIcon: '向左',
    ChevronUpIcon: '收起',
    ChevronRightIcon: '下一项',
    ChevronDownIcon: '展开',
    ChevronLeftIcon: '上一项',
    HomeIcon: '首页',
    MenuIcon: '菜单',
    MoreIcon: '更多',
    UserIcon: '用户',
    FilterIcon: '筛选',
    SortIcon: '排序',
    LinkIcon: '链接',
    SettingsIcon: '设置',
    StarIcon: '收藏',
    SuccessIcon: '成功',
    InfoIcon: '信息',
    WarningIcon: '警告',
    ErrorIcon: '错误',
};

const catalog = (Object.keys(labels) as (keyof typeof labels)[]).map(name => ({
    name,
    Glyph: icons[name],
    search: name.toLowerCase() + ' ' + labels[name],
}));

const grid = css`
    margin: 0;
    padding: 0;
    list-style: none;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 8rem), 1fr));
    gap: ${token.space['component-gap']};
    & > li:not([hidden]) {
        display: grid;
        place-items: center;
        gap: ${token.space['component-gap']};
        padding: ${token.space['stack-gap']} ${token.space['inline-gap']};
        border-radius: ${token.shape.card};
        background: ${token.color.surface.container};
    }
    & code {
        font-size: ${token.typography.caption['font-size']};
        color: ${token.color.text.secondary};
        overflow-wrap: anywhere;
        user-select: all;
    }
`;

export default function Gallery() {
    const [query, setQuery] = useState('');
    const status = () => {
        const count = catalog.reduce((total, item) => total + Number(item.search.includes(query)), 0);
        return count ? `共 ${count} 个图标` : '没有匹配的图标，请更换关键词。';
    };

    return (
        <div className={css`
            display: grid;
            width: 100%;
            min-width: 0;
            gap: ${token.space['stack-gap']};
        `}>
            <LineEdit aria-label="筛选图标" placeholder="查找，如上传或 Search"
                prefix={<icons.SearchIcon />} allowClear onValueChange={value => setQuery(value.trim().toLowerCase())} />
            <span role="status" className={css`color:${token.color.text.secondary};`}>
                {status}
            </span>
            <ul className={grid}>
                {catalog.map(({ name, Glyph, search }) => (
                    <li key={name} hidden={!search.includes(query)}>
                        <Glyph size={24} />
                        <code>{name}</code>
                    </li>
                ))}
            </ul>
        </div>
    );
}

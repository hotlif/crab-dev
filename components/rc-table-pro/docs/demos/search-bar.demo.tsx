import DataType, { type DataTypeItem } from '@crab-dev/rc-data-type';
import LineEdit from '@crab-dev/rc-line-edit';
export const meta = {
    title: "全局关键字搜索 · 馆藏目录",
    description: "搜索「海岸」或「缺货」，在 10,000 条馆藏中切换匹配项。getSearchText 让库存和分类也能按显示文字检索。",
};

import { css } from "@crab-dev/css";
import token from '@crab-dev/rc-token-semantic';
import TablePro, { useTableDataSource } from "@crab-dev/rc-table-pro";
import type { ProtocolColumnType } from "@crab-dev/rc-table-pro";
import type { Row } from "@crab-dev/rc-table";

interface BookRow extends Row {
    dataRef: {
        accession:      string;
        title:     string;
        author:    string;
        category:  "fiction" | "tech" | "history" | "science" | "art";
        publisher: string;
        year:      number;
        price:     number;
        inStock:   boolean;
    };
}

const CATEGORY_LABEL: Record<string, string> = {
    fiction:  "小说",
    tech:     "技术",
    history:  "历史",
    science:  "科学",
    art:      "艺术",
};

const CATEGORIES = ["fiction", "tech", "history", "science", "art"] as const;
const AUTHORS    = ["张伟", "李静", "王芳", "陈刚", "刘洋", "赵磊", "孙丽", "周军"];
const titles = [
    ['海岸来信', '北城旧事'], ['云端服务设计', '数据仓库实践'], ['古港商路', '城池变迁'],
    ['海岸生态观察', '星空测绘'], ['水彩入门', '版画技法'],
];
const publishers = ['青岚文艺', '远景科技', '文津史学', '自然探索', '新岸美术'];

const ALL_ROWS: BookRow[] = Array.from({ length: 10_000 }, (_, i) => {
    const group = i % CATEGORIES.length;
    const edition = Math.floor(i / 10) % 4;
    return {
        id: String(i + 1),
        dataRef: {
            accession: 'BK-' + String(i + 1).padStart(6, '0'),
            title: titles[group][Math.floor(i / 5) % 2] + '（第' + (edition + 1) + '版）',
            author: AUTHORS[i % 10 % AUTHORS.length],
            category: CATEGORIES[group],
            publisher: publishers[group] + '出版社',
            year: 2017 + 2 * edition,
            price: 29.9 + group * 5 + edition * 3,
            inStock: i % 3 !== 2,
        },
    };
});

const COLUMNS: ProtocolColumnType[] = [
    { name: "$.accession",      title: "馆藏编号",      dataType: "text",     width: 200, fixed: "left" },
    { name: "$.title",     title: "书名",      dataType: "text",     width: 240 },
    { name: "$.author",    title: "作者",      dataType: "text",     width: 100 },
    { name: "$.category",  title: "分类",      dataType: "category", width: 90  },
    { name: "$.publisher", title: "出版社",    dataType: "text",     width: 180 },
    { name: "$.year",      title: "出版年",    dataType: "number",   width: 80, align: "right" },
    { name: "$.price",     title: "定价（元）", dataType: "number",   width: 100, align: "right" },
    { name: "$.inStock",   title: "库存",      dataType: "stock",    width: 80  },
];

const inStockStyle = css`color: ${token.color.feedback.success.text};`;
const outOfStockStyle = css`color: ${token.color.feedback.error.text};`;

const dataTypes: DataTypeItem<BookRow>[] = [
    {
        name: "category",
        editor: LineEdit,
        extensions: {
            table: {
                render: ({ row, column }) => {
                    const field = String(column.name).replace(/^\$\./, "") as keyof BookRow["dataRef"];
                    const s = String((row as BookRow).dataRef[field] ?? "");
                    return CATEGORY_LABEL[s] ?? s;
                },
                getSearchText: (row) => {
                    const s = String((row as BookRow).dataRef.category ?? "");
                    return `${s} ${CATEGORY_LABEL[s] ?? ""}`;
                },
            },
        },
    },
    {
        name: "stock",
        editor: LineEdit,
        extensions: {
            table: {
                render: ({ row, column }) => {
                    const field = String(column.name).replace(/^\$\./, "") as keyof BookRow["dataRef"];
                    const inStock = Boolean((row as BookRow).dataRef[field]);
                    return (
                        <span className={inStock ? inStockStyle : outOfStockStyle}>
                            {inStock ? "有货" : "缺货"}
                        </span>
                    );
                },
                getSearchText: (row) => ((row as BookRow).dataRef.inStock ? "有货" : "缺货"),
            },
        },
    },
];

const loadColumns = (): Promise<ProtocolColumnType[]> =>
    new Promise((resolve) => setTimeout(() => resolve(COLUMNS), 150));

const loadRows = (): Promise<BookRow[]> =>
    new Promise((resolve) => setTimeout(() => resolve(ALL_ROWS), 200));

const containerStyle = css`
    width: 100%;
    height: 440px;
`;

const SearchBarDemo = () => {
    const dataSource = useTableDataSource(loadRows);
    return (
        <DataType types={dataTypes}>
            <TablePro<BookRow>
                className={containerStyle}
                columns={loadColumns}
                dataSource={dataSource}
                showSearchBar
            />
        </DataType>
    );
};

export default SearchBarDemo;

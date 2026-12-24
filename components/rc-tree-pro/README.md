# @crab-dev/rc-tree-pro

TreePro 使用虚拟滚动展示层级数据。通过 tree 控制交互，通过 dataSource 请求和保存记录。

```tsx
import TreePro, { useTreePro, useTreeDataSource, type TreeRecord } from '@crab-dev/rc-tree-pro';

async function read(url: string, signal: AbortSignal): Promise<TreeRecord[]> {
    const response = await fetch(url, { signal });
    if (!response.ok) throw new Error('目录请求失败');
    return response.json();
}

export default function Directory() {
    const tree = useTreePro();
    const source = useTreeDataSource<TreeRecord>({
        query: (parent, signal) => read(parent == null ? '/api/departments' :
            '/api/departments?parent=' + encodeURIComponent(parent), signal),
        search: (term, signal) => read('/api/departments/search?q=' + encodeURIComponent(term), signal),
        async move(change, signal) {
            const response = await fetch('/api/departments/move', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(change), signal,
            });
            if (!response.ok) throw new Error('排序未保存');
        },
    });
    return <TreePro tree={tree} dataSource={source} draggable searchPlaceholder="搜索部门" />;
}
```

query 每次返回直接子级，目录标记 hasChildren。search 返回命中项及所有祖先。move 按 id、targetId、position 和 parentId 保存顺序。

[API](docs/index.mdx) · [通讯录](docs/demos/basic.demo.tsx) · [商城导航](docs/demos/sort.demo.tsx) · [权限](docs/demos/permissions.demo.tsx) · [草稿编辑](docs/demos/editor.demo.tsx)

import DataType, { useDataTypes } from '../../src/index.js';

export const meta = {
    title: '读取注册项',
    description: '在子组件中按类型名称查找已注册的编辑器。',
};

function TextEditor() {
    return <span>文本编辑器</span>;
}

function Field({ name, label }: { name: string; label: string }) {
    const types = useDataTypes();
    return <output>{types.get(name)?.editor === TextEditor ? '已注册' : '未注册'}{label}</output>;
}

export default function Example() {
    return <DataType types={[{ name: 'text', editor: TextEditor }]}>
        <p><Field name="text" label="文本编辑器" /></p>
        <p><Field name="date" label="日期编辑器" /></p>
    </DataType>;
}

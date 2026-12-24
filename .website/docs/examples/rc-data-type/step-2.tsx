import DataType, { useDataTypes } from '@crab-dev/rc-data-type';
import LineEdit from '@crab-dev/rc-line-edit';

function Field() {
    const types = useDataTypes();
    return <output>{types.get('text')?.editor === LineEdit ? '已注册文本框' : '未注册'}</output>;
}

export default function Example() {
    return <DataType types={[{ name: 'text', editor: LineEdit }]}><Field /></DataType>;
}

import DataType, { useDataTypes } from '@crab-dev/rc-data-type';
import LineEdit from '@crab-dev/rc-line-edit';

function Field() {
    const types = useDataTypes();
    return <output>{types.get('text')?.name}</output>;
}

export default function Example() {
    return <DataType types={[{ name: 'text', editor: LineEdit }]}><Field /></DataType>;
}

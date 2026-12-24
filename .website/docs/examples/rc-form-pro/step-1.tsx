import DataType from '@crab-dev/rc-data-type';
import LineEdit from '@crab-dev/rc-line-edit';
import FormPro from '@crab-dev/rc-form-pro';

export default function Example() {
    return <DataType types={[{ name: 'text', editor: LineEdit }]}>
        <FormPro fields={[
            { name: 'technician', label: '维修负责人', dataType: 'text' },
            { name: 'extension', label: '联系分机', dataType: 'text', props: { inputMode: 'numeric' } },
        ]} />
    </DataType>;
}

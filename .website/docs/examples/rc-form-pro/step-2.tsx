import Button from '@crab-dev/rc-button';
import DataType from '@crab-dev/rc-data-type';
import LineEdit from '@crab-dev/rc-line-edit';
import FormPro, { useFormPro } from '@crab-dev/rc-form-pro';

export default function Example() {
    const form = useFormPro({ technician: '林嘉宁', extension: '6218' });
    return <DataType types={[{ name: 'text', editor: LineEdit }]}>
        <FormPro form={form} columns={2}
            fields={[
                { name: 'technician', label: '维修负责人', dataType: 'text', required: true },
                { name: 'extension', label: '联系分机', dataType: 'text', props: { inputMode: 'numeric' } },
            ]} />
        <Button onClick={() => void form.submit()}>保存</Button>
        <Button onClick={form.reset}>重置</Button>
    </DataType>;
}

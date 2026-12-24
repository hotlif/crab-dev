import { useCell } from '@crab-dev/aot-dom';
import { css } from '@crab-dev/css';
import DataType from '@crab-dev/rc-data-type';
import LineEdit from '@crab-dev/rc-line-edit';
import Button from '@crab-dev/rc-button';
import FormPro, { useFormPro, type FormField } from '@crab-dev/rc-form-pro';

export const meta = {
    title: '异步加载业务字段',
    description: '模拟按配送方式请求字段配置。切换模板后保留两种方式已填的内容，校验只检查当前模板。',
};

const panel = css`
    width: 100%;
    min-width: 0;
    & > footer { display: flex; flex-wrap: wrap; gap: 8px; padding: 8px 10px; }
    & > output { display: block; padding: 6px 10px; overflow-wrap: anywhere; }
`;

type Order = { customer: string; store: string; address: string };
function template(pickup: boolean) {
    return async (signal: AbortSignal): Promise<FormField<Order>[]> => {
        await new Promise(resolve => setTimeout(resolve, 260));
        signal.throwIfAborted();
        return [
            { name: 'customer', label: '客户姓名', dataType: 'text', required: true },
            pickup ? { name: 'store', label: '自提门店', dataType: 'text', required: true }
                : { name: 'address', label: '送达地址', dataType: 'text', required: true },
        ];
    };
}
const deliveryFields = template(false);
const pickupFields = template(true);

export default function Demo() {
    const [pickup, setPickup] = useCell(false);
    const [message, show] = useCell('');
    const form = useFormPro({ customer: '林若晨', store: '宁波东部新城店', address: '' });
    function changeTemplate() {
        show('');
        setPickup(!pickup());
    }
    async function check() {
        const ok = await form.validate();
        show(ok ? '当前模板资料齐全' : '请等待模板加载并补齐必填项');
    }
    return <DataType types={[{ name: 'text', editor: LineEdit }]}>
        <section className={panel}>
            <FormPro form={form} fields={pickup() ? pickupFields : deliveryFields} />
            <footer>
                <Button appearance="primary" onClick={changeTemplate}>切换配送模板</Button>
                <Button appearance="outlined" onClick={check}>检查资料</Button>
            </footer>
            <output>{(pickup() ? '门店自提' : '同城配送') + '　' + message()}</output>
        </section>
    </DataType>;
}

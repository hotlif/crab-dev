import { useState } from "@crab-dev/aot-dom";
import { expect, it } from '@crab-dev/wake/test';
import { fireEvent, render } from '@crab-dev/wake/test/dom';
import DataType, { useDataTypes } from '../index.js';

const Text = () => <span>text</span>;
const Price = () => <span>price</span>;

function Probe() {
    const types = useDataTypes();
    return <span>{types.get('item')?.editor === Price ? 'price' : types.get('item') ? 'text' : 'none'}</span>;
}

it('scopes editors to descendants and restores the outer registry for siblings', async () => {
    const view = await render(<div>
        <Probe />
        <DataType types={[{ name: 'item', editor: Text }]}>
            <DataType types={[{ name: 'item', editor: Price }]}><Probe /></DataType>
            <Probe />
        </DataType>
    </div>);
    expect(view.container.textContent).toBe('nonepricetext');
});

it('refreshes inherited entries when the parent replaces its types', async () => {
    function App() {
        const [price, setPrice] = useState(false);
        return <DataType types={[{ name: 'item', editor: price ? Price : Text }]}>
            <button onClick={() => setPrice(true)}>change</button>
            <DataType types={[]}><Probe /></DataType>
        </DataType>;
    }
    const view = await render(<App />);
    expect(view.container.textContent).toBe('changetext');
    await fireEvent.click(view.container.querySelector('button')!);
    expect(view.container.textContent).toBe('changeprice');
});

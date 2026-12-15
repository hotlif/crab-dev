import { useState } from '@crab-dev/aot-dom';
import Button from '@crab-dev/rc-button';
import { useControllableOpen } from '../../src/index.js';

export const meta = {
    title: "useControllableOpen 展开与收起",
    description: "切换配送说明，观察展开状态和最近一次操作的来源。",
};

export default function Demo() {
    const [reason, setReason] = useState('尚未操作');
    const [open, setOpen] = useControllableOpen({
        defaultOpen: false,
        onOpenChange: (_, details) => setReason(details.reason),
    });

    return (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center" }}>
            <Button type="button" size="s" aria-expanded={open} onClick={event => setOpen(!open, { reason: 'trigger', event })}>
                {open ? '收起说明' : '配送说明'}
            </Button>
            <output>操作来源 {reason}</output>
            {open && <p>工作日 16 点前下单，当天发货。</p>}
        </div>
    );
}

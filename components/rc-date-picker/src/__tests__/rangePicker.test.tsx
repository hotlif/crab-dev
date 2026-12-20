import { flushSync } from '@crab-dev/aot-dom';
import { describe, expect, it, mock } from '@crab-dev/wake/test';
import { fireEvent, render, renderComponent, screen } from '@crab-dev/wake/test/dom';
import RangePicker, { type RangePickerValue } from '../rangePicker/rangePicker.js';
import { enterTime } from './timePicker-test-helpers.js';
import type { PickerValueChangeDetails } from '../types.js';

const day = (date: string) => Temporal.ZonedDateTime.from(`${date}T00:00[UTC]`);
const initial: RangePickerValue = [day('2026-12-21'), day('2026-12-24')];
function button(name: string) {
    const control = screen.queryByRole('button', { name });
    if (!control) throw new Error(`Missing ${name} from ${document.querySelector('[role=dialog]')?.textContent}`);
    return control as HTMLButtonElement;
}
const field = () => document.querySelector<HTMLInputElement>('input[aria-haspopup=dialog]')!;
function timeField(name: string) {
    return screen.getByRole('textbox', { name }) as HTMLInputElement;
}
const change = () => mock.fn<(value: RangePickerValue | null, details: PickerValueChangeDetails) => void>();

describe('RangePicker', () => {
    it('previews two adjacent months and commits a reversed interval only after confirmation', async () => {
        const changed = change();
        await render(<RangePicker timeZone="UTC" defaultOpen defaultValue={initial} onValueChange={changed} />);
        await fireEvent.click(button('2027-01-03'));
        expect(button('确定').disabled).toBe(true);
        flushSync(() => button('2026-12-30').dispatchEvent(new PointerEvent('pointerover', { bubbles: true })));
        expect(button('2026-12-31').hasAttribute('data-in-range')).toBe(true);
        expect(button('2026-12-29').hasAttribute('data-in-range')).toBe(false);
        expect(button('2026-12-31').getAttribute('aria-pressed')).toBe('false');
        await fireEvent.click(button('2026-12-30'));
        expect(field().value).toBe('2026-12-21 – 2026-12-24');
        expect(changed).not.toHaveBeenCalled();
        expect(button('确定').disabled).toBe(false);
        expect(button('2026-12-30').getAttribute('aria-pressed')).toBe('true');
        await fireEvent.click(button('确定'));
        expect(changed).toHaveBeenCalledTimes(1);
        expect(changed.calls.calls[0][0]?.[0].day).toBe(30);
        expect(field().value).toBe('2026-12-30 – 2027-01-03');
        expect(changed.calls.calls[0][1].reason).toBe('confirm');
        expect(changed.calls.calls[0][1].event?.type).toBe('click');
        expect(document.activeElement).toBe(field());
    });

    it('selects the last seven local days and cancels edits on a quick reopen', async () => {
        const changed = change();
        const today = Temporal.Now.zonedDateTimeISO('Asia/Shanghai').toPlainDate();
        await render(<RangePicker timeZone="Asia/Shanghai" onValueChange={changed} />);
        await fireEvent.click(field());
        await fireEvent.click(button('近 7 天'));
        expect(field().value).toBe('');
        await fireEvent.click(button('取消'));
        expect(changed).not.toHaveBeenCalled();
        await fireEvent.click(field());
        expect(button('确定').disabled).toBe(true);
        await fireEvent.click(button('近 7 天'));
        await fireEvent.click(button('确定'));
        expect(field().value).toBe(`${today.subtract({ days: 6 })} – ${today}`);
        expect(changed.calls.calls[0][0]?.[0].hour).toBe(0);
        expect(changed.calls.calls[0][0]?.[1].timeZoneId).toBe('Asia/Shanghai');
        flushSync(() => field().dispatchEvent(new PointerEvent('pointerover', { bubbles: true })));
        await fireEvent.click(button('清除日期'));
        expect(field().value).toBe('');
        expect(changed.calls.calls[1][1].reason).toBe('clear');
        expect(document.activeElement).toBe(field());
        expect(field().getAttribute('data-expanded')).toBe('false');
    });

    it('rejects out-of-bounds presets and retains a controlled value', async () => {
        const changed = change();
        const period = { start: day('2026-12-01'), end: day('2027-01-05') };
        const presets = [
            { label: 'This week', value: () => [day('2026-12-28'), day('2027-01-03')] as const },
            { label: 'Next week', value: [day('2027-01-04'), day('2027-01-10')] as const },
        ];
        await render(<RangePicker timeZone="UTC" locale="en-US" defaultOpen value={initial}
            presets={presets} range={period} onValueChange={changed} />);
        expect(button('Previous month').disabled).toBe(true);
        expect(button('2027-01-05').disabled).toBe(false);
        expect(button('2027-01-06').disabled).toBe(true);
        expect(button('Next week').disabled).toBe(true);
        await fireEvent.click(button('This week'));
        await fireEvent.click(button('Confirm'));
        expect(changed.calls.calls[0][0]?.[1].day).toBe(3);
        expect(field().value).toBe('2026-12-21 – 2026-12-24');
    });

    it('navigates from the field across months and years without changing the value on Escape', async () => {
        const changed = change();
        await render(<RangePicker defaultValue={initial} timeZone="UTC" defaultOpen onValueChange={changed} />);
        await fireEvent.keyDown(field(), { key: 'ArrowDown' });
        expect(document.activeElement).toBe(button('2026-12-21'));
        await fireEvent.keyDown(button('2026-12-21'), { key: 'End' });
        expect(document.activeElement).toBe(button('2026-12-31'));
        await fireEvent.click(button('2026-12-31'));
        await fireEvent.keyDown(button('2026-12-31'), { key: 'ArrowRight' });
        expect(document.activeElement).toBe(button('2027-01-01'));
        await fireEvent.keyDown(button('2027-01-01'), { key: 'PageDown' });
        expect(document.activeElement).toBe(button('2027-02-01'));
        await fireEvent.keyDown(button('2027-02-01'), { key: 'ArrowUp' });
        expect(document.activeElement).toBe(button('2027-01-25'));
        await fireEvent.keyDown(button('2027-01-25'), { key: 'Escape' });
        expect(document.activeElement).toBe(field());
        expect(field().getAttribute('data-expanded')).toBe('false');
        expect(changed).not.toHaveBeenCalled();
    });

    it('does not lose the cursor at a date boundary or when moving to the previous year', async () => {
        const start = day('2026-12-21');
        await render(<RangePicker defaultOpen defaultValue={initial} timeZone="UTC" range={{ start }} />);
        await fireEvent.keyDown(field(), { key: 'Enter' });
        await fireEvent.keyDown(button('2026-12-21'), { key: 'ArrowLeft' });
        expect(document.activeElement).toBe(button('2026-12-21'));
        await fireEvent.keyDown(button('2026-12-21'), { key: 'PageDown', shiftKey: true });
        expect(document.activeElement).toBe(button('2027-12-21'));
        await fireEvent.keyDown(button('2027-12-21'), { key: 'PageUp', shiftKey: true });
        expect(document.activeElement).toBe(button('2026-12-21'));
        await fireEvent.click(button('下个月'));
        await fireEvent.click(button('上个月'));
        expect(button('2026-12-21').tabIndex).toBe(0);
    });

    it('keeps both calendars adjacent to a business month independent of the runtime clock', async () => {
        const leap = [day('2024-02-27'), day('2024-02-29')] as const;
        const view = await renderComponent(RangePicker, { open: true, defaultValue: leap, timeZone: "UTC" });
        expect(button('2024-03-01').disabled).toBe(false);
        await fireEvent.click(button('下个月'));
        expect(button('2024-04-01').disabled).toBe(false);
        expect(screen.queryByRole('button', { name: '2024-02-28' })).toBeNull();
        await view.updateProps({ open: true, defaultValue: leap, timeZone: 'UTC', range: { end: day('2024-03-30') } });
        expect(button('2024-04-01').disabled).toBe(true);
    });

    it('edits a 24-hour draft in place and announces both dates and times without committing', async () => {
        const start = day('2026-12-31').withPlainTime('22:30');
        const changed = change();
        await render(<RangePicker defaultOpen showTime timeZone="UTC" defaultValue={[start, start.add({ hours: 4 })]} onValueChange={changed} />);
        const hour = timeField('开始时间 小时');
        const minute = timeField('结束时间 分钟');
        expect(hour.value).toBe('22');
        expect(timeField('结束时间 小时').value).toBe('02');
        expect(minute.inputMode).toBe('numeric');
        await fireEvent.keyDown(hour, { key: 'ArrowDown' });
        await fireEvent.keyDown(minute, { key: 'ArrowUp' });
        expect(screen.getByText('2026-12-31 21:30 – 2027-01-01 02:31')).toBeTruthy();
        expect(field().value).toBe('2026-12-31 22:30 – 2027-01-01 02:30');
        await enterTime(hour, '24');
        expect(hour.getAttribute('aria-invalid')).toBe('true');
        expect(button('确定').disabled).toBe(true);
        await fireEvent.click(button('取消'));
        await fireEvent.click(field());
        expect(timeField('开始时间 小时').value).toBe('22');
        expect(button('确定').disabled).toBe(false);
        expect(changed).not.toHaveBeenCalled();
    });

    it('resets invalid minutes on a preset and keeps the 24-hour cycle in English', async () => {
        await render(<RangePicker defaultOpen showTime locale="en-US" timeZone="UTC" defaultValue={initial} />);
        const minute = timeField('End time minute');
        await enterTime(minute, '60');
        expect(button('Confirm').disabled).toBe(true);
        await fireEvent.click(button('Last 7 days'));
        expect(timeField('End time hour').value).toBe('23');
        expect(timeField('End time minute').value).toBe('59');
        expect(button('Confirm').disabled).toBe(false);
    });

    it('rejects invalid same-day times and preserves the unedited endpoint precision', async () => {
        const changed = change();
        const start = Temporal.ZonedDateTime.from('2026-02-14T12:41:14.987654321[UTC]');
        await render(<RangePicker defaultOpen showTime timeZone="UTC"
            defaultValue={[start, start.add({ hours: 1 })]} onValueChange={changed} />);
        const hour = timeField('结束时间 小时');
        const minute = timeField('结束时间 分钟');
        await enterTime(hour, '11');
        await enterTime(minute, '10');
        expect(button('确定').disabled).toBe(true);
        await enterTime(hour, '');
        expect(button('确定').disabled).toBe(true);
        await enterTime(hour, '15');
        await enterTime(minute, '35');
        await fireEvent.click(button('确定'));
        expect(changed.calls.calls[0][0]?.[0].epochNanoseconds).toBe(start.epochNanoseconds);
        expect(changed.calls.calls[0][0]?.[1].hour).toBe(15);
        expect(changed.calls.calls[0][0]?.[1].second).toBe(0);
        expect(field().value).toBe('2026-02-14 12:41 – 2026-02-14 15:35');
    });

    it('prevents a nonexistent clock time from silently moving through a DST gap', async () => {
        const start = Temporal.ZonedDateTime.from('2026-03-08T00:00[America/New_York]');
        await render(<RangePicker defaultOpen showTime timeZone="America/New_York"
            defaultValue={[start, start.add({ days: 1 })]} presets={[]} />);
        const hour = timeField('开始时间 小时');
        await enterTime(hour, '02');
        await enterTime(timeField('开始时间 分钟'), '30');
        expect(button('确定').disabled).toBe(true);
        await enterTime(hour, '03');
        expect(button('确定').disabled).toBe(false);
        expect(screen.queryByRole('button', { name: '今天' })).toBeNull();
    });

    it('evaluates a dynamic preset once per open and keeps day nodes stable on preview', async () => {
        const resolve = mock.fn(() => initial);
        await render(<RangePicker defaultOpen timeZone="UTC" defaultValue={initial}
            presets={[{ label: '动态区间', value: resolve }]} />);
        expect(resolve).toHaveBeenCalledTimes(1);
        const first = button('2026-12-01');
        await fireEvent.click(first);
        flushSync(() => button('2026-12-02').dispatchEvent(new PointerEvent('pointerover', { bubbles: true })));
        expect(first).toBe(button('2026-12-01'));
        expect(resolve).toHaveBeenCalledTimes(1);
        await fireEvent.click(button('取消'));
        await fireEvent.click(field());
        expect(resolve).toHaveBeenCalledTimes(2);
    });

    it('keeps disabled fields closed even with a forced open state and nonempty formatter', async () => {
        await render(<RangePicker value={null} disabled open renderDisplayString={() => '未选择'} />);
        expect(field().value).toBe('未选择');
        expect(field().disabled).toBe(true);
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(screen.queryByRole('button', { name: '清除日期' })).toBeNull();
    });
});

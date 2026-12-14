import type { Ref } from '@crab-dev/aot-dom';
import Button from '../button.js';

const elementRef = <T,>(): Ref<T | null> => ({ current: null });

export function checkButtonTypes() {
    const link = <Button href='/report' ref={elementRef<HTMLAnchorElement>()} download onClick={e => { e.currentTarget.href = '/report'; }}>Report</Button>;
    const button = <Button ref={elementRef<HTMLButtonElement>()} onClick={e => { e.currentTarget.disabled = true; }}>Save</Button>;
    // @ts-expect-error 链接 ref 必须对应 HTMLAnchorElement。
    const wrongRef = <Button href='/report' ref={elementRef<HTMLButtonElement>()}>Report</Button>;
    // @ts-expect-error 原生按钮不支持 download。
    const wrongAttribute = <Button download>Report</Button>;
    return { link, button, wrongRef, wrongAttribute };
}

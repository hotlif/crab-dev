import { expect, it } from '@crab-dev/wake/test';
import { scan } from '../scan.js';

function highlights(code: string) {
    const result: string[] = [];
    scan(code, (kind, start, end) => result.push(kind + ':' + code.slice(start, end)));
    return result;
}

it('separates module and control keywords from declarations and language literals', () => {
    expect(highlights("import Card from 'card'; export const open = false; if (true) return null;")).toEqual([
        'control:import', 'type:Card', 'control:from', "string:'card'", 'control:export',
        'keyword:const', 'variable:open', 'literal:false', 'control:if', 'literal:true', 'control:return', 'literal:null',
    ]);
});

it('identifies AOT DOM bindings and event handlers inside TSX', () => {
    expect(highlights('const label = bind(() => count); return <button ref={ref} onClick={inc}>{label()}</button>')).toEqual([
        'keyword:const', 'variable:label', 'aot:bind', 'keyword:=>', 'variable:count', 'control:return', 'tag:button',
        'aot-attribute:ref', 'variable:ref', 'event:onClick', 'variable:inc', 'function:label', 'tag:button',
    ]);
});

it('follows identifiers through calls, tagged templates and JSX without coloring prose', () => {
    const code = 'const style = css`width: ${token.size[64]}`; function Demo() { return <Card title={label}><p>{format (value)} 次</p></Card> }';
    expect(highlights(code)).toEqual([
        'keyword:const', 'variable:style', 'function:css', 'string:`width: ', 'variable:token', 'variable:size', 'number:64', 'string:`',
        'keyword:function', 'function:Demo', 'control:return', 'component:Card', 'attribute:title', 'variable:label',
        'tag:p', 'function:format', 'variable:value', 'tag:p', 'component:Card',
    ]);
});

it('recognizes arrow function names without treating plain assignments as functions', () => {
    expect(highlights('const BasicDemo = () => <Card />; const inc = value => value + 1; const count = (n + 1);')).toEqual([
        'keyword:const', 'function:BasicDemo', 'keyword:=>', 'component:Card',
        'keyword:const', 'function:inc', 'variable:value', 'keyword:=>', 'variable:value', 'number:1',
        'keyword:const', 'variable:count', 'variable:n', 'number:1',
    ]);
});

it('keeps type arguments and comparisons in code before a JSX expression', () => {
    expect(highlights('type Row = { id: number }; const first = <T,>(x: T) => useState<T>(x); if (a < b) return <Row id={2} />')).toEqual([
        'keyword:type', 'type:Row', 'variable:id', 'type:number', 'keyword:const', 'variable:first', 'type:T', 'variable:x', 'type:T',
        'keyword:=>', 'aot:useState', 'type:T', 'variable:x', 'control:if', 'variable:a', 'variable:b', 'control:return', 'component:Row', 'attribute:id', 'number:2',
    ]);
});

it('preserves lexical boundaries across nested JSX, template substitutions, strings, comments and regex', () => {
    const code = [
        '/* <fake/> */ const ok = /[}<]/g.test(input) && n / 2;',
        'return <><Box title=">" {...props}>class {ok ? <i>{`x ${format({ k: \'<\' })}!`}</i> : null}</Box></>; // <end>',
    ].join('\n');
    expect(highlights(code)).toEqual([
        'comment:/* <fake/> */', 'keyword:const', 'variable:ok', 'regex:/[}<]/g', 'function:test', 'variable:input', 'variable:n', 'number:2',
        'control:return', 'component:Box', 'attribute:title', 'string:">"', 'variable:props', 'variable:ok', 'tag:i',
        'string:`x ', 'function:format', 'variable:k', "string:'<'", 'string:!`', 'tag:i', 'literal:null', 'component:Box', 'comment:// <end>',
    ]);
});

it('resumes reading event props after type arguments on a generic component', () => {
    expect(highlights('<TablePro<Array<OrderRow>> rows={items} onRowClick={select} />')).toEqual([
        'component:TablePro', 'type:Array', 'type:OrderRow', 'attribute:rows', 'variable:items', 'event:onRowClick', 'variable:select',
    ]);
});

it('distinguishes AOT DOM list keys, refs and captured events from ordinary props', () => {
    expect(highlights('rows.map(row => <Item key={row.id} ref={save} data-key="x" onClickCapture={select} />)')).toEqual([
        'variable:rows', 'function:map', 'variable:row', 'keyword:=>', 'component:Item', 'aot-attribute:key', 'variable:row', 'variable:id',
        'aot-attribute:ref', 'variable:save', 'attribute:data-key', 'string:"x"', 'event:onClickCapture', 'variable:select',
    ]);
});

it('consumes an unfinished regex class once and resumes on the next line', () => {
    for (const size of [8, 4096]) {
        const incomplete = '/['.repeat(size);
        expect(highlights(incomplete + '\nreturn <Card />')).toEqual([
            'regex:' + incomplete, 'control:return', 'component:Card',
        ]);
    }
});

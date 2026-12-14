import CodeHighlight from '@crab-dev/rc-code-highlight';

export const meta = {
    title: '计数器源码',
    description: '阅读状态的初始值和点击事件，切换明暗模式比较配色。',
};

const source = [
    "import { useState } from '@crab-dev/aot-dom';",
    '',
    'export function Counter() {',
    '    const [count, setCount] = useState<number>(0);',
    '    return (',
    '        <button onClick={() => setCount(count + 1)}>',
    '            已点击 {count} 次',
    '        </button>',
    '    );',
    '}',
].join('\n');

export default function CounterDemo() {
    return <CodeHighlight code={source} aria-label="计数器源码" />;
}

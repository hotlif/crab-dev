import CodeHighlight from '@crab-dev/rc-code-highlight';

const source = [
    'function Counter() {',
    '    const [count, setCount] = useState<number>(0);',
    '    return <button onClick={() => setCount(count + 1)}>{count}</button>;',
    '}',
].join('\n');

export default function Example() {
    return <CodeHighlight code={source} aria-label="计数器组件源码" />;
}

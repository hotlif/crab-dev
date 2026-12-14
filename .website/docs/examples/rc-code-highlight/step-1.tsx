import CodeHighlight from '@crab-dev/rc-code-highlight';

export default function Example() {
    return <CodeHighlight code="const [count, setCount] = useState<number>(0);" aria-label="计数器状态" />;
}

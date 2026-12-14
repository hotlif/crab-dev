# @crab-dev/rc-code-highlight

只读展示 TSX AOT DOM 代码。只需要宿主提供 `@crab-dev/aot-dom`，不加载外部语法库。

```tsx
import CodeHighlight from '@crab-dev/rc-code-highlight';
import '@crab-dev/rc-code-highlight/css/index.css';

export default function Example() {
    return <CodeHighlight code={'const [count, setCount] = useState(0);'} aria-label="计数器状态" />;
}
```

将原始字符串传给 `code`，组件通过文本节点显示源码。颜色跟随继承的 CSS `color-scheme`，默认亮色。语法着色使用词法规则，不检查类型或运行示例。

当代码块包含语言标签时，可用具名导出 `isCodeHighlightLanguage(language)` 判断是否适用。它识别 `tsx-aot-dom`、`aot-dom`、`tsx`、`jsx`、`ts`、`js`、`typescript` 和 `javascript`，忽略大小写，全部使用同一分词器。

[使用说明与 API](./docs/index.mdx) · [示例](./docs/demos/)

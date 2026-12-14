import { bind } from '@crab-dev/aot-dom';
import CodeHighlight, { isCodeHighlightLanguage } from '@crab-dev/rc-code-highlight';

interface SourceCodeProps {
    readonly sourceCode: string;
    readonly language: string;
}

export function SourceCode({ sourceCode, language }: SourceCodeProps) {
    const lineNumbers = sourceCode.split(/\r\n?|\n/).map((_, index) => index + 1).join('\n');
    const highlighted = () => isCodeHighlightLanguage(language);
    return <>
        <span aria-hidden="true" className="linenumber">{lineNumbers}</span>
        {bind(() => highlighted()
            ? <CodeHighlight tabIndex={-1} data-source-language={language} code={sourceCode} />
            : <pre><code data-source-language={language}>{sourceCode}</code></pre>, () => [highlighted()])}
    </>;
}

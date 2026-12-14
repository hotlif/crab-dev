const controls = new Set('as await break case catch continue debugger default do else export finally for from if import of return switch throw try while yield'.split(' '));
const keywords = new Set('abstract async class const declare delete enum extends function get implements in infer instanceof interface keyof let namespace new private protected public readonly satisfies set static super this type typeof var'.split(' '));
const types = new Set('any bigint boolean never number object string symbol unknown void'.split(' '));
const aot = new Set('bind createContext createPortal flushSync mergeProps mergeRefs mount useBeforeUpdate useCell useContext useContextReader useEffect useEvent useId useImperativeHandle useLayoutEffect useRef useState useSyncExternalStore'.split(' '));

type Mode = 'js' | 'tag' | 'text' | 'template';

// Sticky matches always start at the cursor. Keep a stack for nested JSX and
// interpolations so even incomplete, deeply nested snippets need no recursion.
export function scan(code: string, emit: (kind: string, start: number, end: number) => void) {
    const js = /\s+|\/\/.*|\/\*[\s\S]*?(?:\*\/|$)|"(?:\\.|[^"\\\r\n])*"?|'(?:\\.|[^'\\\r\n])*'?|[$_\p{ID_Start}][$\u200c\u200d\p{ID_Continue}]*|0[xob][\da-f_]+n?|\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?n?|=>|./iuy;
    const tag = /\s+|"[^"]*"?|'[^']*'?|[$.:\p{ID_Continue}-]+|\/>|./suy;
    const text = /[^<{]+|./y;
    // Calls, tagged templates and function assignments with a simple parameter list.
    const callable = /\s*(?:[(`]|=\s*(?:async\s+)?(?:function\b|(?:\([^()]*\)|[$_\p{ID_Start}][$\p{ID_Continue}]*)\s*=>))/uy;
    const jsx = /(?:>|[$_\p{ID_Start}][$\p{ID_Continue}]*(?![$\p{ID_Continue}]|\s*(?:,|extends\b)))/uy;
    // Consume an unterminated literal through the line break, so slashes in
    // an unfinished character class cannot trigger repeated scans of the line.
    const regex = /\/(?:\\.|\[(?:\\.|[^\]\\\r\n\u2028\u2029])*\]?|[^/\\[\r\n\u2028\u2029])*(?:\/[dgimsuvy]*)?/y;
    const template = /(?:\\.|[^\\`$]|\$(?!\{))*(?:`|\$\{|\\?$)/sy;
    const stack: Mode[] = [];
    let mode: Mode = 'js';
    let expression = true;
    let closing = false;
    let name = false;
    let typeDepth = 0;

    for (let start = 0; start < code.length;) {
        if (mode === 'template' || (mode === 'js' && code[start] === '`')) {
            template.lastIndex = mode === 'js' ? start + 1 : start;
            const part = template.exec(code)![0];
            const interpolate = part.endsWith('${');
            const end = template.lastIndex - (interpolate ? 2 : 0);
            if (end > start) emit('string', start, end);
            if (interpolate) stack.push('template');
            expression = interpolate;
            mode = 'js';
            start = template.lastIndex;
            continue;
        }

        const pattern: RegExp = mode === 'js' ? js : mode === 'tag' ? tag : text;
        pattern.lastIndex = start;
        const word = pattern.exec(code)![0];
        let end = pattern.lastIndex;
        let kind = '';
        jsx.lastIndex = end;
        if (word === '<' && (mode === 'text' || (mode === 'js' && expression && jsx.test(code)))) {
            closing = code[end] === '/';
            if (closing) end++;
            else stack.push(mode);
            mode = 'tag';
            name = true;
        } else if (word === '{') {
            stack.push(mode);
            mode = 'js';
            expression = true;
        } else if (mode !== 'text' && (word[0] === '"' || word[0] === "'")) {
            kind = 'string';
            expression = false;
        } else if (mode === 'tag') {
            // A component can take type arguments before the first prop.
            if (word === '<') typeDepth++;
            else if (word === '>' && typeDepth) typeDepth--;
            else if (word === '>' || word === '/>') {
                mode = closing || word === '/>' ? stack.pop() ?? 'js' : 'text';
                expression = false;
            } else if (/^[$\p{ID_Start}]/u.test(word)) {
                if (name) kind = /^[A-Z]|\./.test(word) ? 'component' : 'tag';
                else if (typeDepth) kind = 'type';
                else if (word === 'ref' || word === 'key') kind = 'aot-attribute';
                else kind = /^on[A-Z]/.test(word) ? 'event' : 'attribute';
                name = false;
            }
        } else if (mode === 'js' && !/^\s/.test(word)) {
            if (word.startsWith('//') || word.startsWith('/*')) {
                emit('comment', start, end);
                start = end;
                continue;
            }
            if (word === '}') mode = stack.pop() ?? 'js';
            else if (word === '/' && expression) {
                regex.lastIndex = start;
                regex.test(code);
                end = regex.lastIndex;
                kind = 'regex';
            } else if (/^\d/.test(word)) kind = 'number';
            else if (/^(?:true|false|null|undefined)$/.test(word)) kind = 'literal';
            else if (controls.has(word)) kind = 'control';
            else if (word === '=>' || keywords.has(word)) kind = 'keyword';
            else if (aot.has(word)) kind = 'aot';
            else if (/^[$_\p{ID_Start}]/u.test(word)) {
                callable.lastIndex = end;
                if (callable.test(code)) kind = 'function';
                else if (types.has(word) || /^[A-Z]/.test(word)) kind = 'type';
                else kind = 'variable';
            }
            expression = /^(?:[([{=,:;!?&|+*%~-]|=>|return|throw|yield|case|default|await)$/.test(word);
        }
        if (kind) emit(kind, start, end);
        start = end;
    }
}

import type { ComponentProps } from '@crab-dev/aot-dom';

export interface CodeHighlightProps extends Omit<ComponentProps<'pre'>, 'children'> {
    /** 要原样展示的 TSX AOT DOM 源码。 */
    code: string;
}

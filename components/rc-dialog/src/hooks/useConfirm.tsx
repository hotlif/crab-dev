import { bind, useCell, useEffect, type Child } from "@crab-dev/aot-dom";
import { css } from "@crab-dev/css";

import Dialog, { type DialogProps } from "../dialog.js";
import token from "../token.js";

export interface ConfirmProps extends Omit<DialogProps, "open" | "defaultOpen" | "onOpenChange" | "children" | "content"> {
    /**
     * 弹窗内容说明
     */
    content?: Child;
}

const confirmDialogStyle = css`
    width: ${token.confirm['min-width']};
    min-width: min(${token.confirm['min-width']}, ${token.root['max-width']});
`;

/**
 * 命令式确认对话框：返回 [占位节点, confirm]。
 * `confirm(props)` 打开对话框并返回 `Promise<boolean>`——用户确认时 resolve `true`，
 * 取消 / 关闭时 resolve `false`。
 */
const useConfirm = (): [Child, (props: ConfirmProps) => Promise<boolean>] => {
    const [open, setOpen] = useCell(false);
    const [request, setRequest] = useCell<ConfirmProps | null>(null);
    let resolveRequest: ((value: boolean) => void) | undefined;
    const settle = (value: boolean) => {
        resolveRequest?.(value);
        resolveRequest = undefined;
    };
    useEffect(() => () => settle(false), []);

    const confirm = (props: ConfirmProps) => {
        settle(false);
        // Capture each invocation separately, even if callers reuse an options object.
        setRequest({ ...props });
        setOpen(true);
        return new Promise<boolean>(resolve => { resolveRequest = resolve; });
    };
    // Keep the invocation identity across awaits, including when a later request takes its place.
    const renderRequest = (current: ConfirmProps | null) => {
        if (!current) return null;
        const { content, onConfirm, onCancel, className, ...dialogProps } = current;
        return <Dialog
            {...dialogProps}
            className={className ?? confirmDialogStyle}
            open={bind(open)}
            onOpenChange={next => {
                if (current !== request()) return;
                if (!next) settle(false);
                setOpen(next);
            }}
            onConfirm={async event => {
                const result = await onConfirm?.(event);
                if (result !== false && current === request()) settle(true);
                return result;
            }}
            onCancel={async event => {
                const result = await onCancel?.(event);
                if (result !== false && current === request()) settle(false);
                return result;
            }}
        >{content}</Dialog>;
    };
    const holder = bind(() => renderRequest(request()), () => [request()]);
    return [holder, confirm];
};

export default useConfirm;

import { bind, useLayoutEffect, useRef } from '@crab-dev/aot-dom';
import Button from '@crab-dev/rc-button';
import { FileIcon, TrashIcon } from '@crab-dev/rc-icon';
import Progress from '@crab-dev/rc-progress';
import { cx } from '@crab-dev/css';
import { useUploadMessages } from './messages.js';
import type { UploadFile } from './types.js';
import { actionsStyle, contentStyle, errorStyle, hintStyle, previewStyle, rowStyle, successStyle } from './upload.styles.js';

type RowAction = 'pause' | 'cancel' | 'start' | 'retry' | 'remove';

interface RowProps {
    item: UploadFile;
    disabled?: boolean;
    preview?: boolean;
    canUpload: boolean;
    onAction: (action: RowAction, item: UploadFile) => void;
}

function Thumbnail({ file }: { file: File }) {
    const ref = useRef<HTMLImageElement | null>(null);
    useLayoutEffect(() => {
        if (!ref.current) return;
        const url = URL.createObjectURL(file);
        ref.current.src = url;
        return () => URL.revokeObjectURL(url);
    }, () => [file]);
    return <img ref={ref} alt="" className={previewStyle} />;
}

function displaySize(bytes: number) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 ** 2) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1024 ** 2).toFixed(1) + ' MB';
}

export default function UploadRow({ item, preview, canUpload, disabled, onAction }: RowProps) {
    const messages = useUploadMessages();
    const name = () => item.file.webkitRelativePath || item.file.name;
    const uploading = () => item.status === 'uploading';
    const statusText = () => {
        if (item.status === 'error' && item.error) return messages().error + ' · ' + item.error;
        return messages()[item.status];
    };
    const action = () => {
        if (uploading()) return 'pause';
        if (item.status === 'ready' || item.status === 'paused') return 'start';
        return 'retry';
    };
    const actionLabel = () => item.status === 'paused' ? messages().resume : messages()[action()];
    const showAction = () => canUpload && item.status !== 'success';
    const showPreview = () => preview && item.file.type.startsWith('image/');
    return <li data-status={item.status} className={rowStyle}>
        {bind(() => showPreview() ? <Thumbnail file={item.file} /> : <FileIcon size="1.25em" />, () => [showPreview()])}
        <div className={contentStyle}>
            <div>
                <bdi>{name}</bdi>
                <div className={hintStyle}>
                    {() => displaySize(item.file.size)} · <span role="status" aria-label={name}
                        className={cx(item.status === 'error' && errorStyle, item.status === 'success' && successStyle)}>
                        {statusText}
                    </span>
                    {() => uploading() && ' ' + item.percent + '%'}
                </div>
            </div>
            {bind(() => uploading() && <Progress value={item.percent} label={name()} size="small" showText={false} />, () => [uploading()])}
        </div>
        <div className={actionsStyle}>
            {bind(() => showAction() && <Button type="button" appearance="text" size="s" disabled={disabled}
                aria-label={actionLabel() + ' ' + name()} onClick={() => onAction(action(), item)}>{actionLabel()}</Button>, () => [showAction()])}
            {bind(() => uploading() && <Button type="button" appearance="text" size="s" disabled={disabled}
                aria-label={messages().cancel + ' ' + name()} onClick={() => onAction('cancel', item)}>{messages().cancel}</Button>, () => [uploading()])}
            <Button type="button" appearance="text" size="s" disabled={disabled} icon={<TrashIcon />}
                aria-label={messages().remove + ' ' + name()} onClick={() => onAction('remove', item)} />
        </div>
    </li>;
}

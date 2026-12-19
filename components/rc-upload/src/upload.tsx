import { useLayoutEffect, useId, useRef, useState } from '@crab-dev/aot-dom';
import { cx } from '@crab-dev/css';
import Button from '@crab-dev/rc-button';
import { uniqueId } from '@crab-dev/rc-hooks';
import { FolderIcon, UploadIcon } from '@crab-dev/rc-icon';
import { useUploadMessages } from './messages.js';
import { createUploadQueue } from './queue.js';
import { selectFiles } from './selection.js';
import { multipart } from './transport.js';
import UploadRow from './upload-row.js';
import { dropStyle, errorStyle, hintStyle, listStyle, rootStyle } from './upload.styles.js';
import type { UploadChangeDetails, UploadFile, UploadProps } from './types.js';

export default function Upload(props: UploadProps) {
    const input = useRef<HTMLInputElement | null>(null);
    const trigger = useRef<HTMLButtonElement | null>(null);
    const hintId = useId();
    const messages = useUploadMessages();
    const [local, setLocal] = useState<readonly UploadFile[]>(() => props.defaultValue ?? []);
    const [error, setError] = useState('');
    const [dragging, setDragging] = useState(false);
    const files = () => props.value ?? local;
    const canUpload = () => Boolean(props.request || props.action);
    const multiple = () => Boolean(props.multiple || props.directory);

    function commit(next: UploadFile[], details: UploadChangeDetails) {
        if (props.value === undefined) setLocal(next);
        props.onValueChange?.(next, details);
    }

    function update(file: UploadFile, reason: UploadChangeDetails['reason']) {
        const current = files();
        const index = current.findIndex(entry => entry.id === file.id && entry.file === file.file);
        if (index === -1) return;
        const next = current.slice();
        if (reason === 'remove') next.splice(index, 1);
        else next[index] = file;
        commit(next, { reason, file });
    }

    const queue = createUploadQueue(row => {
        if (row.status === 'success' || row.status === 'error') update(row, row.status);
        else update(row, 'progress');
    });
    useLayoutEffect(() => {
        const request = props.request ?? (props.action ? multipart(props.action, props.name) : undefined);
        queue.sync(files(), request, props.concurrency);
    }, () => [files(), props.request, props.action, props.name, props.concurrency]);
    useLayoutEffect(() => queue.clear, []);
    useLayoutEffect(() => {
        input.current?.toggleAttribute('webkitdirectory', Boolean(props.directory));
    }, () => [props.directory]);

    function add(incoming: File[]) {
        if (props.disabled || !incoming.length) return;
        const current = files();
        const { accepted, rejected } = selectFiles(incoming, props, current.length);
        setError(rejected.map(({ file, reason }) => file.name + ' · ' + messages()[reason]).join(' · '));
        if (rejected.length) props.onReject?.(rejected);
        if (!accepted.length) return;
        const status = canUpload() && props.autoUpload !== false ? 'uploading' : 'ready';
        const added = accepted.map((file): UploadFile => ({ id: uniqueId('upload-'), file, status, percent: 0 }));
        commit(multiple() ? [...current, ...added] : added, { reason: 'select', file: added[0] });
    }

    function onAction(action: 'pause' | 'cancel' | 'start' | 'retry' | 'remove', row: UploadFile) {
        if (props.disabled) return;
        setError('');
        if (action === 'remove' || action === 'cancel') trigger.current?.focus();
        if (action === 'remove') update(row, 'remove');
        else if (action === 'pause') update({ ...row, status: 'paused' }, action);
        else if (action === 'cancel') update({ ...row, status: 'canceled', percent: 0 }, action);
        else update({ id: row.id, file: row.file, status: 'uploading', percent: 0 }, action);
    }

    return <div className={cx(rootStyle, props.className)}>
        <div className={dropStyle} data-dragging={dragging && !props.disabled ? '' : undefined}
            onDragOver={event => {
                event.preventDefault();
                if (!props.disabled && event.dataTransfer?.types.includes('Files')) setDragging(true);
            }}
            onDragLeave={event => {
                if (!(event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget))) setDragging(false);
            }}
            onDrop={event => {
                event.preventDefault();
                setDragging(false);
                if (event.dataTransfer) add(Array.from(event.dataTransfer.files));
            }}
            onPaste={event => {
                if (!props.disabled && event.clipboardData?.files.length) {
                    event.preventDefault();
                    add(Array.from(event.clipboardData.files));
                }
            }}>
            <input ref={input} type="file" hidden disabled={props.disabled} multiple={multiple()} accept={props.accept}
                onChange={event => {
                    const selected = Array.from(event.currentTarget.files ?? []);
                    event.currentTarget.value = '';
                    add(selected);
                }} />
            <Button type="button" ref={trigger} id={props.id} disabled={props.disabled}
                aria-describedby={[props['aria-describedby'], hintId].filter(Boolean).join(' ')}
                aria-label={props['aria-label']} aria-labelledby={props['aria-labelledby']}
                aria-invalid={props['aria-invalid']} onBlur={props.onBlur} onFocus={props.onFocus}
                icon={props.directory ? <FolderIcon /> : <UploadIcon />}
                onClick={() => input.current?.click()}>
                {props.label ?? (props.directory ? messages().directory : messages().selectFiles)}
            </Button>
            <span id={hintId} className={hintStyle}>
                {props.description ?? (props.directory ? messages().directoryHint : messages().hint)}
            </span>
        </div>
        {() => error && <div role="alert" className={errorStyle}>{error}</div>}
        <ul className={listStyle}>
            {() => files().map(item => <UploadRow key={item.id} item={item} onAction={onAction}
                canUpload={canUpload()} preview={props.preview} disabled={props.disabled} />)}
        </ul>
    </div>;
}

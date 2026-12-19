import { useLocale } from '@crab-dev/rc-config-provider';
import { useLayoutEffect, useRef, useState } from '@crab-dev/aot-dom';
import { useDropdownContext } from '@crab-dev/rc-dropdown-container';
import RcButton from '@crab-dev/rc-button';
import { css } from '@crab-dev/css';
import { ColorPickerPanelContent } from '../panels/colorPickerPanel.js';
import type { ColorInputEditor } from '../panels/colorInput.js';
import type { Locale, OKLCHValue, ColorEditorOptions, ColorValueChangeDetails } from '../types.js';
import token from '../token.js';

interface ColorPickerOverlayProps extends ColorEditorOptions {
    value: OKLCHValue;
    locale?: Locale;
    onConfirm: (value: OKLCHValue, details: ColorValueChangeDetails) => void;
    onClose: () => void;
    allowReset?: boolean;
    clearValue?: OKLCHValue;
    recent: OKLCHValue[];
    onPreviewChange?: (color: OKLCHValue) => void;
}

const dialogStyle = css`
    display: flex;
    flex-direction: column;
    min-height: 0;
    border-radius: inherit;

    &:focus-visible {
        outline: ${token.trigger.ring['width-focus']} solid ${token.trigger.ring['color-focus']};
        outline-offset: calc(-1 * ${token.trigger.ring['width-focus']});
        @media (forced-colors: active) { outline-color: Highlight; }
    }
`;
const scrollStyle = css`
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: ${token.panel['padding-block']} ${token.panel['padding-inline']};
`;
const footerStyle = css`
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    align-items: center;
    flex-shrink: 0;
    background-color: ${token.panel.surface['background-color']};
    margin-inline: ${token.panel['padding-inline']};
    padding-block: ${token.footer['margin-top']} ${token.panel['padding-block']};
    border-block-start: 1px solid ${token.panel.divider['border-color']};
    gap: ${token.footer.gap};
`;

const clearStyle = css`
    margin-inline-end: auto;
`;

const ColorPickerOverlay = ({
    locale,
    value,
    onConfirm,
    onClose,
    allowReset,
    clearValue,
    onPreviewChange,
    ...editor
}: ColorPickerOverlayProps) => {
    const { messages, locale: language } = useLocale();
    const copy = messages.colorPicker;
    const { dispatch, state } = useDropdownContext<HTMLDivElement>();
    const [draft, setDraft] = useState<OKLCHValue>(value);
    const textEditor = useRef<ColorInputEditor>(null);
    const dialog = useRef<HTMLDivElement>(null);
    let previewing = false;
    const rollback = () => {
        if (previewing) onPreviewChange?.(value);
        previewing = false;
    };
    // Exit transitions may keep this instance alive across several editing sessions.
    useLayoutEffect(
        () => {
            rollback();
            textEditor.current?.reset();
            setDraft(value);
        },
        () => [state.open, value.lightness, value.chroma, value.hue, value.alpha ?? 1],
    );

    useLayoutEffect(
        () => {
            const node = dialog.current;
            const view = node?.ownerDocument.defaultView;
            if (!state.open || !node || !view) return;
            const frame = view.requestAnimationFrame(() => {
                if (!node.contains(node.ownerDocument.activeElement))
                    node.focus({ preventScroll: true });
            });
            return () => {
                view.cancelAnimationFrame(frame);
                rollback();
            };
        },
        () => [state.open],
    );

    const preview = (next: OKLCHValue) => {
        if (!state.open) return;
        setDraft(next);
        previewing = true;
        onPreviewChange?.(next);
    };
    const close = (event: Event) => {
        onClose();
        dispatch({ type: 'setOpen', payload: false, details: { reason: 'trigger', event } });
    };
    const commit = (next: OKLCHValue, reason: 'confirm' | 'clear', event: Event) => {
        previewing = false;
        onConfirm(next, { reason, event });
        close(event);
    };
    return (
        <div
            ref={dialog}
            className={dialogStyle}
            tabIndex={-1}
            role="dialog"
            aria-label={copy.colorDialog}
        >
            <div className={scrollStyle} data-color-scroll="">
                <ColorPickerPanelContent
                    {...editor}
                    editorRef={textEditor}
                    locale={locale?.panel}
                    original={value}
                    value={draft}
                    onValueChange={preview}
                />
            </div>
            <div className={footerStyle}>
                {allowReset && (
                    <RcButton
                        type="button"
                        className={clearStyle}
                        appearance="text"
                        size="xs"
                        onClick={() => {
                            textEditor.current?.reset();
                            preview(value);
                        }}
                    >
                        {locale?.overlay?.clearText ?? copy.reset}
                    </RcButton>
                )}
                {clearValue && (
                    <RcButton
                        type="button"
                        appearance="text"
                        size="xs"
                        onClick={(e) => {
                            if (clearValue) commit(clearValue, 'clear', e);
                        }}
                    >
                        {language === 'en-US' ? 'Clear' : '清空'}
                    </RcButton>
                )}
                <RcButton type="button" appearance="text" size="xs" onClick={close}>
                    {locale?.overlay?.cancelText ?? copy.cancel}
                </RcButton>
                <RcButton
                    type="button"
                    size="xs"
                    appearance="primary"
                    onClick={(event) => {
                        const confirmed = textEditor.current?.confirm(event);
                        if (confirmed !== null) commit(confirmed ?? draft, 'confirm', event);
                    }}
                >
                    {locale?.overlay?.confirmText ?? copy.confirm}
                </RcButton>
            </div>
        </div>
    );
};
export default ColorPickerOverlay;

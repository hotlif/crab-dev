import { useConfig } from '@crab-dev/rc-config-provider';
import { cx } from '@crab-dev/css';
import { bind, useId, type DOMEvent, type JSX } from '@crab-dev/aot-dom';
import Skeleton from '@crab-dev/rc-skeleton';
import { CardContext, type CardContextValue } from './context.js';
import CardCover from './components/card-cover.js';
import CardHeader from './components/card-header.js';
import CardBody from './components/card-body.js';
import CardFooter from './components/card-footer.js';
import CardMeta from './components/card-meta.js';
import type { CardProps, CardSize, CardVariant } from './types.js';
import { cardBaseStyle, variantElevatedStyle, variantDefaultStyle, variantOutlinedStyle, variantFilledStyle, sizeLargeStyle, sizeMiddleStyle, sizeSmallStyle, liftStyle, outlinedInteractiveStyle, clickableStyle, primaryStyle, disabledStyle, loadingStyle, loadingBodyStyle } from "./card.styles.js";

const variantStyleOf = (variant: CardVariant | undefined) => {
    if (variant === undefined) return variantDefaultStyle;
    if (variant === 'outlined') return variantOutlinedStyle;
    if (variant === 'filled') return variantFilledStyle;
    return variantElevatedStyle;
};

const sizeStyleOf = (size: CardSize) => {
    if (size === 'large') return sizeLargeStyle;
    if (size === 'small') return sizeSmallStyle;
    return sizeMiddleStyle;
};

function CardBase({
    variant, size, title, extra, cover, actions, compound = false,
    hoverable = false, clickable = false, loading = false, loadingContent,
    disabled = false, onClick, children, className, ref, ...restProps
}: CardProps) {
    const config = useConfig();
    const hasActions = () => actions != null && actions.length > 0;
    const split = () => clickable && (compound || extra != null || hasActions());
    const labelId = useId();
    const label = () => restProps['aria-label'] ?? (typeof title === 'string' ? title : undefined);
    const actionable = () => clickable && !disabled && !loading;
    const interactive = () => (hoverable || clickable) && !disabled && !loading;
    const context: CardContextValue = {
        get size() { return size ?? config.size; },
        get clickable() { return actionable(); },
    };
    function handleKeyDown(event: DOMEvent<HTMLDivElement, KeyboardEvent>) {
        // Nested controls own their keys, even when the event bubbles through the card.
        if (!actionable() || event.defaultPrevented || event.target !== event.currentTarget) return;
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            event.currentTarget.click();
        }
    }

    function handleClick(event: DOMEvent<HTMLDivElement, MouseEvent>) {
        if (!actionable() || !onClick || event.defaultPrevented) return;
        // A secondary action can unmount its own slot before the click reaches the card.
        for (const target of event.composedPath()) {
            if (target === event.currentTarget) break;
            if (target instanceof Element && target.hasAttribute('data-card-secondary')) return;
        }
        onClick(event);
    }

    const placeholder = <>
        {cover != null && <Skeleton variant="image" height="160px" />}
        <div className={loadingBodyStyle}>
            <Skeleton variant="text" width="45%" height="1.5rem" />
            <Skeleton variant="text" rows={3} />
        </div>
    </>;
    const header = <CardHeader title={title} extra={extra} />;
    const body = <CardBody>{children}</CardBody>;
    const footer = <CardFooter>{actions}</CardFooter>;
    // A button cannot own other buttons. Keep the whole surface clickable by
    // delegation and provide a sibling tab stop for cards with separate actions.
    const primary = <button type="button" data-card-primary="" className={primaryStyle}
        disabled={disabled} aria-label={bind(label)}
        aria-labelledby={bind(() => restProps['aria-labelledby'] ?? (!label() ? restProps.id ?? labelId : undefined))}
        aria-describedby={restProps['aria-describedby']} />;
    const ready = <>
        {bind(() => split() && primary, () => [split()])}
        {cover != null && <CardCover>{cover}</CardCover>}
        {bind(() => (title != null || extra != null) && header, () => [title != null || extra != null])}
        {() => compound || children == null ? children : body}
        {bind(() => hasActions() && footer, () => [hasActions()])}
    </>;

    return (
        <div
            {...restProps}
            ref={ref}
            data-interactive={bind(() => interactive() ? '' : undefined)}
            data-card-variant={variant ?? 'default'}
            className={bind(() => cx(
                cardBaseStyle, variantStyleOf(variant), sizeStyleOf(context.size),
                interactive() && liftStyle, actionable() && clickableStyle,
                variant === 'outlined' && interactive() && outlinedInteractiveStyle,
                disabled && disabledStyle, loading && loadingStyle, className,
            ))}
            id={bind(() => restProps.id ?? (split() && !label() ? labelId : undefined))}
            role={bind(() => clickable && !split() ? 'button' : undefined)}
            tabIndex={bind(() => actionable() && !split() ? 0 : undefined)}
            aria-disabled={(clickable && disabled) || undefined}
            aria-busy={loading || undefined}
            onClick={handleClick}
            onKeyDown={handleKeyDown}
        >
            <CardContext.Provider value={context}>
                {() => !loading ? ready : loadingContent === undefined ? placeholder : loadingContent}
            </CardContext.Provider>
        </div>
    );
}

// Keep an explicit CardProps entry for docgen and ambient compound members for
// published declarations. Wake's emitter cannot infer function expando members
// or emit initialized namespace variables, so declare types and assign values
// separately. Neither path requires a cast or changes the public component.
export interface CardComponent {
    (props: CardProps): JSX.Element;
    Cover: typeof CardCover;
    Header: typeof CardHeader;
    Body: typeof CardBody;
    Footer: typeof CardFooter;
    Meta: typeof CardMeta;
}

function Card(props: CardProps): JSX.Element {
    return <CardBase {...props} />;
}

// The declaration emitter drops
// function expandos, while docgen rejects the equivalent callable export alias.
// This ambient merge describes only the five real assignments below; it emits
// no runtime namespace and keeps the existing compound API. Public type cases,
// packed ESM/CJS consumers and docgen verify it. Remove this exception when the
// pinned tooling supports compound declarations and props discovery together.
// wake-lint-disable-next-line ts/no-namespace -- Card compound declaration/docgen compatibility, verified by public and packed fixtures.
declare namespace Card {
    let Cover: typeof CardCover;
    let Header: typeof CardHeader;
    let Body: typeof CardBody;
    let Footer: typeof CardFooter;
    let Meta: typeof CardMeta;
}

Card.Cover = CardCover;
Card.Header = CardHeader;
Card.Body = CardBody;
Card.Footer = CardFooter;
Card.Meta = CardMeta;

export default Card;

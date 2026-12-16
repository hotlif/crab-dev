import { useConfig, useLocale } from '@crab-dev/rc-config-provider';
import { cx } from '@crab-dev/css';
import { bind } from '@crab-dev/aot-dom';
import { useGroupMotion } from './group-motion.js';
import Avatar from './avatar.js';
import Badge from '@crab-dev/rc-badge';
import Button from '@crab-dev/rc-button';
import token, { vars } from './token.js';
import type { AvatarGroupProps, AvatarShape, AvatarSize } from './types.js';
import { groupStyle, overflowIndicatorStyle, itemBaseStyle, itemWithCounterStyle, counterAvatarRingStyle, itemCircleStyle, itemSquareStyle, extraActionStyle } from "./avatar-group.styles.js";
const itemShapeStyleMap: Record<AvatarShape, string> = {
    circle: itemCircleStyle,
    square: itemSquareStyle,
};

const resolveSpacing = (spacing: AvatarGroupProps['spacing']): string | undefined => {
    if (spacing === undefined) {
        return undefined;
    }

    return typeof spacing === 'number' ? `${spacing}px` : spacing;
};

const resolveBadgeSize = (size: AvatarSize | number): 'default' | 'small' => {
    if (typeof size === 'number') {
        return size < 32 ? 'small' : 'default';
    }

    return size === 'small' ? 'small' : 'default';
};

function AvatarGroup({
    items, size: sizeProp, shape = 'circle', max, spacing, renderExtra, onExtraClick, className, style, ...restProps
}: AvatarGroupProps) {
    const config = useConfig();
    const locale = useLocale();
    const size = () => sizeProp ?? config.size;
    const actionSize = () => {
        const current = size();
        return typeof current === 'number' ? `${current}px` : token.size[current].width;
    };
    const visibleCount = () => max === undefined ? items.length : Math.min(items.length, Math.max(0, Math.floor(max)));
    const motion = useGroupMotion(visibleCount, () => items.length);
    const hiddenCount = () => items.length - motion.counter();
    const badgeTitle = bind(() => locale.messages.avatar.more(hiddenCount()));
    const summary = bind(() => renderExtra
        ? renderExtra(hiddenCount(), items.slice(motion.counter()))
        : <bdi dir="ltr">+{hiddenCount}</bdi>,
    () => [items, motion.counter(), renderExtra]);

    const members = bind(() => {
        const count = motion.count();
        const withCounter = hiddenCount() > 0 && !onExtraClick;
        return items.slice(0, count).map(({ key, ...member }, index) => {
            const showBadge = withCounter && index === motion.counter() - 1;
            const avatar = (
                <Avatar {...member} key="member"
                    size={member.size ?? size()} shape={member.shape ?? shape}
                    className={showBadge ? cx(counterAvatarRingStyle, member.className) : member.className}
                />
            );
            return (
                <span key={key ?? index} inert={index >= visibleCount() || undefined}
                    className={cx(itemBaseStyle, itemShapeStyleMap[shape], showBadge && itemWithCounterStyle)}
                    style={{ zIndex: count - index }}>
                    {showBadge
                        ? <Badge data-avatar-counter="" key="counter" indicatorClassName={overflowIndicatorStyle}
                            count={summary()} overflowCount={9999} size={resolveBadgeSize(size())}
                            title={badgeTitle}>{avatar}</Badge>
                        : avatar}
                </span>
            );
        });
    }, () => [items, max, motion.count(), motion.counter(), shape, size(), onExtraClick, renderExtra]);

    const standalone = <Badge count={summary()} overflowCount={9999}
        size={bind(() => resolveBadgeSize(size()))} title={badgeTitle} />;
    const action = (
        <Button inert={visibleCount() === items.length || undefined} type="button" appearance="tonal" shape="circle" className={extraActionStyle}
            aria-label={badgeTitle} onClick={event => onExtraClick?.(event)}>
            {summary}
        </Button>
    );
    return (
        <div {...restProps} ref={motion.root} className={cx(groupStyle, className)}
            style={bind(() => ({
                '--avatar-group-action-size': onExtraClick ? actionSize() : undefined,
                [vars['group.margin']]: resolveSpacing(spacing),
                ...style,
            }))}>
            {members}
            {() => !hiddenCount() ? null : onExtraClick ? action : motion.counter() === 0 ? standalone : null}
        </div>
    );
}

export default AvatarGroup;

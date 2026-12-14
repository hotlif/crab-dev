import type { ControlledValueProps } from '@crab-dev/rc-hooks';
import type {
    CSSProperties,
    HTMLAttributes,
    DOMEvent,
    Child,
} from '@crab-dev/aot-dom';

export interface TabsItem {
    key: string;
    label: Child;
    children?: Child;
    disabled?: boolean;
    closable?: boolean;
    icon?: Child;
    className?: string;
    style?: CSSProperties;
}

export type TabsType = 'line' | 'card' | 'pill';

export type TabsSize = 'small' | 'medium' | 'large';

export interface TabsBarExtraContent {
    left?: Child;
    right?: Child;
}

interface BaseTabsProps extends HTMLAttributes<HTMLDivElement> {
    items: TabsItem[];

    type?: TabsType;
    size?: TabsSize;
    centered?: boolean;
    destroyInactiveTabPane?: boolean;
    tabBarExtraContent?: Child | TabsBarExtraContent;

    onTabClose?: (key: string, event: DOMEvent<HTMLElement, MouseEvent> | DOMEvent<HTMLElement, KeyboardEvent>) => void;
}

export interface TabsChangeDetails {
    reason: 'pointer' | 'keyboard';
    event?: DOMEvent<HTMLButtonElement, MouseEvent> | DOMEvent<HTMLButtonElement, KeyboardEvent>;
}

export type TabsProps = BaseTabsProps & ControlledValueProps<string, TabsChangeDetails>;

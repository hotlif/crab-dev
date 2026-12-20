import type { GlyphProps } from './types.js';
import Icon from './icon.js';

// Plain named functions keep unused paths removable by the consumer's bundler.

export function SearchIcon(props: GlyphProps) {
    return <Icon {...props} path="M17.5 10.25a7.25 7.25 0 1 1-14.5 0 7.25 7.25 0 0 1 14.5 0ZM15.5 15.5 21 21" />;
}

export function UploadIcon(props: GlyphProps) {
    return <Icon {...props} path="M12 15V3m-5 5 5-5 5 5M3 14v4a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3v-4" />;
}

export function DownloadIcon(props: GlyphProps) {
    return <Icon {...props} path="M12 3v12m-5-5 5 5 5-5M3 14v4a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3v-4" />;
}

export function FileIcon(props: GlyphProps) {
    return <Icon {...props} path="M6.5 2.5H14l5.5 5.5v11.5a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2ZM14 3v5h5M8.5 12h7m-7 4h5" />;
}

export function FolderIcon(props: GlyphProps) {
    return <Icon {...props} path="M21.5 8.5v9A2.5 2.5 0 0 1 19 20H5a2.5 2.5 0 0 1-2.5-2.5v-11A2.5 2.5 0 0 1 5 4h4l2.5 2H19a2.5 2.5 0 0 1 2.5 2.5ZM3 10h18" />;
}

export function ImageIcon(props: GlyphProps) {
    return <Icon {...props} path="M5.5 3.5h13A2.5 2.5 0 0 1 21 6v12a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18V6a2.5 2.5 0 0 1 2.5-2.5ZM3 17l5-5 3 3 5-5 5 5M8 8h.1" />;
}

export function TrashIcon(props: GlyphProps) {
    return <Icon {...props} path="M3.5 6h17M9 6V3h6v3M5.5 6l1 13a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2l1-13M10 10v7m4-7v7" />;
}

export function EyeIcon(props: GlyphProps) {
    return <Icon {...props} path="M2 12Q6 5 12 5t10 7q-4 7-10 7T2 12ZM15.2 12a3.2 3.2 0 1 1-6.4 0 3.2 3.2 0 1 1 6.4 0Z" />;
}

export function CopyIcon(props: GlyphProps) {
    return <Icon {...props} path="M10.5 8h8a2.5 2.5 0 0 1 2.5 2.5v8a2.5 2.5 0 0 1-2.5 2.5h-8A2.5 2.5 0 0 1 8 18.5v-8A2.5 2.5 0 0 1 10.5 8ZM4 15q-1-.5-1-2V5.5A2.5 2.5 0 0 1 5.5 3H13q1.5 0 2 1" />;
}

export function EditIcon(props: GlyphProps) {
    return <Icon {...props} path="M14 5.5l4.5 4.5M3 21l1.5-6L16.25 3.25a2 2 0 0 1 2.8 0l1.7 1.7a2 2 0 0 1 0 2.8L9 19.5 3 21ZM14 21h7" />;
}

export function CalendarIcon(props: GlyphProps) {
    return <Icon {...props} path="M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM7.5 2.5V7m9-4.5V7M3 10h18M8 15h2m4 0h2" />;
}

export function ClockIcon(props: GlyphProps) {
    return <Icon {...props} path="M21.5 12A9.5 9.5 0 1 1 2.5 12a9.5 9.5 0 1 1 19 0ZM12 6.5V12l4 2.5" />;
}

export function PlayIcon(props: GlyphProps) {
    return <Icon {...props} path="M6 4.5a1 1 0 0 1 1.5-.9l13 7.5a1 1 0 0 1 0 1.8l-13 7.5a1 1 0 0 1-1.5-.9Z" />;
}

export function PauseIcon(props: GlyphProps) {
    return <Icon {...props} path="M5 4h4v16H5zM15 4h4v16h-4z" />;
}

export function RetryIcon(props: GlyphProps) {
    return <Icon {...props} path="M4 4v6h6M4 10a8.5 8.5 0 1 1 .6 6" />;
}

export function CheckIcon(props: GlyphProps) {
    return <Icon {...props} path="M3.5 12.5 9.5 18l11-12" />;
}

export function CloseIcon(props: GlyphProps) {
    return <Icon {...props} path="M5 5l14 14M5 19 19 5" />;
}

export function PlusIcon(props: GlyphProps) {
    return <Icon {...props} path="M4 12h16M12 4v16" />;
}

export function MinusIcon(props: GlyphProps) {
    return <Icon {...props} path="M4 12h16" />;
}

export function ArrowUpIcon(props: GlyphProps) {
    return <Icon {...props} path="M12 21V3m-7 7 7-7 7 7" />;
}

export function ArrowRightIcon(props: GlyphProps) {
    return <Icon {...props} path="M3 12h18m-7-7 7 7-7 7" />;
}

export function ArrowDownIcon(props: GlyphProps) {
    return <Icon {...props} path="M12 3v18m-7-7 7 7 7-7" />;
}

export function ArrowLeftIcon(props: GlyphProps) {
    return <Icon {...props} path="M21 12H3m7-7-7 7 7 7" />;
}

export function ChevronUpIcon(props: GlyphProps) {
    return <Icon {...props} path="M5 15.5 12 8l7 7.5" />;
}

export function ChevronRightIcon(props: GlyphProps) {
    return <Icon {...props} path="M8.5 5 16 12l-7.5 7" />;
}

export function ChevronDownIcon(props: GlyphProps) {
    return <Icon {...props} path="M5 8.5 12 16l7-7.5" />;
}

export function ChevronLeftIcon(props: GlyphProps) {
    return <Icon {...props} path="M15.5 5 8 12l7.5 7" />;
}

export function HomeIcon(props: GlyphProps) {
    return <Icon {...props} path="M2 11 12 2.5 22 11M4.5 9v10a2 2 0 0 0 2 2H10v-7h4v7h3.5a2 2 0 0 0 2-2V9" />;
}

export function MenuIcon(props: GlyphProps) {
    return <Icon {...props} path="M3 5h18M3 12h18M3 19h13" />;
}

export function MoreIcon(props: GlyphProps) {
    return <Icon {...props} path="M5 12h.2m6.7 0h.2m6.7 0h.2" />;
}

export function UserIcon(props: GlyphProps) {
    return <Icon {...props} path="M16.5 7.5a4.5 4.5 0 1 1-9 0 4.5 4.5 0 1 1 9 0ZM4 21a8.25 6.5 0 0 1 16 0" />;
}

export function FilterIcon(props: GlyphProps) {
    return <Icon {...props} path="M2.5 4h19l-7.25 8v6L9.75 21v-9Z" />;
}

export function SortIcon(props: GlyphProps) {
    return <Icon {...props} path="M6.5 21V3L3 6.5m3.5-3.5 3.5 3.5m7.5-3.5v18L14 17.5m3.5 3.5 3.5-3.5" />;
}

export function LinkIcon(props: GlyphProps) {
    return <Icon {...props} path="M9 15l6-6M7.5 10.5l-3 3a4.25 4.25 0 0 0 6 6l3-3M10.5 7.5l3-3a4.25 4.25 0 0 1 6 6l-3 3" />;
}

export function SettingsIcon(props: GlyphProps) {
    return <Icon {...props} path="M3 6h3m5 0h10M3 18h10m5 0h3M11 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM18 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z" />;
}

export function StarIcon(props: GlyphProps) {
    return <Icon {...props} path="M12 2.5l3 6 6.5 1-4.75 4.6 1.1 6.65L12 17.6l-5.85 3.15 1.1-6.65L2.5 9.5 9 8.5Z" />;
}

export function SuccessIcon(props: GlyphProps) {
    return <Icon {...props} filled path="M22.5 12a10.5 10.5 0 1 1-21 0 10.5 10.5 0 1 1 21 0ZM6.2 12.5l4 4 7.8-8-1.5-1.4-6.3 6.5-2.5-2.5Z" />;
}

export function InfoIcon(props: GlyphProps) {
    return <Icon {...props} filled path="M22.5 12a10.5 10.5 0 1 1-21 0 10.5 10.5 0 1 1 21 0ZM10.9 10.5h2.2v7h-2.2ZM13.4 7.3a1.4 1.4 0 1 1-2.8 0 1.4 1.4 0 1 1 2.8 0Z" />;
}

export function WarningIcon(props: GlyphProps) {
    return <Icon {...props} filled path="M22.5 12a10.5 10.5 0 1 1-21 0 10.5 10.5 0 1 1 21 0ZM10.9 6.5h2.2v7h-2.2ZM13.4 16.7a1.4 1.4 0 1 1-2.8 0 1.4 1.4 0 1 1 2.8 0Z" />;
}

export function ErrorIcon(props: GlyphProps) {
    return <Icon {...props} filled path="M22.5 12a10.5 10.5 0 1 1-21 0 10.5 10.5 0 1 1 21 0ZM7 8.5 8.5 7l3.5 3.5L15.5 7 17 8.5 13.5 12l3.5 3.5-1.5 1.5-3.5-3.5L8.5 17 7 15.5l3.5-3.5Z" />;
}

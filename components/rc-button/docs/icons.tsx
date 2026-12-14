/** Local, decorative paths for the button examples. */
function icon(d: string) {
    return function DemoIcon() {
        return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={d} />
        </svg>;
    };
}

export const Bold = icon('M6 4h7a4 4 0 0 1 0 8H6zm0 8h8a4 4 0 0 1 0 8H6z');
export const Italic = icon('M10 4h9M5 20h9M14.5 4l-5 16');
export const Underline = icon('M6 3v8a6 6 0 0 0 12 0V3M4 21h16');
export const Plus = icon('M12 4v16M4 12h16');
export const Pencil = icon('M4 16 16 4l4 4L8 20H4zM13 7l4 4');
export const Trash2 = icon('M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7');
export const Search = icon('M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0zm-2 5 6 6');
export const Settings = icon('M4 7h7m5 0h4M4 17h3m5 0h8M16 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0zM12 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0z');
export const ArrowRight = icon('M4 12h16m-7-7 7 7-7 7');
export const ChevronDown = icon('M5 9l7 7 7-7');
export const Download = icon('M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4');
export const Lollipop = icon('M21 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0zM3 21l6-6m5-5c-3-3 4-5 4 0s-8 6-9 0');
export const ExternalLink = icon('M13 4h7v7M20 4 10 14m-1-9H4v15h15v-5');
export const AlignLeft = icon('M4 5h16M4 10h11M4 15h16M4 20h8');
export const AlignCenter = icon('M4 5h16M7 10h10M4 15h16M8 20h8');
export const AlignRight = icon('M4 5h16M9 10h11M4 15h16M12 20h8');

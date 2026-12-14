const icons = {
    save: "M4 3h12l5 5v11a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2M8 3v6h8V3M7 21v-8h10v8",
    columns: "M3 6a2 2 0 012-2h14a2 2 0 012 2v12a2 2 0 01-2 2H5a2 2 0 01-2-2zM9 4v16M15 4v16",
    mix: "M4 6h8m4 0h4M4 12h2m4 0h10M4 18h10m4 0h2M16 6a2 2 0 11-4 0 2 2 0 014 0M10 12a2 2 0 11-4 0 2 2 0 014 0M18 18a2 2 0 11-4 0 2 2 0 014 0",
    mono: "M12 3a9 9 0 100 18 9 9 0 000-18M12 3v18M15 6v12M18 8v8",
    type: "M4 8V5h16v3M12 5v14m-4 0h8",
    refresh: "M4 10a8 8 0 0113.5-3.5L20 9M20 4v5h-5M4 15l2.5 2.5A8 8 0 0020 14M4 20v-5h5",
    grid: "M3 4a1 1 0 011-1h5a1 1 0 011 1v5a1 1 0 01-1 1H4a1 1 0 01-1-1zM14 4a1 1 0 011-1h5a1 1 0 011 1v5a1 1 0 01-1 1h-5a1 1 0 01-1-1zM3 15a1 1 0 011-1h5a1 1 0 011 1v5a1 1 0 01-1 1H4a1 1 0 01-1-1zM14 15a1 1 0 011-1h5a1 1 0 011 1v5a1 1 0 01-1 1h-5a1 1 0 01-1-1z",
    account: "M16 8a4 4 0 11-8 0 4 4 0 018 0zM4 21a8 6 0 0116 0",
    data: "M3 5a2 2 0 012-2h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2zM3 9h18M9 9v12M3 15h18",
    studio: "M3 8h18M3 16h18M8 4v8m8 0v8M6 6h4v4H6zM14 14h4v4h-4z",
    sun: "M17 12a5 5 0 11-10 0 5 5 0 0110 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5",
    moon: "M21 13a9 9 0 11-10-10A8 8 0 0021 13Z",
    reset: "M4 10a8.5 8.5 0 11.8 7M4 4v6h6",
    plus: "M12 5v14M5 12h14", minus: "M5 12h14", check: "M5 12l4 4L19 6",
    close: "M6 6l12 12M6 18L18 6", arrow: "M5 12h14m-6-6 6 6-6 6",
    down: "m6 9 6 6 6-6", download: "M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 002 2h12a2 2 0 002-2v-4",
    star: "M12 2l3 6.4 7 .9-5.1 5 1.3 7L12 18l-6.2 3.3 1.3-7L2 9.3l7-.9z",
    heart: "M12 21S2 15 2 8.5C2 3 9 1.4 12 6c3-4.6 10-3 10 2.5C22 15 12 21 12 21Z",
    mail: "M3 7a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2zM3 7l9 6 9-6",
    search: "M18 10.5a7.5 7.5 0 11-15 0 7.5 7.5 0 0115 0M16 16l5 5",
    image: "M3 5a2 2 0 012-2h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2zM3 17l5-5 3 3 4-5 6 7M10 8a1 1 0 11-2 0 1 1 0 012 0",
    more: "M5 11a1 1 0 100 2 1 1 0 000-2M12 11a1 1 0 100 2 1 1 0 000-2M19 11a1 1 0 100 2 1 1 0 000-2",
    edit: "M4 16L16 4q2-2 4 0t0 4L8 20l-5 1zM14 6l4 4",
    archive: "M3 4h18v5H3zM5 9v11h14V9m-9 5h4",
    copy: "M8 8h12v13H8zM4 16H3V3h12v1",
    bell: "M4 17l2-4V9a6 6 0 0112 0v4l2 4H4m6 3q2 2 4 0",
    bolt: "M13 2L4 14h7l-1 8 10-13h-8z",
    eye: "M2 12Q12-3 22 12 12 27 2 12ZM15 12a3 3 0 11-6 0 3 3 0 016 0",
    sort: "M8 3v18m-4-4 4 4 4-4m4-14v18m-4-14 4-4 4 4",
    panel: "M3 5a2 2 0 012-2h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2zM3 9h18m-5 0v12",
    globe: "M22 12a10 10 0 11-20 0 10 10 0 0120 0M2 12h20M12 2q-9 10 0 20 9-10 0-20",
    layers: "M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5",
    lock: "M5 10h14v11H5zM8 10V7a4 4 0 018 0v3m-4 4v3",
};

export type Glyph = keyof typeof icons;

export default function Icon({ name, size = 17, solid = false }: { name: Glyph; size?: number; solid?: boolean }) {
    return <svg width={size} height={size} viewBox="0 0 24 24" stroke="currentColor"
        fill={solid ? "currentColor" : "none"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
        aria-hidden="true" focusable="false"><path d={icons[name]} /></svg>;
}

import { cx } from "@crab-dev/css";
import * as layoutStyles from "./styles/layout.js";
type IconName = "home" | "start" | "components" | "design" | "learn" | "tools" | "code" | "overview" | "up" | "close" | "refresh" | "copy" | "prototype" | "preview";

/** Small, decorative icons; their containing controls provide the accessible names. */
export default function SiteIcon({ name }: { name: IconName }) {
    return <svg viewBox="0 0 24 24" className={cx(layoutStyles.siteIcon, "crab-docs-site-icon")} aria-hidden="true" focusable="false">
        {name === "home" && <><circle cx="12" cy="12" r="9" /><path d="M15 8a5 5 0 1 0 0 8" /></>}
        {name === "start" && <>{[5, 12, 19].flatMap(x => [5, 12, 19].map(y => <circle key={`${x}-${y}`} cx={x} cy={y} r="1" />))}</>}
        {name === "components" && <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /><path d="M17.5 2 22 6.5 17.5 11 13 6.5Z" /></>}
        {name === "copy" && <><rect x="8" y="8" width="13" height="13" rx="2.5" /><path d="M4.5 16A2 2 0 0 1 3 14V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 1.5" /></>}
        {name === "design" && <><circle cx="12" cy="12" r="9" /><path d="M12 3v18M3 12h9" /></>}
        {name === "learn" && <><path d="M5 3h14v18H5zM9 3v8l3-2 3 2V3" /></>}
        {name === "tools" && <><path d="M4 7h16M4 17h16" /><circle cx="9" cy="7" r="3" /><circle cx="16" cy="17" r="3" /></>}
        {name === "code" && <path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-12-2 14" />}
        {name === "prototype" && <><path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5" /></>}
        {name === "preview" && <><rect x="2.5" y="4" width="19" height="16" rx="3" /><path d="m10 9 5 3-5 3z" /></>}
        {name === "overview" && <><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7v1" /></>}
        {name === "up" && <path d="M5 4h14M12 20V8m-5 5 5-5 5 5" />}
        {name === "close" && <path d="m6 6 12 12M6 18 18 6" />}
        {name === "refresh" && <path d="M20 5v6h-6m6 0a8 8 0 1 0-1.6 6" />}
    </svg>;
}

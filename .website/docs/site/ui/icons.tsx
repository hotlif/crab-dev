import { cx } from "@crab-dev/css";
import * as baseStyles from "../styles/base.js";
import * as layoutStyles from "../styles/layout.js";
import * as responsiveStyles from "../styles/responsive.js";

export function GitHubIcon() {
    return <svg className={layoutStyles.githubIcon} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 1a11 11 0 0 0-3.48 21.44c.55.1.75-.24.75-.53v-2.05c-3.06.66-3.7-1.3-3.7-1.3-.5-1.27-1.22-1.61-1.22-1.61-1-.68.08-.67.08-.67 1.1.08 1.69 1.14 1.69 1.14.98 1.68 2.58 1.2 3.2.92.1-.71.38-1.2.7-1.47-2.44-.28-5.01-1.22-5.01-5.44 0-1.2.43-2.18 1.14-2.95-.11-.28-.5-1.4.11-2.92 0 0 .93-.3 3.03 1.13a10.5 10.5 0 0 1 5.51 0c2.1-1.43 3.02-1.13 3.02-1.13.61 1.52.23 2.64.11 2.92a4.24 4.24 0 0 1 1.14 2.95c0 4.23-2.58 5.16-5.03 5.43.4.35.75 1.01.75 2.04v3.01c0 .29.2.64.76.53A11 11 0 0 0 12 1Z" />
    </svg>;
}

export function SearchIcon() {
    return (
        <svg className={baseStyles.searchIcon} viewBox="0 0 20 20" aria-hidden="true"
            fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <circle cx="8.5" cy="8.5" r="5.5" />
            <path d="m13 13 4 4" />
        </svg>
    );
}

export function NavigationChevron() {
    return (
        <svg className={cx(baseStyles.sectionChevron, responsiveStyles.sectionChevron, "crab-docs-section-chevron")} viewBox="0 0 16 16" aria-hidden="true"
            fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="m6 4 4 4-4 4" />
        </svg>
    );
}

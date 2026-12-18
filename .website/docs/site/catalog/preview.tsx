import * as catalogStyles from "../catalogStyles.js";
import { inputPreviews } from "./input.js";
import { displayPreviews, feedbackPreviews } from "./display.js";
import { navigationPreviews, layoutPreviews, dataPreviews } from "./structure.js";
import { foundationPreviews } from "./foundation.js";
import DesignPreview from "./designPreview.js";

const previews = {
    ...inputPreviews,
    ...displayPreviews,
    ...feedbackPreviews,
    ...navigationPreviews,
    ...layoutPreviews,
    ...dataPreviews,
    ...foundationPreviews,
};

export type CatalogPreviewName = keyof typeof previews;

export function hasCatalogPreview(name: string): name is CatalogPreviewName {
    return Object.hasOwn(previews, name);
}

export default function CatalogPreview({ name }: { name: CatalogPreviewName }) {
    return (
        <svg viewBox={name === "rc-form" ? "0 0 320 208" : "0 0 240 156"} aria-hidden="true" focusable="false" className={catalogStyles.catalogPreview}>
            {["rc-slider", "rc-switch", "rc-segmented", "rc-tabs"].includes(name) ? <DesignPreview name={name} /> : previews[name]}
        </svg>
    );
}

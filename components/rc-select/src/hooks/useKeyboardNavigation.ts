import { useCell } from "@crab-dev/aot-dom";

import type { FlatOption } from "../types.js";

interface UseKeyboardNavigationOptions {
    filteredOptions: FlatOption[];
    open: boolean;
}

const useKeyboardNavigation = (options: UseKeyboardNavigationOptions) => {
    const [highlightIndex, setHighlightIndex] = useCell(-1);

    const findNextEnabledIndex = (startIndex: number, direction: 1 | -1): number => {
        const { filteredOptions } = options;
        const len = filteredOptions.length;

        if (len === 0) {
            return -1;
        }

        let index = startIndex;

        for (let i = 0; i < len; i += 1) {
            index = ((index + direction) % len + len) % len;
            const opt = filteredOptions[index];

            if (!opt.disabled && !opt.isGroupLabel) {
                return index;
            }
        }

        return -1;
    };

    const moveHighlight = (direction: 1 | -1) => {
        if (!options.open) {
            return;
        }

        setHighlightIndex((prev) => {
            const start = prev === -1
                ? (direction === 1 ? -1 : 0)
                : prev;

            return findNextEnabledIndex(start, direction);
        });
    };

    const resetHighlight = () => {
        setHighlightIndex(-1);
    };

    return {
        get highlightIndex() { return highlightIndex(); },
        get highlightedOption() { return options.filteredOptions[highlightIndex()]; },
        moveHighlight,
        resetHighlight,
        setHighlightIndex,
    };
};

export default useKeyboardNavigation;

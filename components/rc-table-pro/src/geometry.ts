/** Native style objects require units on nonzero CSS lengths. */
export function px(value: string | number | null | undefined) {
    return typeof value === 'number' ? String(value) + 'px' : value;
}

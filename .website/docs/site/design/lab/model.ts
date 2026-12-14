export type Asset = {
    id: number;
    name: string;
    scene: number;
    owner: string;
    state: string;
    date: string;
};

export function profileErrors(name: string, email: string) {
    const errors: { name?: string; email?: string } = {};
    if (!name.trim()) errors.name = "请填写显示名称";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = "请输入完整的邮箱地址";
    return errors;
}
export function visibleAssets(items: Asset[], query: string, state: string) {
    const term = query.trim().toLowerCase();
    return items.filter(item => (state === "全部状态" || item.state === state)
        && [item.name, item.owner].some(text => text.toLowerCase().includes(term)));
}
export function selectVisible(current: number[], visible: Asset[], checked: boolean) {
    const selection = new Set(current);
    for (const item of visible) {
        if (checked) selection.add(item.id);
        else selection.delete(item.id);
    }
    return [...selection];
}
export function adjustments(exposure: number, contrast: number, saturation: number) {
    if (!exposure && !contrast && !saturation) return "none";
    return `brightness(${100 + exposure}%) contrast(${100 + contrast}%) saturate(${100 + saturation}%)`;
}

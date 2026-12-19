export function scenario(slug, demo, name, verify) {
    return {
        slug, demo, name, checkSite: true,
        run(page, root = page.locator('.demo-default-preview')) {
            return verify(root, page);
        },
    };
}

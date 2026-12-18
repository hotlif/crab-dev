import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { createSecureServer } from 'node:http2';

// Wake only uses verified GETs over same-origin HTTPS. Count real requests
// at the server, since browser events can also include HTTP cache hits.
export async function checkDemoRequests(browser, preview) {
    const pem = execFileSync('openssl', [
        'req', '-x509', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:prime256v1',
        '-nodes', '-subj', '/CN=localhost', '-days', '1', '-keyout', '-', '-out', '-',
    ], { stdio: ['ignore', 'pipe', 'pipe'] });
    const serve = preview.listeners('request')[0];
    const requests = new Map();
    let noStore = false;
    const server = createSecureServer({ key: pem, cert: pem }, (request, response) => {
        if (request.url.startsWith('/federated-demos/')) {
            requests.set(request.url, (requests.get(request.url) ?? 0) + 1);
            if (noStore) {
                const write = response.writeHead.bind(response);
                response.writeHead = (status, headers) => write(status, { ...headers, 'Cache-Control': 'no-store' });
            }
        }
        return serve(request, response);
    });
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    try {
        for (const mode of ['disabled', 'no-store']) {
            requests.clear();
            noStore = mode === 'no-store';
            const page = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
            try {
                const cdp = await page.context().newCDPSession(page);
                await cdp.send('Network.enable');
                await cdp.send('Network.setCacheDisabled', { cacheDisabled: !noStore });
                await cdp.send('Network.emulateNetworkConditions', {
                    offline: false, latency: 300, downloadThroughput: 2500000, uploadThroughput: 1250000,
                });
                await page.goto('https://127.0.0.1:' + server.address().port + '/components/rc-avatar');
                const cards = page.locator('[data-component-demo-id]');
                await cards.first().waitFor({ state: 'attached' });
                assert.equal(await cards.count(), 6);
                for (const card of await cards.all()) {
                    await card.scrollIntoViewIfNeeded();
                    await card.locator('[data-federated-demo][aria-busy="false"] .crab-federated-demo').waitFor();
                }
                assert.ok([...requests.keys()].some(url => url.includes('/remoteEntry.')));
                assert.deepEqual([...requests].filter(([, count]) => count > 1), [], mode);
            } finally {
                await page.close();
            }
        }
    } finally {
        server.close();
    }
}

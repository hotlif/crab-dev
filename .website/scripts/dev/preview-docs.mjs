import { selectFederationResponse } from "@crab-dev/wake/federation/delivery";
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { promisify } from "node:util";
import { brotliCompress, constants, gzip } from "node:zlib";
import path from "node:path";
import { fileURLToPath } from "node:url";

const websiteRoot = fileURLToPath(new URL("../../", import.meta.url));
const types = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript",
    ".mjs": "text/javascript",
    ".css": "text/css",
    ".json": "application/json",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".woff2": "font/woff2",
    ".wasm": "application/wasm",
};

const compressGzip = promisify(gzip);
const compressBrotli = promisify(brotliCompress);

function chooseEncoding(header = "") {
    const weights = new Map();
    for (const item of header.toLowerCase().split(",")) {
        const [name, quality = "1"] = item.trim().split(/\s*;\s*q=/);
        weights.set(name, Number(quality));
    }
    const br = weights.get("br") ?? weights.get("*") ?? 0;
    const gz = weights.get("gzip") ?? weights.get("*") ?? 0;
    if (br > 0 && br >= gz) return "br";
    return gz > 0 ? "gzip" : undefined;
}

async function sendFile(request, response, relative, body, file) {
    const ext = path.extname(relative);
    const immutable = /\.[a-f0-9]{8,}\.(?:m?js|css|woff2)$/.test(relative)
        || /^federated-demos\/(?:[a-z]+\/)?sha384-[a-f0-9]{32}\//.test(relative);
    const headers = {
        "Content-Type": types[ext] ?? "application/octet-stream",
        "Cache-Control": immutable ? "private, max-age=31536000, immutable" : "no-store",
    };
    if (/^federated-demos\/[a-z]+\/sha384-[a-f0-9]{32}\//.test(relative)) {
        const optional = async suffix => {
            try {
                return await readFile(file + suffix);
            } catch (error) {
                if (error.code !== "ENOENT") throw error;
            }
        };
        const [br, gzip] = await Promise.all([optional(".br"), optional(".gz")]);
        const selected = selectFederationResponse(
            { mime: headers["Content-Type"], identity: body, br, gzip }, request.headers["accept-encoding"],
        );
        if (!selected) return response.writeHead(406, { Vary: "Accept-Encoding" }).end();
        return response.writeHead(200, { ...headers, ...selected.headers }).end(selected.body);
    }
    if (body.length >= 1024 && /\.(?:html|m?js|css|json|svg|wasm)$/.test(relative)) {
        headers.Vary = "Accept-Encoding";
        const encoding = chooseEncoding(request.headers["accept-encoding"]);
        if (encoding) {
            headers["Content-Encoding"] = encoding;
            body = encoding === "br"
                ? await compressBrotli(body, { params: { [constants.BROTLI_PARAM_QUALITY]: 4 } })
                : await compressGzip(body);
        }
    }
    response.writeHead(response.statusCode, { ...headers, "Content-Length": body.length });
    response.end(body);
}

export function createDocsPreview({ root = path.resolve(websiteRoot, process.env.DOCS_PREVIEW_DIR ?? "docs-dist"), base = process.env.DOCS_PREVIEW_BASE ?? "" } = {}) {
    root = path.resolve(root);
    base = `/${base.replace(/^\/+|\/+$/g, "")}`;
    return createServer(async (request, response) => {
    try {
        const requestPath = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
        if (base !== "/" && requestPath !== base && !requestPath.startsWith(`${base}/`)) {
            response.writeHead(404).end("页面不在当前部署前缀内。");
            return;
        }
        const pathname = base === "/" ? requestPath : requestPath.slice(base.length) || "/";
        let file = path.resolve(root, `.${pathname}`);
        if (file !== root && !file.startsWith(`${root}${path.sep}`)) {
            response.writeHead(403).end();
            return;
        }
        const info = await stat(file).catch(() => null);
        if (info?.isDirectory()) file = path.join(file, "index.html");
        else if (!info && !path.extname(file)) file = `${file}.html`;
        const body = await readFile(file).catch(async error => {
            if (error.code !== "ENOENT" || path.extname(pathname)) throw error;
            // 交给 Wake 的 NotFound 展示组件，同时保留正确的 HTTP 状态。
            response.statusCode = 404;
            file = path.join(root, "index.html");
            return readFile(file);
        });
        await sendFile(request, response, path.relative(root, file).split(path.sep).join("/"), body, file);
    } catch {
        response
            .writeHead(404, { "Content-Type": "text/plain; charset=utf-8" })
            .end("页面不存在。请先运行 yarn build。");
    }
    });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const port = Number(process.env.DOCS_PREVIEW_PORT ?? 4173);
    createDocsPreview().listen(port, "127.0.0.1", () => console.log(`生产文档预览：http://127.0.0.1:${port}/${(process.env.DOCS_PREVIEW_BASE ?? "").replace(/^\/+|\/+$/g, "")}`));
}

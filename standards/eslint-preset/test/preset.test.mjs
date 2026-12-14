import assert from "node:assert/strict";
import { test } from "node:test";
import { ESLint } from "eslint";
import { Browser, Node } from "../index.mjs";

test("the browser preset parses JSX and keeps TypeScript and import diagnostics", async () => {
    assert.ok(Array.isArray(Browser.aotDom));
    const lint = new ESLint({ overrideConfigFile: true, overrideConfig: Browser.aotDom });
    const [jsx] = await lint.lintText("export const Badge = () => <button title={window.name} />;", { filePath: "badge.jsx" });
    assert.deepEqual(jsx.messages, []);
    const config = await lint.calculateConfigForFile("button.tsx");
    assert.equal(config.rules["import/extensions"][0], 2);
    assert.equal(config.rules["@typescript-eslint/no-unused-vars"][0], 1);
    assert.equal(config.rules["@typescript-eslint/no-explicit-any"][0], 2);
});

test("the Node preset still recognizes Node globals and rejects browser globals", async () => {
    const lint = new ESLint({ overrideConfigFile: true, overrideConfig: Node });
    const [js] = await lint.lintText("process.stdout.write(window.name);", { filePath: "tool.js" });
    assert.deepEqual(js.messages.map(message => message.ruleId), ["no-undef"]);
    assert.match(js.messages[0].message, /window/);
});

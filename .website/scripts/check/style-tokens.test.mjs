import assert from "node:assert/strict";
import semantic from "@crab-dev/rc-token-semantic";
import palette from "@crab-dev/rc-token-global";
import { globalToken, token } from "../../docs/_build/style-tokens.mjs";

function checkValues(subset, contract) {
    for (const [key, value] of Object.entries(subset)) {
        assert.ok(Object.hasOwn(contract, key), key);
        if (typeof value === "object") checkValues(value, contract[key]);
        else assert.equal(value, contract[key], key);
    }
}

checkValues(token, semantic);
checkValues(globalToken, palette);
assert.equal(token.navigation.item.radius, semantic.navigation.item.radius);
assert.equal(globalToken.space[6], palette.space[6]);
assert.ok(!("picker" in token));
assert.ok(!("blue" in globalToken));

// Only the roles used in the initial shell should enter the runtime token map.
assert.deepEqual(Object.keys(token.color.brand), ["primary"]);
assert.deepEqual(Object.keys(token.color.feedback.warning).sort(), ["background", "text"]);
assert.deepEqual(Object.keys(token.typography.body.large).sort(), ["font-size", "line-height"]);
assert.deepEqual(Object.keys(token.typography.label.medium), ["font-size"]);

import assert from 'node:assert/strict';
import test from 'node:test';
import { assertPrepared } from './config.mjs';

test('only restores the exact run, revision and package plan', () => {
    const receipt = { run: '1234', revision: 'head', slugs: ['a', 'b'] };
    assertPrepared(receipt, '1234', 'head', ['a', 'b']);
    assert.throws(() => assertPrepared(receipt, '1235', 'head', ['a', 'b']));
    assert.throws(() => assertPrepared(receipt, '1234', 'base', ['a', 'b']));
    assert.throws(() => assertPrepared(receipt, '1234', 'head', ['a']));
    assert.throws(() => assertPrepared({ ...receipt, run: undefined }, undefined, 'head', ['a', 'b']));
});

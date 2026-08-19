import test from "node:test";
import assert from "node:assert/strict";
import { escapeRawNewlines, firstJsonError } from "../src/jsoncheck.ts";

test("accepts strict json values", () => {
  assert.equal(firstJsonError('{"ok":true,"n":-1.5e2}'), null);
  assert.equal(firstJsonError("[1,2,3]"), null);
});

test("reports the first bad byte for a trailing comma", () => {
  const error = firstJsonError('{"a":1,}');
  assert.notEqual(error, null);
  assert.equal(error?.byte, 7);
  assert.match(error?.message ?? "", /property name|unexpected token/i);
});

test("rejects leading zero", () => {
  const error = firstJsonError('{"n":01}');
  assert.equal(error?.byte, 6);
  assert.match(error?.message ?? "", /number|leading/i);
});

test("rejects raw control characters in strings", () => {
  const error = firstJsonError('{"a":"line\nbreak"}');
  assert.equal(error?.byte, 10);
  assert.match(error?.message ?? "", /control/i);
});

test("escapes newlines only inside strings", () => {
  const input = '{"a":"line\nbreak"}\n{"b":2}\n';
  const repaired = escapeRawNewlines(input);
  assert.equal(repaired.changed, 1);
  assert.equal(firstJsonError(repaired.text.split("\n")[0]), null);
  assert.equal(repaired.text.includes("\nbreak"), false);
});

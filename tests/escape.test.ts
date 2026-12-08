import test from "node:test";
import assert from "node:assert/strict";
import { escapeRawNewlines, firstJsonError } from "../src/jsoncheck.ts";

test("keeps structural newlines", () => {
  const input = '{"a":1}\n{"b":2}\n';
  const repaired = escapeRawNewlines(input);
  assert.equal(repaired.changed, 0);
  assert.equal(repaired.text, input);
});

test("escapes carriage returns in strings", () => {
  const input = '{"a":"x\rY"}';
  const repaired = escapeRawNewlines(input);
  assert.equal(repaired.changed, 1);
  assert.equal(firstJsonError(repaired.text), null);
});

test("reports unterminated strings", () => {
  const error = firstJsonError('{"a":"open}');
  assert.notEqual(error, null);
  assert.match(error?.message ?? "", /unterminated|end of json|unexpected/i);
});

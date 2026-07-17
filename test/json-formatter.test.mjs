import { test } from "node:test";
import assert from "node:assert/strict";
import { formatJson } from "../src/tools/json-formatter.mjs";

test("formatJson formata JSON válido com indentação default", () => {
  const { output, error } = formatJson('{"a":1,"b":[1,2,3]}');
  assert.equal(error, null);
  assert.equal(output, JSON.stringify({ a: 1, b: [1, 2, 3] }, null, 2));
});

test("formatJson respeita indent customizado", () => {
  const { output, error } = formatJson('{"a":1}', { indent: 4 });
  assert.equal(error, null);
  assert.equal(output, JSON.stringify({ a: 1 }, null, 4));
});

test("formatJson retorna erro pra JSON malformado", () => {
  const { output, error } = formatJson("{a:1}");
  assert.equal(output, "");
  assert.ok(error);
});

test("formatJson retorna erro pra input vazio", () => {
  const { output, error } = formatJson("");
  assert.equal(output, "");
  assert.equal(error, "Input is empty.");
});

test("formatJson trata input só com espaços como vazio", () => {
  const { output, error } = formatJson("   \n  ");
  assert.equal(output, "");
  assert.equal(error, "Input is empty.");
});

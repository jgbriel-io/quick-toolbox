import { test } from "node:test";
import assert from "node:assert/strict";
import { encodeUrl, decodeUrl } from "../src/tools/url-encoder.mjs";

test("encodeUrl codifica caracteres reservados", () => {
  const { output, error } = encodeUrl("a b&c=d?e");
  assert.equal(error, null);
  assert.equal(output, "a%20b%26c%3Dd%3Fe");
});

test("encodeUrl/decodeUrl fazem round-trip com input já codificado", () => {
  const original = "hello world & more";
  const { output: encoded } = encodeUrl(original);
  const { output: decoded, error } = decodeUrl(encoded);
  assert.equal(error, null);
  assert.equal(decoded, original);
});

test("encodeUrl trata input vazio como string vazia, sem erro", () => {
  const { output, error } = encodeUrl("");
  assert.equal(output, "");
  assert.equal(error, null);
});

test("decodeUrl retorna erro pra percent-encoding inválido", () => {
  const { output, error } = decodeUrl("%zz");
  assert.equal(output, "");
  assert.ok(error);
});

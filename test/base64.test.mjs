import { test } from "node:test";
import assert from "node:assert/strict";
import { base64Encode, base64Decode } from "../src/tools/base64.mjs";

test("base64Encode codifica texto simples", () => {
  const { output, error } = base64Encode("hello world");
  assert.equal(error, null);
  assert.equal(output, "aGVsbG8gd29ybGQ=");
});

test("base64Encode/base64Decode fazem round-trip com UTF-8", () => {
  const original = "café ☕ 日本語";
  const { output: encoded } = base64Encode(original);
  const { output: decoded, error } = base64Decode(encoded);
  assert.equal(error, null);
  assert.equal(decoded, original);
});

test("base64Encode trata input vazio como string vazia, sem erro", () => {
  const { output, error } = base64Encode("");
  assert.equal(output, "");
  assert.equal(error, null);
});

test("base64Decode trata input vazio como string vazia, sem erro", () => {
  const { output, error } = base64Decode("");
  assert.equal(output, "");
  assert.equal(error, null);
});

test("base64Decode retorna erro pra Base64 inválido", () => {
  const { output, error } = base64Decode("not-valid-base64!!!");
  assert.equal(output, "");
  assert.ok(error);
});

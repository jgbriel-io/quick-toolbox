import { test } from "node:test";
import assert from "node:assert/strict";
import { convertBase } from "../src/tools/number-base-converter.mjs";

test("convertBase decimal -> hex", () => {
  const { output, error } = convertBase("255", "decimal", "hex");
  assert.equal(error, null);
  assert.equal(output, "ff");
});

test("convertBase hex -> decimal", () => {
  const { output, error } = convertBase("ff", "hex", "decimal");
  assert.equal(error, null);
  assert.equal(output, "255");
});

test("convertBase binary -> decimal", () => {
  const { output, error } = convertBase("1010", "binary", "decimal");
  assert.equal(error, null);
  assert.equal(output, "10");
});

test("convertBase rejeita dígito inválido pra base", () => {
  const { error } = convertBase("12g", "hex", "decimal");
  assert.ok(error);
});

test("convertBase rejeita dígito 8 em binário", () => {
  const { error } = convertBase("108", "binary", "decimal");
  assert.ok(error);
});

test("convertBase retorna erro pra input vazio", () => {
  const { error } = convertBase("", "decimal", "hex");
  assert.ok(error);
});

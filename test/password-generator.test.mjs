import { test } from "node:test";
import assert from "node:assert/strict";
import { generatePassword } from "../src/tools/password-generator.mjs";

test("generatePassword respeita o comprimento pedido", () => {
  const { output, error } = generatePassword({ length: 24 });
  assert.equal(error, null);
  assert.equal(output.length, 24);
});

test("generatePassword aplica limites (mínimo 4, máximo 128)", () => {
  assert.equal(generatePassword({ length: 1 }).output.length, 4);
  assert.equal(generatePassword({ length: 9999 }).output.length, 128);
});

test("generatePassword só-números usa apenas dígitos", () => {
  const { output } = generatePassword({ length: 30, lower: false, upper: false, numbers: true, symbols: false });
  assert.match(output, /^[0-9]+$/);
});

test("generatePassword retorna erro quando nenhum charset selecionado", () => {
  const { output, error } = generatePassword({ lower: false, upper: false, numbers: false, symbols: false });
  assert.equal(output, "");
  assert.ok(error);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { validateDocument } from "../src/tools/doc-validator.mjs";

test("validateDocument aceita CPF válido conhecido", () => {
  // 111.444.777-35 é um CPF de teste classicamente válido (dígitos batem)
  const { type, valid } = validateDocument("111.444.777-35");
  assert.equal(type, "CPF");
  assert.equal(valid, true);
});

test("validateDocument rejeita CPF com dígito verificador errado", () => {
  const { valid } = validateDocument("111.444.777-99");
  assert.equal(valid, false);
});

test("validateDocument rejeita CPF com todos dígitos iguais", () => {
  const { valid } = validateDocument("111.111.111-11");
  assert.equal(valid, false);
});

test("validateDocument aceita CNPJ válido conhecido", () => {
  // 11.222.333/0001-81 é um CNPJ de teste classicamente válido
  const { type, valid } = validateDocument("11.222.333/0001-81");
  assert.equal(type, "CNPJ");
  assert.equal(valid, true);
});

test("validateDocument rejeita CNPJ com dígito verificador errado", () => {
  const { valid } = validateDocument("11.222.333/0001-00");
  assert.equal(valid, false);
});

test("validateDocument retorna erro pra tamanho não reconhecido", () => {
  const { type, valid, error } = validateDocument("12345");
  assert.equal(type, null);
  assert.equal(valid, false);
  assert.ok(error);
});

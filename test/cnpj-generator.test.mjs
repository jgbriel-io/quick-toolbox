import { test } from "node:test";
import assert from "node:assert/strict";
import { generateCnpj } from "../src/tools/cnpj-generator.mjs";
import { validateDocument } from "../src/tools/doc-validator.mjs";

test("generateCnpj formata como ##.###.###/####-## por default", () => {
  const cnpj = generateCnpj();
  assert.match(cnpj, /^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/);
});

test("generateCnpj sem formatação retorna 14 dígitos crus", () => {
  const cnpj = generateCnpj({ formatted: false });
  assert.match(cnpj, /^\d{14}$/);
});

test("generateCnpj sempre gera dígito verificador válido", () => {
  for (let i = 0; i < 20; i++) {
    const cnpj = generateCnpj();
    assert.equal(validateDocument(cnpj).valid, true, `${cnpj} deveria ser válido`);
  }
});

test("generateCnpj usa filial 0001", () => {
  const cnpj = generateCnpj({ formatted: false });
  assert.equal(cnpj.slice(8, 12), "0001");
});

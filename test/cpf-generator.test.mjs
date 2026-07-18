import { test } from "node:test";
import assert from "node:assert/strict";
import { generateCpf } from "../src/tools/cpf-generator.mjs";
import { validateDocument } from "../src/tools/doc-validator.mjs";

test("generateCpf formata como ###.###.###-## por default", () => {
  const cpf = generateCpf();
  assert.match(cpf, /^\d{3}\.\d{3}\.\d{3}-\d{2}$/);
});

test("generateCpf sem formatação retorna 11 dígitos crus", () => {
  const cpf = generateCpf({ formatted: false });
  assert.match(cpf, /^\d{11}$/);
});

test("generateCpf sempre gera dígito verificador válido", () => {
  for (let i = 0; i < 20; i++) {
    const cpf = generateCpf();
    assert.equal(validateDocument(cpf).valid, true, `${cpf} deveria ser válido`);
  }
});

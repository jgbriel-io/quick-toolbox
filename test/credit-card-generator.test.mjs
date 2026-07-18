import { test } from "node:test";
import assert from "node:assert/strict";
import { generateCard, isValidLuhn } from "../src/tools/credit-card-generator.mjs";

test("generateCard visa tem 16 dígitos, prefixo 4, e passa Luhn", () => {
  const { number, brand } = generateCard({ brand: "visa" });
  assert.equal(brand, "visa");
  assert.match(number, /^4\d{15}$/);
  assert.equal(isValidLuhn(number), true);
});

test("generateCard mastercard tem 16 dígitos, prefixo 5[1-5], e passa Luhn", () => {
  const { number, brand } = generateCard({ brand: "mastercard" });
  assert.equal(brand, "mastercard");
  assert.match(number, /^5[1-5]\d{14}$/);
  assert.equal(isValidLuhn(number), true);
});

test("generateCard amex tem 15 dígitos, prefixo 34/37, e passa Luhn", () => {
  const { number, brand } = generateCard({ brand: "amex" });
  assert.equal(brand, "amex");
  assert.match(number, /^3[47]\d{13}$/);
  assert.equal(isValidLuhn(number), true);
});

test("generateCard usa visa como fallback pra brand desconhecida", () => {
  const { brand } = generateCard({ brand: "diners" });
  assert.equal(brand, "visa");
});

test("isValidLuhn rejeita número adulterado", () => {
  const { number } = generateCard({ brand: "visa" });
  const tampered = number.slice(0, -1) + (Number(number.at(-1)) === 9 ? "0" : "9");
  assert.equal(isValidLuhn(tampered), false);
});

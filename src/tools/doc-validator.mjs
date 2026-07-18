// Validador de CPF/CNPJ — confere se o dígito verificador bate. Self-contained
// (não importa de cpf-generator/cnpj-generator — cada tool copiado isolado
// pro browser no build). Sem I/O, sem DOM.
function onlyDigits(input) {
  return (input ?? "").replace(/\D/g, "");
}

function calcCpfDigit(base) {
  let sum = 0;
  let weight = base.length + 1;
  for (const d of base) {
    sum += d * weight;
    weight--;
  }
  const rest = sum % 11;
  return rest < 2 ? 0 : 11 - rest;
}

function isValidCpf(digits) {
  if (digits.length !== 11 || /^(\d)\1{10}$/.test(digits)) return false;
  const nums = digits.split("").map(Number);
  const base = nums.slice(0, 9);
  const d1 = calcCpfDigit(base);
  const d2 = calcCpfDigit([...base, d1]);
  return nums[9] === d1 && nums[10] === d2;
}

const WEIGHTS_D1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
const WEIGHTS_D2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

function calcCnpjDigit(base, weights) {
  const sum = base.reduce((acc, d, i) => acc + d * weights[i], 0);
  const rest = sum % 11;
  return rest < 2 ? 0 : 11 - rest;
}

function isValidCnpj(digits) {
  if (digits.length !== 14 || /^(\d)\1{13}$/.test(digits)) return false;
  const nums = digits.split("").map(Number);
  const base = nums.slice(0, 12);
  const d1 = calcCnpjDigit(base, WEIGHTS_D1);
  const d2 = calcCnpjDigit([...base, d1], WEIGHTS_D2);
  return nums[12] === d1 && nums[13] === d2;
}

export function validateDocument(input) {
  const digits = onlyDigits(input);
  if (digits.length === 11) return { type: "CPF", valid: isValidCpf(digits), error: null };
  if (digits.length === 14) return { type: "CNPJ", valid: isValidCnpj(digits), error: null };
  return { type: null, valid: false, error: "Expected 11 digits (CPF) or 14 digits (CNPJ)." };
}

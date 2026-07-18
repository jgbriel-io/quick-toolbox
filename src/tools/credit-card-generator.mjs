// Gerador de número de cartão de teste — válido por Luhn, sem conta real
// por trás. Mesmo padrão dos cartões de teste do Stripe: não serve pra
// compra real, só pra testar validação de formulário/integração de
// pagamento. Sem I/O, sem DOM.
const BRANDS = {
  visa: { prefixes: ["4"], length: 16 },
  mastercard: { prefixes: ["51", "52", "53", "54", "55"], length: 16 },
  amex: { prefixes: ["34", "37"], length: 15 },
};

function randomDigits(n) {
  return Array.from({ length: n }, () => Math.floor(Math.random() * 10));
}

function luhnSum(digits) {
  let sum = 0;
  digits.forEach((d, idxFromLeft) => {
    const posFromRight = digits.length - idxFromLeft;
    let val = d;
    if (posFromRight % 2 === 0) {
      val *= 2;
      if (val > 9) val -= 9;
    }
    sum += val;
  });
  return sum;
}

export function generateCard({ brand = "visa" } = {}) {
  const resolvedBrand = BRANDS[brand] ? brand : "visa";
  const { prefixes, length } = BRANDS[resolvedBrand];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)].split("").map(Number);
  const body = randomDigits(length - prefix.length - 1);
  const partial = [...prefix, ...body, 0];
  const checkDigit = (10 - (luhnSum(partial) % 10)) % 10;
  const digits = [...prefix, ...body, checkDigit];
  return { number: digits.join(""), brand: resolvedBrand };
}

export function isValidLuhn(number) {
  const digits = String(number ?? "").replace(/\D/g, "").split("").map(Number);
  if (!digits.length) return false;
  return luhnSum(digits) % 10 === 0;
}

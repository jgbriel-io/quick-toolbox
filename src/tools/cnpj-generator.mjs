// Gerador de CNPJ — número aleatório com dígito verificador válido, pra
// testar formulário/seed de banco de teste. Não corresponde a empresa real.
// Filial fixa em 0001. Sem I/O, sem DOM.
const WEIGHTS_D1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
const WEIGHTS_D2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

function calcDigit(base, weights) {
  const sum = base.reduce((acc, d, i) => acc + d * weights[i], 0);
  const rest = sum % 11;
  return rest < 2 ? 0 : 11 - rest;
}

export function generateCnpj({ formatted = true } = {}) {
  const base = Array.from({ length: 8 }, () => Math.floor(Math.random() * 10));
  const withBranch = [...base, 0, 0, 0, 1];
  const d1 = calcDigit(withBranch, WEIGHTS_D1);
  const d2 = calcDigit([...withBranch, d1], WEIGHTS_D2);
  const digits = [...withBranch, d1, d2].join("");
  return formatted ? digits.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5") : digits;
}

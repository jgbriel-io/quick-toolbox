// Gerador de CPF — número aleatório com dígito verificador válido, pra
// testar formulário/seed de banco de teste. Não corresponde a pessoa real.
// Sem I/O, sem DOM.
function calcDigit(base) {
  let sum = 0;
  let weight = base.length + 1;
  for (const d of base) {
    sum += d * weight;
    weight--;
  }
  const rest = sum % 11;
  return rest < 2 ? 0 : 11 - rest;
}

export function generateCpf({ formatted = true } = {}) {
  const base = Array.from({ length: 9 }, () => Math.floor(Math.random() * 10));
  const d1 = calcDigit(base);
  const d2 = calcDigit([...base, d1]);
  const digits = [...base, d1, d2].join("");
  return formatted ? digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4") : digits;
}

// Lógica pura do Number Base Converter — decimal/binário/hex/octal.
// Sem I/O, sem DOM.
const BASES = { binary: 2, octal: 8, decimal: 10, hex: 16 };
const PATTERNS = {
  binary: /^[01]+$/,
  octal: /^[0-7]+$/,
  decimal: /^[0-9]+$/,
  hex: /^[0-9a-fA-F]+$/,
};

export function convertBase(input, fromBase, toBase) {
  const trimmed = (input ?? "").trim();
  if (!trimmed) return { output: "", error: "Input is empty." };

  const from = BASES[fromBase];
  const to = BASES[toBase];
  if (!from || !to) return { output: "", error: "Unknown base." };
  if (!PATTERNS[fromBase].test(trimmed)) return { output: "", error: `Invalid ${fromBase} number.` };

  const value = parseInt(trimmed, from);
  return { output: value.toString(to), error: null };
}

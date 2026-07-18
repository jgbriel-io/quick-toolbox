// Lógica pura do Password Generator — sem I/O, sem DOM.
const SETS = {
  lower: "abcdefghijklmnopqrstuvwxyz",
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  numbers: "0123456789",
  symbols: "!@#$%^&*()_+-=[]{}|;:,.<>?",
};

function randomInt(max) {
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return arr[0] % max;
  }
  return Math.floor(Math.random() * max);
}

export function generatePassword({ length = 16, lower = true, upper = true, numbers = true, symbols = true } = {}) {
  const pools = [];
  if (lower) pools.push(SETS.lower);
  if (upper) pools.push(SETS.upper);
  if (numbers) pools.push(SETS.numbers);
  if (symbols) pools.push(SETS.symbols);
  if (!pools.length) return { output: "", error: "Select at least one character set." };

  const parsedLength = Number(length);
  const n = Math.max(4, Math.min(Number.isFinite(parsedLength) ? parsedLength : 16, 128));
  const alphabet = pools.join("");
  const chars = Array.from({ length: n }, () => alphabet[randomInt(alphabet.length)]);
  return { output: chars.join(""), error: null };
}

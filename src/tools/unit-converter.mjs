// Lógica pura do Unit Converter — comprimento, peso, temperatura.
// Sem I/O, sem DOM.
const LENGTH_TO_METERS = { mm: 0.001, cm: 0.01, m: 1, km: 1000, in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344 };
const WEIGHT_TO_GRAMS = { mg: 0.001, g: 1, kg: 1000, oz: 28.3495, lb: 453.592 };

function convertLinear(value, from, to, table) {
  if (!(from in table) || !(to in table)) return { output: null, error: "Unknown unit." };
  const base = value * table[from];
  return { output: base / table[to], error: null };
}

const TO_CELSIUS = { C: (v) => v, F: (v) => ((v - 32) * 5) / 9, K: (v) => v - 273.15 };
const FROM_CELSIUS = { C: (v) => v, F: (v) => (v * 9) / 5 + 32, K: (v) => v + 273.15 };

function convertTemperature(value, from, to) {
  if (!(from in TO_CELSIUS) || !(to in FROM_CELSIUS)) return { output: null, error: "Unknown unit." };
  const celsius = TO_CELSIUS[from](value);
  return { output: FROM_CELSIUS[to](celsius), error: null };
}

export function convertUnit(value, from, to, category) {
  const n = Number(value);
  if (Number.isNaN(n)) return { output: null, error: "Invalid number." };

  if (category === "length") return convertLinear(n, from, to, LENGTH_TO_METERS);
  if (category === "weight") return convertLinear(n, from, to, WEIGHT_TO_GRAMS);
  if (category === "temperature") return convertTemperature(n, from, to);
  return { output: null, error: "Unknown category." };
}

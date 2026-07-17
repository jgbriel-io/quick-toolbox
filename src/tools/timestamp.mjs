// Lógica pura do Timestamp Converter — importada tanto pela página
// (browser) quanto pelo teste (node:test). Sem I/O, sem DOM.
export function timestampToDate(input) {
  const trimmed = String(input ?? "").trim();
  if (!trimmed) return { output: "", error: "Timestamp is empty." };

  const n = Number(trimmed);
  if (Number.isNaN(n)) return { output: "", error: "Invalid timestamp." };

  const date = new Date(n * 1000);
  if (Number.isNaN(date.getTime())) return { output: "", error: "Timestamp out of range." };

  return { output: date.toISOString(), error: null };
}

export function dateToTimestamp(input) {
  const trimmed = (input ?? "").trim();
  if (!trimmed) return { output: "", error: "Date is empty." };

  const date = new Date(trimmed);
  if (Number.isNaN(date.getTime())) return { output: "", error: "Invalid date." };

  return { output: String(Math.floor(date.getTime() / 1000)), error: null };
}

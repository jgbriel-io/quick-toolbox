// Lógica pura do Regex Tester — importada tanto pela página (browser)
// quanto pelo teste (node:test). Sem I/O, sem DOM.
export function testRegex(pattern, text, flags = "") {
  if (!pattern) return { matches: [], error: "Pattern is empty." };

  const normalizedFlags = flags.includes("g") ? flags : flags + "g";
  let re;
  try {
    re = new RegExp(pattern, normalizedFlags);
  } catch (e) {
    return { matches: [], error: e.message };
  }

  const input = text ?? "";
  const matches = [...input.matchAll(re)].map((m) => ({ match: m[0], index: m.index }));
  return { matches, error: null };
}

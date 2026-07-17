// Lógica pura do JSON Formatter — importada tanto pela página (browser,
// via <script type="module">) quanto pelo teste (node:test). Sem I/O, sem DOM.
export function formatJson(input, { indent = 2 } = {}) {
  const trimmed = (input ?? "").trim();
  if (!trimmed) return { output: "", error: "Input is empty." };

  try {
    const parsed = JSON.parse(trimmed);
    return { output: JSON.stringify(parsed, null, indent), error: null };
  } catch (e) {
    return { output: "", error: e.message };
  }
}

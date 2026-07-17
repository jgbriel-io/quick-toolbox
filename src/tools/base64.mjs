// Lógica pura do Base64 Encoder/Decoder — importada tanto pela página
// (browser, via <script type="module">) quanto pelo teste (node:test).
// Sem I/O, sem DOM. Usa TextEncoder/TextDecoder + btoa/atob (globais em
// browser e Node 18+) pra suportar texto UTF-8 corretamente.
export function base64Encode(text) {
  const input = text ?? "";
  try {
    const bytes = new TextEncoder().encode(input);
    let binary = "";
    for (const b of bytes) binary += String.fromCharCode(b);
    return { output: btoa(binary), error: null };
  } catch (e) {
    return { output: "", error: e.message };
  }
}

export function base64Decode(text) {
  const input = (text ?? "").trim();
  if (!input) return { output: "", error: null };

  try {
    const binary = atob(input);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return { output: new TextDecoder().decode(bytes), error: null };
  } catch {
    return { output: "", error: "Invalid Base64 input." };
  }
}

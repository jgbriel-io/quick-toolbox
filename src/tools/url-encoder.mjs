// Lógica pura do URL Encoder/Decoder — importada tanto pela página
// (browser) quanto pelo teste (node:test). Sem I/O, sem DOM.
export function encodeUrl(text) {
  return { output: encodeURIComponent(text ?? ""), error: null };
}

export function decodeUrl(text) {
  try {
    return { output: decodeURIComponent(text ?? ""), error: null };
  } catch {
    return { output: "", error: "Invalid percent-encoding." };
  }
}

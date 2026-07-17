// Lógica pura do UUID Generator — importada tanto pela página (browser)
// quanto pelo teste (node:test). Sem I/O, sem DOM.
// Usa crypto.randomUUID quando disponível (browser em contexto seguro,
// Node 19+); cai pra um gerador v4 manual caso contrário.
function uuidV4() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function generateUuids(count = 1) {
  const n = Math.max(1, Math.min(Number(count) || 1, 1000));
  return Array.from({ length: n }, uuidV4);
}

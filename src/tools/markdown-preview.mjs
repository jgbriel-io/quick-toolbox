// Lógica pura do Markdown Preview — importada tanto pela página (browser)
// quanto pelo teste (node:test). Sem I/O, sem DOM.
// Parser minimalista feito à mão (sem dependência externa, projeto não
// usa bundler) — cobre o subconjunto mais comum: headings, listas,
// links, negrito/itálico, código inline e parágrafos. HTML de entrada
// é sempre escapado antes de qualquer transformação, e hrefs fora de
// http(s)/mailto/relativo caem pra "#" — evita XSS via markdown colado.
function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeHref(url) {
  const trimmed = url.trim();
  return /^(https?:|mailto:|\/|#)/i.test(trimmed) ? trimmed : "#";
}

function renderInline(text) {
  let out = escapeHtml(text);
  out = out.replace(/`([^`]+)`/g, "<code>$1</code>");
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => `<a href="${safeHref(url)}" target="_blank" rel="noopener">${label}</a>`);
  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, "<em>$1</em>");
  return out;
}

export function renderMarkdown(input) {
  const trimmed = (input ?? "").trim();
  if (!trimmed) return { html: "", error: null };

  const lines = trimmed.split(/\r?\n/);
  const htmlParts = [];
  let listBuffer = [];
  let listType = null;

  function flushList() {
    if (!listBuffer.length) return;
    const tag = listType === "ol" ? "ol" : "ul";
    htmlParts.push(`<${tag}>${listBuffer.map((item) => `<li>${renderInline(item)}</li>`).join("")}</${tag}>`);
    listBuffer = [];
    listType = null;
  }

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();
    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    const unordered = line.match(/^[-*]\s+(.*)$/);
    const ordered = line.match(/^\d+\.\s+(.*)$/);

    if (heading) {
      flushList();
      const level = heading[1].length;
      htmlParts.push(`<h${level}>${renderInline(heading[2])}</h${level}>`);
    } else if (unordered) {
      if (listType && listType !== "ul") flushList();
      listType = "ul";
      listBuffer.push(unordered[1]);
    } else if (ordered) {
      if (listType && listType !== "ol") flushList();
      listType = "ol";
      listBuffer.push(ordered[1]);
    } else if (!line.trim()) {
      flushList();
    } else {
      flushList();
      htmlParts.push(`<p>${renderInline(line)}</p>`);
    }
  }
  flushList();

  return { html: htmlParts.join("\n"), error: null };
}

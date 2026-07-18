// Logica pura do Slugify -- texto -> url-slug. Sem I/O, sem DOM.
const COMBINING_MARKS = /[̀-ͯ]/g;

export function slugify(input) {
  const text = (input ?? "").trim();
  if (!text) return { output: "", error: null };

  const slug = text
    .normalize("NFD")
    .replace(COMBINING_MARKS, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return { output: slug, error: null };
}

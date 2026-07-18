// Lógica pura do Word/Character Counter — sem I/O, sem DOM.
export function countText(input) {
  const text = input ?? "";
  const trimmed = text.trim();

  return {
    words: trimmed ? trimmed.split(/\s+/).length : 0,
    characters: text.length,
    charactersNoSpaces: text.replace(/\s/g, "").length,
    lines: text ? text.split(/\r?\n/).length : 0,
  };
}

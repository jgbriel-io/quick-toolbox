// Lógica pura do Case Converter — camelCase/PascalCase/snake_case/kebab-case.
// Sem I/O, sem DOM.
function splitWords(input) {
  return (input ?? "")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function capitalize(word) {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

export function convertCase(input, targetCase) {
  const words = splitWords(input);
  if (!words.length) return { output: "", error: null };

  switch (targetCase) {
    case "camel":
      return { output: words.map((w, i) => (i === 0 ? w.toLowerCase() : capitalize(w.toLowerCase()))).join(""), error: null };
    case "pascal":
      return { output: words.map((w) => capitalize(w.toLowerCase())).join(""), error: null };
    case "snake":
      return { output: words.map((w) => w.toLowerCase()).join("_"), error: null };
    case "kebab":
      return { output: words.map((w) => w.toLowerCase()).join("-"), error: null };
    default:
      return { output: "", error: "Unknown target case." };
  }
}

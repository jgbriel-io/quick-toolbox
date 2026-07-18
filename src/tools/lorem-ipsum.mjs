// Lógica pura do Lorem Ipsum Generator — sem I/O, sem DOM.
const WORDS = (
  "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod " +
  "tempor incididunt ut labore et dolore magna aliqua ut enim ad minim " +
  "veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea " +
  "commodo consequat duis aute irure in reprehenderit voluptate velit esse " +
  "cillum eu fugiat nulla pariatur excepteur sint occaecat cupidatat non " +
  "proident sunt culpa qui officia deserunt mollit anim id est laborum"
).split(" ");

function randomWord() {
  return WORDS[Math.floor(Math.random() * WORDS.length)];
}

function capitalize(word) {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

function generateSentence(wordCount) {
  const words = Array.from({ length: wordCount }, randomWord);
  words[0] = capitalize(words[0]);
  return words.join(" ") + ".";
}

function clampCount(value, fallback, min, max) {
  const n = Number(value);
  return Math.max(min, Math.min(Number.isFinite(n) ? n : fallback, max));
}

export function generateLoremIpsum({ paragraphs = 3, sentencesPerParagraph = 4 } = {}) {
  const p = clampCount(paragraphs, 3, 1, 50);
  const s = clampCount(sentencesPerParagraph, 4, 1, 20);

  const paras = Array.from({ length: p }, () => {
    const sentences = Array.from({ length: s }, () => generateSentence(6 + Math.floor(Math.random() * 10)));
    return sentences.join(" ");
  });

  return paras.join("\n\n");
}

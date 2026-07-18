import { test } from "node:test";
import assert from "node:assert/strict";
import { generateLoremIpsum } from "../src/tools/lorem-ipsum.mjs";

test("generateLoremIpsum gera a quantidade de parágrafos pedida", () => {
  const text = generateLoremIpsum({ paragraphs: 3 });
  assert.equal(text.split("\n\n").length, 3);
});

test("generateLoremIpsum cada parágrafo começa com maiúscula e frases terminam em ponto", () => {
  const text = generateLoremIpsum({ paragraphs: 1, sentencesPerParagraph: 2 });
  assert.match(text, /^[A-Z]/);
  assert.match(text, /\.\s[A-Z][^.]*\.$/);
});

test("generateLoremIpsum aplica limites (mínimo 1, máximo 50 parágrafos)", () => {
  assert.equal(generateLoremIpsum({ paragraphs: 0 }).split("\n\n").length, 1);
  assert.equal(generateLoremIpsum({ paragraphs: 999 }).split("\n\n").length, 50);
});

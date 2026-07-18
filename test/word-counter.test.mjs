import { test } from "node:test";
import assert from "node:assert/strict";
import { countText } from "../src/tools/word-counter.mjs";

test("countText conta palavras, caracteres e linhas de texto conhecido", () => {
  const result = countText("hello world\nsecond line");
  assert.equal(result.words, 4);
  assert.equal(result.characters, 23);
  assert.equal(result.charactersNoSpaces, 20);
  assert.equal(result.lines, 2);
});

test("countText trata input vazio como tudo zero", () => {
  const result = countText("");
  assert.deepEqual(result, { words: 0, characters: 0, charactersNoSpaces: 0, lines: 0 });
});

test("countText não conta espaços extras como palavra", () => {
  const result = countText("  hello   world  ");
  assert.equal(result.words, 2);
});

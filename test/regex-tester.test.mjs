import { test } from "node:test";
import assert from "node:assert/strict";
import { testRegex } from "../src/tools/regex-tester.mjs";

test("testRegex encontra todas as ocorrências de um padrão válido", () => {
  const { matches, error } = testRegex("\\d+", "a1b22c333");
  assert.equal(error, null);
  assert.equal(matches.length, 3);
  assert.deepEqual(matches.map((m) => m.match), ["1", "22", "333"]);
});

test("testRegex retorna lista vazia quando não há matches", () => {
  const { matches, error } = testRegex("\\d+", "no numbers here");
  assert.equal(error, null);
  assert.deepEqual(matches, []);
});

test("testRegex retorna erro pra sintaxe de regex inválida", () => {
  const { matches, error } = testRegex("(unclosed", "abc");
  assert.deepEqual(matches, []);
  assert.ok(error);
});

test("testRegex retorna erro pra pattern vazio", () => {
  const { error } = testRegex("", "abc");
  assert.ok(error);
});

test("testRegex respeita flags customizadas (case-insensitive)", () => {
  const { matches } = testRegex("abc", "ABC abc", "i");
  assert.equal(matches.length, 2);
});

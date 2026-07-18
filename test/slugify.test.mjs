import { test } from "node:test";
import assert from "node:assert/strict";
import { slugify } from "../src/tools/slugify.mjs";

test("slugify converte espaços e pontuação em hífen", () => {
  const { output, error } = slugify("My Title!");
  assert.equal(error, null);
  assert.equal(output, "my-title");
});

test("slugify remove acentos", () => {
  const { output } = slugify("Café com Açúcar");
  assert.equal(output, "cafe-com-acucar");
});

test("slugify colapsa múltiplos espaços/hífens", () => {
  const { output } = slugify("hello   ---   world");
  assert.equal(output, "hello-world");
});

test("slugify remove hífens nas pontas", () => {
  const { output } = slugify("-hello world-");
  assert.equal(output, "hello-world");
});

test("slugify trata input vazio sem erro", () => {
  const { output, error } = slugify("");
  assert.equal(output, "");
  assert.equal(error, null);
});

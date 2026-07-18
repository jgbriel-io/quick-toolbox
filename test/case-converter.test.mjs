import { test } from "node:test";
import assert from "node:assert/strict";
import { convertCase } from "../src/tools/case-converter.mjs";

test("convertCase -> camelCase", () => {
  const { output, error } = convertCase("hello world", "camel");
  assert.equal(error, null);
  assert.equal(output, "helloWorld");
});

test("convertCase -> PascalCase", () => {
  const { output } = convertCase("hello world", "pascal");
  assert.equal(output, "HelloWorld");
});

test("convertCase -> snake_case", () => {
  const { output } = convertCase("Hello World", "snake");
  assert.equal(output, "hello_world");
});

test("convertCase -> kebab-case", () => {
  const { output } = convertCase("Hello World", "kebab");
  assert.equal(output, "hello-world");
});

test("convertCase reconhece PascalCase/camelCase existente como fronteira de palavra", () => {
  const { output } = convertCase("HelloWorldAgain", "snake");
  assert.equal(output, "hello_world_again");
});

test("convertCase trata input vazio sem erro", () => {
  const { output, error } = convertCase("", "camel");
  assert.equal(output, "");
  assert.equal(error, null);
});

test("convertCase retorna erro pra target case desconhecido", () => {
  const { error } = convertCase("hello", "screaming");
  assert.ok(error);
});

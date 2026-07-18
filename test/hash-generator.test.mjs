import { test } from "node:test";
import assert from "node:assert/strict";
import { generateHash } from "../src/tools/hash-generator.mjs";

test("generateHash MD5 bate com vetores de teste conhecidos", async () => {
  assert.equal((await generateHash("", "MD5")).output, "d41d8cd98f00b204e9800998ecf8427e");
  assert.equal((await generateHash("abc", "MD5")).output, "900150983cd24fb0d6963f7d28e17f72");
  assert.equal(
    (await generateHash("The quick brown fox jumps over the lazy dog", "MD5")).output,
    "9e107d9d372bb6826bd81d3542a419d6"
  );
});

test("generateHash SHA-256 bate com vetor de teste conhecido", async () => {
  const { output, error } = await generateHash("abc", "SHA-256");
  assert.equal(error, null);
  assert.equal(output, "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
});

test("generateHash SHA-1 bate com vetor de teste conhecido", async () => {
  const { output } = await generateHash("abc", "SHA-1");
  assert.equal(output, "a9993e364706816aba3e25717850c26c9cd0d89d");
});

test("generateHash retorna erro pra algoritmo desconhecido", async () => {
  const { error } = await generateHash("abc", "CRC32");
  assert.ok(error);
});

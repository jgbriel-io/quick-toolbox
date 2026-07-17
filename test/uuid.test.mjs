import { test } from "node:test";
import assert from "node:assert/strict";
import { generateUuids } from "../src/tools/uuid.mjs";

const V4_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

test("generateUuids gera um único UUID v4 válido por default", () => {
  const [uuid] = generateUuids();
  assert.match(uuid, V4_REGEX);
});

test("generateUuids gera a quantidade pedida", () => {
  const uuids = generateUuids(10);
  assert.equal(uuids.length, 10);
  for (const uuid of uuids) assert.match(uuid, V4_REGEX);
});

test("generateUuids produz UUIDs únicos dentro de um lote", () => {
  const uuids = generateUuids(50);
  assert.equal(new Set(uuids).size, 50);
});

test("generateUuids aplica limites sensatos (mínimo 1, máximo 1000)", () => {
  assert.equal(generateUuids(0).length, 1);
  assert.equal(generateUuids(-5).length, 1);
  assert.equal(generateUuids(5000).length, 1000);
});

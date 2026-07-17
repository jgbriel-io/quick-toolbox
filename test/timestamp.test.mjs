import { test } from "node:test";
import assert from "node:assert/strict";
import { timestampToDate, dateToTimestamp } from "../src/tools/timestamp.mjs";

test("timestampToDate converte timestamp Unix válido pra ISO", () => {
  const { output, error } = timestampToDate("0");
  assert.equal(error, null);
  assert.equal(output, "1970-01-01T00:00:00.000Z");
});

test("dateToTimestamp converte data válida pra timestamp Unix", () => {
  const { output, error } = dateToTimestamp("2024-01-01T00:00:00.000Z");
  assert.equal(error, null);
  assert.equal(output, "1704067200");
});

test("timestampToDate e dateToTimestamp fazem round-trip", () => {
  const { output: iso } = timestampToDate("1704067200");
  const { output: ts } = dateToTimestamp(iso);
  assert.equal(ts, "1704067200");
});

test("timestampToDate retorna erro pra input inválido/fora de faixa", () => {
  assert.ok(timestampToDate("not-a-number").error);
  assert.ok(timestampToDate("").error);
  assert.ok(timestampToDate("9".repeat(300)).error);
});

test("dateToTimestamp retorna erro pra string de data inválida", () => {
  assert.ok(dateToTimestamp("not-a-date").error);
  assert.ok(dateToTimestamp("").error);
});

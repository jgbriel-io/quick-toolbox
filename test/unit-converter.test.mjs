import { test } from "node:test";
import assert from "node:assert/strict";
import { convertUnit } from "../src/tools/unit-converter.mjs";

test("convertUnit converte comprimento m -> km", () => {
  const { output, error } = convertUnit(1500, "m", "km", "length");
  assert.equal(error, null);
  assert.equal(output, 1.5);
});

test("convertUnit converte peso kg -> lb", () => {
  const { output, error } = convertUnit(1, "kg", "lb", "weight");
  assert.equal(error, null);
  assert.ok(Math.abs(output - 2.20462) < 0.001);
});

test("convertUnit converte temperatura C -> F", () => {
  const { output, error } = convertUnit(100, "C", "F", "temperature");
  assert.equal(error, null);
  assert.equal(output, 212);
});

test("convertUnit converte temperatura C -> K", () => {
  const { output } = convertUnit(0, "C", "K", "temperature");
  assert.equal(output, 273.15);
});

test("convertUnit retorna erro pra unidade desconhecida", () => {
  const { error } = convertUnit(1, "parsec", "m", "length");
  assert.ok(error);
});

test("convertUnit retorna erro pra número inválido", () => {
  const { error } = convertUnit("abc", "m", "km", "length");
  assert.ok(error);
});

test("convertUnit retorna erro pra categoria desconhecida", () => {
  const { error } = convertUnit(1, "m", "km", "volume");
  assert.ok(error);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { convertColor } from "../src/tools/color-converter.mjs";

test("convertColor aceita HEX de 6 dígitos", () => {
  const { hex, rgb, hsl, error } = convertColor("#ff0000");
  assert.equal(error, null);
  assert.equal(hex, "#ff0000");
  assert.equal(rgb, "rgb(255, 0, 0)");
  assert.equal(hsl, "hsl(0, 100%, 50%)");
});

test("convertColor aceita HEX de 3 dígitos e expande", () => {
  const { hex, error } = convertColor("#0f0");
  assert.equal(error, null);
  assert.equal(hex, "#00ff00");
});

test("convertColor aceita rgb()", () => {
  const { hex, hsl, error } = convertColor("rgb(0, 0, 255)");
  assert.equal(error, null);
  assert.equal(hex, "#0000ff");
  assert.equal(hsl, "hsl(240, 100%, 50%)");
});

test("convertColor aceita hsl()", () => {
  const { hex, rgb, error } = convertColor("hsl(0, 100%, 50%)");
  assert.equal(error, null);
  assert.equal(hex, "#ff0000");
  assert.equal(rgb, "rgb(255, 0, 0)");
});

test("convertColor retorna erro pra input vazio", () => {
  const { error } = convertColor("");
  assert.ok(error);
});

test("convertColor retorna erro pra formato não reconhecido", () => {
  assert.ok(convertColor("not-a-color").error);
  assert.ok(convertColor("#ff00").error);
  assert.ok(convertColor("rgb(999, 0, 0)").error);
});

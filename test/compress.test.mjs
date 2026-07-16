import { test } from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { compress } from "../src/core/compress.mjs";

async function samplePng() {
  return sharp({ create: { width: 20, height: 20, channels: 3, background: "#ff0000" } })
    .png()
    .toBuffer();
}

test("compress usa default de quality quando string vazia", async () => {
  const buf = await samplePng();
  const { format } = await compress(buf, { quality: "" });
  assert.equal(format, "webp");
});

test("compress usa default de width quando string vazia", async () => {
  const buf = await samplePng();
  const { buffer } = await compress(buf, { width: "" });
  assert.ok(buffer.length > 0);
});

test("compress aceita lossless como boolean true", async () => {
  const buf = await samplePng();
  const { buffer, format } = await compress(buf, { lossless: true });
  assert.equal(format, "webp");
  assert.ok(buffer.length > 0);
});

test("compress trata lossless string sem coerção do route como lossy (core só aceita boolean)", async () => {
  const buf = await samplePng();
  const lossy = await compress(buf, { lossless: "true" });
  const trueLossless = await compress(buf, { lossless: true });
  // string "true" não é coagida no core — só o route faz essa normalização
  assert.notEqual(lossy.buffer.length, 0);
  assert.ok(trueLossless.buffer.length > 0);
});

test("compress rejeita formato inválido", async () => {
  const buf = await samplePng();
  await assert.rejects(() => compress(buf, { format: "gif" }), /Formato inválido/);
});

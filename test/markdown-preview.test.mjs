import { test } from "node:test";
import assert from "node:assert/strict";
import { renderMarkdown } from "../src/tools/markdown-preview.mjs";

test("renderMarkdown renderiza headings", () => {
  const { html, error } = renderMarkdown("# Title\n## Subtitle");
  assert.equal(error, null);
  assert.equal(html, "<h1>Title</h1>\n<h2>Subtitle</h2>");
});

test("renderMarkdown renderiza lista não ordenada", () => {
  const { html } = renderMarkdown("- one\n- two\n- three");
  assert.equal(html, "<ul><li>one</li><li>two</li><li>three</li></ul>");
});

test("renderMarkdown renderiza links com href seguro", () => {
  const { html } = renderMarkdown("[QuickToolbox](https://quicktoolbox.online)");
  assert.equal(html, '<p><a href="https://quicktoolbox.online" target="_blank" rel="noopener">QuickToolbox</a></p>');
});

test("renderMarkdown bloqueia href javascript: e cai pra #", () => {
  const { html } = renderMarkdown("[click](javascript:alert(1))");
  assert.ok(html.includes('href="#"'));
  assert.ok(!html.includes("javascript:"));
});

test("renderMarkdown trata input vazio sem erro", () => {
  const { html, error } = renderMarkdown("");
  assert.equal(html, "");
  assert.equal(error, null);
});

test("renderMarkdown degrada graciosamente com markdown malformado", () => {
  assert.doesNotThrow(() => renderMarkdown("### \n**unclosed bold\n[bad link("));
  const { html, error } = renderMarkdown("**unclosed bold\n[bad link(");
  assert.equal(error, null);
  assert.equal(typeof html, "string");
});

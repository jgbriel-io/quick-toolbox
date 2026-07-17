// Gera public/tools/<slug>/index.html a partir dos partials compartilhados
// (templates/partials/) + conteúdo específico de cada ferramenta
// (templates/tools/<slug>.html), injetando nav a partir do catálogo central.
// Roda no boot do server — nunca é commitado como output estático, então um
// header/footer editado nunca fica desatualizado numa página já gerada.
import { readFile, writeFile, mkdir, rm, copyFile, access } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { tools } from "../src/catalog/tools.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const OUT_DIR = join(ROOT, "public", "tools");

function buildNav(catalog) {
  const byCategory = new Map();
  for (const tool of catalog) {
    if (!byCategory.has(tool.category)) byCategory.set(tool.category, []);
    byCategory.get(tool.category).push(tool);
  }

  return [...byCategory.entries()]
    .map(([category, items]) => {
      const links = items
        .map((t) => `      <a class="nav-link" href="/tools/${t.slug}/">${t.name}</a>`)
        .join("\n");
      return `    <div class="nav-section">\n      <span class="nav-section-title">${category}</span>\n${links}\n    </div>`;
    })
    .join("\n");
}

async function fileExists(path) {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

export async function buildPages() {
  const [layout, header, footer] = await Promise.all([
    readFile(join(ROOT, "templates/partials/layout.html"), "utf8"),
    readFile(join(ROOT, "templates/partials/header.html"), "utf8"),
    readFile(join(ROOT, "templates/partials/footer.html"), "utf8"),
  ]);

  const headerHtml = header.replace("{{NAV}}", buildNav(tools));

  await rm(OUT_DIR, { recursive: true, force: true });

  for (const tool of tools) {
    const contentPath = join(ROOT, `templates/tools/${tool.slug}.html`);
    const content = await readFile(contentPath, "utf8");

    const page = layout
      .replace("{{TITLE}}", `${tool.name} — QuickToolbox`)
      .replace("{{DESCRIPTION}}", tool.description)
      .replace("{{HEADER}}", headerHtml)
      .replace("{{FOOTER}}", footer)
      .replace("{{CONTENT}}", content);

    const outDir = join(OUT_DIR, tool.slug);
    await mkdir(outDir, { recursive: true });
    await writeFile(join(outDir, "index.html"), page, "utf8");

    const logicSrc = join(ROOT, `src/tools/${tool.slug}.mjs`);
    if (await fileExists(logicSrc)) {
      await copyFile(logicSrc, join(outDir, "logic.mjs"));
    }
  }

  return tools.length;
}

// permite rodar standalone: node scripts/build-pages.mjs
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const count = await buildPages();
  console.log(`✓ ${count} tool page(s) generated.`);
}

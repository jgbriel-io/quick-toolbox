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
const HOME_PATH = join(ROOT, "public", "index.html");
const SITE_URL = process.env.SITE_URL || "https://quicktoolbox.online";

// páginas estáticas fora do catálogo de ferramentas — não entram no nav/home,
// só linkadas manualmente de onde fizer sentido (ex: privacy no footer)
const staticPages = [
  {
    slug: "privacy",
    title: "Privacy Policy — QuickToolbox",
    description: "How QuickToolbox handles uploaded files, cookies, and third-party ad data.",
  },
];

function groupByCategory(catalog) {
  const byCategory = new Map();
  for (const tool of catalog) {
    if (!byCategory.has(tool.category)) byCategory.set(tool.category, []);
    byCategory.get(tool.category).push(tool);
  }
  return byCategory;
}

function buildNav(catalog) {
  return [...groupByCategory(catalog).entries()]
    .map(([category, items]) => {
      const links = items
        .map((t) => `        <a class="nav-link" href="/tools/${t.slug}/"><span class="nav-icon">${t.icon}</span>${t.name}</a>`)
        .join("\n");
      return `    <div class="nav-dropdown">
      <button class="nav-trigger" type="button" aria-expanded="false">
        <span>${category}</span>
        <span class="nav-caret">▾</span>
      </button>
      <div class="nav-menu">
${links}
      </div>
    </div>`;
    })
    .join("\n");
}

function buildHomeContent(catalog) {
  const categories = [...groupByCategory(catalog).entries()];

  const tabs = categories
    .map(
      ([category], i) =>
        `      <button class="home-tab${i === 0 ? " active" : ""}" type="button" role="tab" data-tab="${category}">${category}</button>`
    )
    .join("\n");

  const panels = categories
    .map(([category, items], i) => {
      const cards = items
        .map(
          (t) => `      <a class="tool-card" href="/tools/${t.slug}/" data-category="${category}">
        <span class="tool-card-icon">${t.icon}</span>
        <span class="tool-card-name">${t.name}</span>
        <span class="tool-card-desc">${t.description}</span>
      </a>`
        )
        .join("\n");
      return `  <section class="home-tab-panel${i === 0 ? " active" : ""}" data-panel="${category}">
    <div class="tool-cards">
${cards}
    </div>
  </section>`;
    })
    .join("\n");

  return `<div class="home-page">
  <h1>QuickToolbox</h1>
  <p class="tool-intro">
    Free, browser-based tools for image editing, PDF manipulation, and everyday dev
    tasks. No signup, no upload limits beyond fair use — pick a category below to get started.
  </p>

  <div class="home-tabs" role="tablist">
${tabs}
  </div>
${panels}
</div>

<script type="module">
  const tabs = document.querySelectorAll(".home-tab");
  const panels = document.querySelectorAll(".home-tab-panel");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.classList.remove("active"));
      panels.forEach((p) => p.classList.remove("active"));
      tab.classList.add("active");
      document.querySelector(\`.home-tab-panel[data-panel="\${tab.dataset.tab}"]\`).classList.add("active");
    });
  });
</script>`;
}

function buildSitemap(catalog) {
  const urls = [
    "/",
    ...staticPages.map((p) => `/${p.slug}/`),
    ...catalog.map((t) => `/tools/${t.slug}/`),
  ];
  const entries = urls
    .map((path) => `  <url>\n    <loc>${SITE_URL}${path}</loc>\n  </url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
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

  const homePage = layout
    .replace("{{TITLE}}", "QuickToolbox — Free Online Image, PDF & Dev Tools")
    .replace(
      "{{DESCRIPTION}}",
      "Compress images, merge PDFs, format JSON and more — free browser-based tools, no signup required."
    )
    .replace("{{HEADER}}", headerHtml)
    .replace("{{FOOTER}}", footer)
    .replace("{{CONTENT}}", buildHomeContent(tools));
  await writeFile(HOME_PATH, homePage, "utf8");

  for (const page of staticPages) {
    const content = await readFile(join(ROOT, `templates/pages/${page.slug}.html`), "utf8");
    const html = layout
      .replace("{{TITLE}}", page.title)
      .replace("{{DESCRIPTION}}", page.description)
      .replace("{{HEADER}}", headerHtml)
      .replace("{{FOOTER}}", footer)
      .replace("{{CONTENT}}", content);

    const outDir = join(ROOT, "public", page.slug);
    await mkdir(outDir, { recursive: true });
    await writeFile(join(outDir, "index.html"), html, "utf8");
  }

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

  await writeFile(join(ROOT, "public", "sitemap.xml"), buildSitemap(tools), "utf8");

  return tools.length;
}

// permite rodar standalone: node scripts/build-pages.mjs
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const count = await buildPages();
  console.log(`✓ ${count} tool page(s) generated.`);
}

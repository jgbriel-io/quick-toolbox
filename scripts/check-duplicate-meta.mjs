// Varre todas as páginas geradas e falha (exit 1) se duas páginas
// compartilharem o mesmo <title> ou <meta name="description">.
// Checagem estrutural de SEO, não teste de comportamento de feature —
// roda no CI depois do build, antes do merge.
import { readFile, readdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildPages } from "./build-pages.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const PUBLIC_DIR = join(ROOT, "public");

function extractMeta(html) {
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? null;
  const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? null;
  return { title, description };
}

async function findGeneratedPages() {
  const pages = [{ path: "public/index.html", file: join(PUBLIC_DIR, "index.html") }];

  for (const dir of ["tools", "privacy"]) {
    const dirPath = join(PUBLIC_DIR, dir);
    if (dir === "privacy") {
      pages.push({ path: `public/${dir}/index.html`, file: join(dirPath, "index.html") });
      continue;
    }
    const slugs = await readdir(dirPath);
    for (const slug of slugs) {
      pages.push({ path: `public/${dir}/${slug}/index.html`, file: join(dirPath, slug, "index.html") });
    }
  }

  return pages;
}

function findDuplicates(entries, field) {
  const seen = new Map();
  const duplicates = [];
  for (const entry of entries) {
    const value = entry[field];
    if (!value) continue;
    if (seen.has(value)) {
      duplicates.push({ field, value, pages: [seen.get(value), entry.path] });
    } else {
      seen.set(value, entry.path);
    }
  }
  return duplicates;
}

await buildPages();

const pages = await findGeneratedPages();
const entries = await Promise.all(
  pages.map(async ({ path, file }) => ({ path, ...extractMeta(await readFile(file, "utf8")) }))
);

const duplicates = [...findDuplicates(entries, "title"), ...findDuplicates(entries, "description")];

if (duplicates.length) {
  console.error(`✗ ${duplicates.length} duplicate meta value(s) found:\n`);
  for (const dup of duplicates) {
    console.error(`  [${dup.field}] "${dup.value}"\n    ${dup.pages.join("\n    ")}`);
  }
  process.exit(1);
}

console.log(`✓ ${entries.length} page(s) checked, no duplicate title/description.`);

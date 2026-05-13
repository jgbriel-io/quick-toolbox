---
inclusion: always
---

# Stack Técnica — image-tools

## Versões Exatas

| Camada | Tecnologia | Versão | Notas |
|--------|-----------|--------|-------|
| Runtime | Node.js | ≥18 | ESM nativo (`"type": "module"`) |
| Imagens | sharp | ^0.33 | buffer → buffer, sem estado |
| PDF | pdf-lib | ^1.17 | merge, split, extract, img-to-pdf |
| PDF render | pdfjs-dist + @napi-rs/canvas | latest | pdf-to-img, sem binários nativos |
| Web server | Express | ^4 | rotas em `src/web/routes.mjs` |
| Upload | multer | ^1 | memoryStorage, buffer direto |
| ZIP | jszip | ^3 | output multi-arquivo |
| Linguagem | JavaScript | ESM | `.mjs`, sem TypeScript |
| Gerenciador | npm | — | |

## Módulos — Padrão ESM

Todo arquivo usa `.mjs` e `import`/`export`. Sem `require()`, sem `__dirname` (usar `import.meta.url`).

```js
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
```

## sharp — Padrões de Uso

- Funções core recebem `Buffer`, retornam `Buffer`
- Encadear operações em uma pipeline sharp única
- Sem leitura/escrita de arquivo nas funções core — só no CLI adapter

```js
// ✅ core puro
export async function compress(inputBuffer, { format = 'webp', quality = 82 } = {}) {
  return sharp(inputBuffer).webp({ quality }).toBuffer();
}

// ❌ não ler arquivo no core
export async function compress(filePath) { ... }
```

## Express — Padrões de Uso

- Rotas em `src/web/routes.mjs`, montadas em `server.mjs`
- Upload via `multer({ storage: memoryStorage() })`
- Resposta: `res.download()` para arquivo único, `res.send(zipBuffer)` para ZIP
- Erros: `next(err)` com handler global

## Entradas CLI

- `index.mjs` — entry point CLI
- Argumentos: `node index.mjs <command> <dir> [options]`
- Opções parseadas manualmente (sem biblioteca de args)

# Documentação — QuickToolbox

## Índice

- [Arquitetura](./architecture.md) — camadas, geração de páginas, referência das funções core e client-side
- [Deploy](./deployment.md) — CI, Render, variáveis de ambiente

## Status

| Doc              | Última revisão | Status        |
|-------------------|----------------|---------------|
| architecture.md   | 2026-07-18     | ✅ atualizada |
| deployment.md     | 2026-07-18     | ✅ atualizada |

## Quick guide

```bash
npm install

# Web UI → http://localhost:3001
npm start

# CLI (operações de imagem/PDF)
node index.mjs compress ./public/images --format=avif --quality=75
node index.mjs blur ./public/images --output=blur-map.json
node index.mjs report ./public/images

# Testes + checagem de SEO estrutural
npm test
npm run check:meta
```

Stack: Node.js ESM (`.mjs`, sem TypeScript, sem framework/build step no frontend),
[sharp](https://sharp.pixelplumbing.com/) para imagem, [pdf-lib](https://pdf-lib.js.org/) +
[pdfjs-dist](https://github.com/mozilla/pdf.js) para PDF, Express + Multer para as 13 operações
que precisam de servidor. As 20 dev tools rodam 100% no navegador — ver
[Arquitetura](./architecture.md). Ver [CLAUDE.md](../CLAUDE.md) na raiz para convenções de código.

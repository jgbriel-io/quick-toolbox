# Documentação — QuickToolbox

## Índice

- [Arquitetura](./architecture.md) — camadas, fluxo de request, referência das funções core

## Status

| Doc              | Última revisão | Status        |
|------------------|----------------|---------------|
| architecture.md  | 2026-07-15     | ✅ atualizada |

## Quick guide

```bash
npm install

# Web UI → http://localhost:3000
npm start

# CLI
node index.mjs compress ./public/images --format=avif --quality=75
node index.mjs blur ./public/images --output=blur-map.json
node index.mjs report ./public/images
```

Stack: Node.js ESM (`.mjs`, sem TypeScript), [sharp](https://sharp.pixelplumbing.com/) para imagem,
[pdf-lib](https://pdf-lib.js.org/) + [pdfjs-dist](https://github.com/mozilla/pdf.js) para PDF, Express + Multer
para a web UI. Ver [CLAUDE.md](../CLAUDE.md) na raiz para convenções de código.

---
inclusion: always
---

# Estrutura de Arquivos — image-tools

```
src/
  core/               # Funções puras: (Buffer, opts) → Buffer
    compress.mjs      # PNG/JPG → WebP/AVIF
    resize.mjs        # Redimensionar com fit modes
    rotate.mjs        # Rotacionar / auto-orient EXIF
    grayscale.mjs     # Converter para P&B
    watermark.mjs     # Overlay de texto
    strip-metadata.mjs # Remover EXIF/GPS/ICC
    blur.mjs          # Gerar base64 blur placeholder
    report.mjs        # Analisar tamanho/dimensões (retorna objeto, não Buffer)
    pdf-merge.mjs     # Merge de PDFs
    pdf-split.mjs     # Split por página
    pdf-extract.mjs   # Extrair páginas específicas
    img-to-pdf.mjs    # Imagens → PDF
    pdf-to-img.mjs    # PDF → PNG por página

  cli/                # Adapters CLI: lê dir, chama core, escreve resultado
    compress.mjs
    blur.mjs
    report.mjs

  web/                # Rotas Express
    routes.mjs        # Todas as rotas montadas aqui

public/
  index.html          # Web UI (single file, sem build step)

index.mjs             # Entry point CLI
server.mjs            # Entry point web (Express)
package.json
```

## Convenções

- **`src/core/`** — sem imports de `fs`, `path`, `express`. Só `sharp`, `pdf-lib`, `pdfjs-dist`, `@napi-rs/canvas`, `jszip`
- **`src/cli/`** — usa `fs/promises`, `path`, `glob` ou `readdir` para iterar arquivos
- **`src/web/routes.mjs`** — todas as rotas em um arquivo; multer configurado aqui
- **`public/index.html`** — UI completa em arquivo único, sem framework, sem build
- **`index.mjs`** — switch/case por comando, delega para `src/cli/`
- **`server.mjs`** — monta rotas, serve `public/`, inicia na porta 3000

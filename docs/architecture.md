# Arquitetura

Toolkit local de processamento de imagem/PDF, exposto como CLI e Web UI sobre a mesma lógica de negócio.

## Camadas

```
src/core/   funções puras (Buffer, opts) → Buffer | objeto — sem fs, sem Express
src/cli/    adapter CLI — lê diretório, chama core, escreve resultado em disco
src/web/    adapter web — recebe upload via multer, chama core, responde HTTP
```

`src/core/` não conhece `fs`, `path` ou `express`. Isso é o que permite a mesma função de compressão
rodar tanto no comando `node index.mjs compress` quanto na rota `POST /compress`, sem duplicar lógica.

## Fluxo de request (web)

```
public/index.html
  → POST /compress (multipart, campo "images")
  → src/web/routes.mjs: multer bufferiza o(s) arquivo(s) em memória
  → handleImages() chama src/core/compress.mjs pra cada arquivo em paralelo
  → 1 arquivo  → resposta direta (image/webp ou image/avif)
  → 2+ arquivos → zipados via jszip, resposta application/zip
```

`blur` e `report` fogem desse padrão — retornam JSON (base64 blur placeholder e metadados de tamanho),
não um Buffer de imagem.

## Fluxo de request (CLI)

```
index.mjs
  → switch/case em COMMANDS = { compress, blur, report }
  → src/cli/<comando>.mjs: itera arquivos do diretório com fs/promises
  → chama a função core equivalente por arquivo
  → escreve resultado em disco / imprime relatório
```

Só `compress`, `blur` e `report` têm adapter CLI hoje. `resize`, `rotate`, `grayscale`, `watermark`,
`strip-metadata` e as operações de PDF só estão expostas via web (`src/web/routes.mjs`).

## Referência — `src/core/`

| Função | Assinatura | Retorno |
|--------|-----------|---------|
| `compress` | `(buffer, { format = "webp", quality = 82, width = 1920, lossless })` | `{ buffer, format }` |
| `resize` | `(buffer, { width, height, fit = "inside" })` | `{ buffer, format }` |
| `rotate` | `(buffer, { angle = 90, auto })` | `{ buffer, format }` |
| `grayscale` | `(buffer)` | `{ buffer, format }` |
| `watermark` | `(buffer, { text = "watermark", opacity = 0.5, position = "bottom-right" })` | `{ buffer, format }` |
| `stripMetadata` | `(buffer)` | `{ buffer, format }` |
| `blur` | `(buffer)` | base64 blur placeholder (string) |
| `report` | `(buffer, { filename, size })` | objeto com dimensões, tamanho e economia estimada WebP |
| `pdfMerge` | `(buffers[])` | `Buffer` (PDF único) |
| `pdfSplit` | `(buffer)` | `{ page, buffer }[]` (um PDF por página) |
| `pdfExtract` | `(buffer, pages[])` | `Buffer` (PDF só com as páginas pedidas) |
| `imgToPdf` | `(buffers[])` | `Buffer` (PDF) |
| `pdfToImg` | `(buffer, { scale = 2, pages? })` | `{ page, buffer }[]` (PNG por página) |

`compress` e `resize` fazem `withoutEnlargement: true` — nunca aumentam a imagem além do original.
`watermark` calcula `fontSize` proporcional à largura da imagem (`width * 0.04`) para manter
legibilidade em qualquer resolução.

## Estrutura de arquivos

```
src/
  core/               # (Buffer, opts) → Buffer | objeto
  cli/                # compress.mjs, blur.mjs, report.mjs
  web/routes.mjs       # todas as rotas Express
public/index.html      # UI single-file, sem build
index.mjs               # entry point CLI
server.mjs               # entry point web
```

## Decisões

**pdfjs-dist + @napi-rs/canvas para `pdf-to-img`, não `pdf-poppler`/`imagemagick`** — evita dependência
de binários nativos externos ao ambiente Node, mesmo trade-off sendo renderização mais lenta que
poppler nativo.

**`sharp` como única lib de imagem** — cobre compress/resize/rotate/grayscale/watermark/strip-metadata
num pipeline único encadeável, sem precisar de lib adicional por operação.

**Sem estado, sem banco** — cada request/comando é independente. Não há histórico, fila ou cache
persistente entre execuções.

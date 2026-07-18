# Arquitetura

Hub multi-ferramenta (imagem, PDF, dev tools) servido como páginas geradas em boot, sem framework
nem build step. As 13 operações de imagem/PDF também funcionam como CLI standalone sobre a mesma
lógica de negócio.

## Camadas

```
src/core/     funções puras de imagem/PDF (Buffer, opts) → Buffer | objeto — sem fs, sem Express
src/cli/      adapter CLI — lê diretório, chama core, escreve resultado em disco
src/web/      adapter web — recebe upload via multer, chama core, responde HTTP
src/tools/    funções puras de dev tools client-side (input, opts) → output — sem I/O, sem DOM
src/catalog/  tools.mjs — fonte única de nav, home page e sitemap.xml
templates/    partials compartilhados (layout/header/footer) + conteúdo por ferramenta
scripts/      build-pages.mjs — gera public/index.html e public/tools/<slug>/ no boot
```

`src/core/` não conhece `fs`, `path` ou `express`. Isso permite a mesma função de compressão rodar
tanto no comando `node index.mjs compress` quanto na rota `POST /compress`, sem duplicar lógica.

`src/tools/` segue a mesma regra pro lado client-side, com uma restrição a mais: cada arquivo é
copiado standalone pra `public/tools/<slug>/logic.mjs` no build ([scripts/build-pages.mjs:186](../scripts/build-pages.mjs)),
então nenhum arquivo em `src/tools/` pode importar de um arquivo irmão — validações duplicadas
(ex: dígito verificador de CPF em `cpf-generator.mjs` e `doc-validator.mjs`) são intencionais.

## Geração de páginas (boot)

```
server.mjs
  → buildPages() [scripts/build-pages.mjs], antes de app.listen()
  → lê templates/partials/{layout,header,footer}.html
  → pra cada entrada em src/catalog/tools.mjs:
      injeta {{TITLE}}/{{DESCRIPTION}}/{{HEADER}}/{{FOOTER}}/{{CONTENT}} no layout
      escreve public/tools/<slug>/index.html
      copia src/tools/<slug>.mjs → public/tools/<slug>/logic.mjs (se existir)
  → gera public/index.html (home, abas por categoria) e public/sitemap.xml
  → gera páginas fora do catálogo (ex: public/privacy/) a partir de templates/pages/
```

`public/tools/`, `public/index.html`, `public/sitemap.xml` e `public/privacy/` nunca são commitados
(`.gitignore`). Editar um partial e reiniciar o server é suficiente pra atualizar toda página gerada
— não existe passo de build separado pra esquecer de rodar.

## Fluxo de request — ferramentas de imagem/PDF

```
templates/tools/<slug>.html
  → import { createUploadWidget } from "/shared/upload-widget.mjs"
  → POST /<slug> (multipart, campo "images"/"pdf"/"pdfs" conforme a operação)
  → src/web/routes.mjs: multer bufferiza o(s) arquivo(s) em memória
  → handleImages() chama a função core equivalente pra cada arquivo em paralelo
  → 1 arquivo   → resposta direta (image/webp, image/avif ou application/pdf)
  → 2+ arquivos → zipados via jszip, resposta application/zip
```

`blur` e `report` fogem desse padrão — retornam JSON (base64 blur placeholder e metadados de
tamanho), não um Buffer de imagem. `public/shared/upload-widget.mjs` é o único módulo de
upload/preview, reusado pelas 13 páginas de imagem/PDF — nunca duplicado por página.

## Fluxo de request — dev tools client-side

```
templates/tools/<slug>.html
  → import { fn } from "./logic.mjs"
  → fn(input, opções) roda inteiramente no navegador — nenhum dado sai do cliente
  → resultado escrito direto no DOM
```

Sem servidor envolvido. A mesma função `fn` é testada via `node:test` em `test/<slug>.test.mjs`,
importando `src/tools/<slug>.mjs` diretamente — o código testado é o mesmo que roda em produção.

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

## Referência — `src/core/` (imagem/PDF)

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

## Referência — `src/tools/` (dev tools client-side)

| Função | Assinatura | Retorno |
|--------|-----------|---------|
| `formatJson` | `(input, { indent = 2 })` | `{ output, error }` |
| `base64Encode` / `base64Decode` | `(text)` | `{ output, error }` |
| `generateUuids` | `(count = 1)` | `string[]` |
| `timestampToDate` / `dateToTimestamp` | `(input)` | `{ output, error }` |
| `convertColor` | `(input)` | `{ hex, rgb, hsl, error }` |
| `testRegex` | `(pattern, text, flags = "")` | `{ matches, error }` |
| `renderMarkdown` | `(input)` | `{ html, error }` |
| `encodeUrl` / `decodeUrl` | `(text)` | `{ output, error }` |
| `countText` | `(input)` | `{ words, characters, charactersNoSpaces, lines }` |
| `generateCpf` / `generateCnpj` | `({ formatted = true })` | `string` |
| `validateDocument` | `(input)` | `{ type, valid, error }` |
| `generateCard` | `({ brand = "visa" })` | `{ number, brand }` |
| `generatePassword` | `({ length, lower, upper, numbers, symbols })` | `{ output, error }` |
| `generateHash` | `(input, algorithm = "SHA-256")` | `Promise<{ output, error }>` |
| `generateLoremIpsum` | `({ paragraphs, sentencesPerParagraph })` | `string` |
| `convertUnit` | `(value, from, to, category)` | `{ output, error }` |
| `convertBase` | `(input, fromBase, toBase)` | `{ output, error }` |
| `convertCase` | `(input, targetCase)` | `{ output, error }` |
| `slugify` | `(input)` | `{ output, error }` |

`generateHash` é a única função assíncrona do catálogo — MD5 é implementação própria
(`src/tools/hash-generator.mjs`, verificada contra vetores de teste conhecidos), porque a Web
Crypto API não suporta MD5 nativamente; SHA-1/256/384/512 usam `crypto.subtle.digest`.

## Estrutura de arquivos

```
src/
  core/               # (Buffer, opts) → Buffer | objeto — 13 operações imagem/PDF
  cli/                # compress.mjs, blur.mjs, report.mjs
  web/routes.mjs      # todas as rotas Express
  tools/              # (input, opts) → output — 20 dev tools client-side
  catalog/tools.mjs   # fonte única de nav, home e sitemap
templates/
  partials/           # layout.html, header.html, footer.html
  tools/              # <slug>.html — conteúdo + <script> por ferramenta
  pages/              # páginas fora do catálogo (ex: privacy.html)
scripts/
  build-pages.mjs     # gera public/index.html + public/tools/<slug>/ no boot
  check-duplicate-meta.mjs  # falha se duas páginas tiverem title/description iguais
public/
  shared/             # styles.css, upload-widget.mjs, favicon.svg — servidos como estão
  tools/              # GERADO no boot, não commitado
index.mjs             # entry point CLI
server.mjs            # entry point web
```

## Decisões

**Geração em boot, não build-time commitado** — trade-off aceito: startup do server regenera todas
as páginas (custo desprezível pro tamanho atual do catálogo). Ganho: um partial editado nunca fica
desatualizado numa página já gerada, e não existe passo de build separado pra esquecer.

**pdfjs-dist + @napi-rs/canvas para `pdf-to-img`, não `pdf-poppler`/`imagemagick`** — evita
dependência de binários nativos externos ao ambiente Node, mesmo trade-off sendo renderização mais
lenta que poppler nativo.

**`sharp` como única lib de imagem** — cobre compress/resize/rotate/grayscale/watermark/strip-metadata
num pipeline único encadeável, sem precisar de lib adicional por operação.

**Categorias sem sub-nav aninhado** — Image/PDF/Dev Tools/Generators/Converters aparecem como
dropdown simples no header ([public/shared/nav-dropdown.mjs](../public/shared/nav-dropdown.mjs)),
escala pra dezenas de ferramentas por categoria sem precisar de hierarquia mais funda.

**Sem estado, sem banco** — cada request/comando é independente. Não há histórico, fila ou cache
persistente entre execuções.

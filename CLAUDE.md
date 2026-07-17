# QuickToolbox

Hub web multi-ferramenta (imagem, PDF, dev tools) — cada ferramenta em página própria,
gerada em boot a partir de partials compartilhados. As 13 operações de imagem/PDF
também funcionam como CLI standalone.

## Operações Disponíveis

### Imagem
| Comando | O que faz |
|---------|-----------|
| `compress` | PNG/JPG → WebP ou AVIF |
| `resize` | Redimensionar (inside, cover, contain, fill) |
| `rotate` | Rotacionar por ângulo ou auto-orient EXIF |
| `grayscale` | Converter para P&B |
| `watermark` | Overlay de texto com posição e opacidade |
| `strip-metadata` | Remover EXIF/GPS/ICC |
| `blur` | Gerar base64 blur placeholder para `next/image` |
| `report` | Analisar tamanhos, dimensões e economia WebP estimada |

### PDF
| Comando | O que faz |
|---------|-----------|
| `pdf-merge` | Merge de múltiplos PDFs |
| `pdf-split` | Split em um arquivo por página (ZIP) |
| `pdf-extract` | Extrair páginas específicas |
| `img-to-pdf` | Imagens → PDF |
| `pdf-to-img` | Renderizar páginas como PNG (ZIP) |

### Dev Tools (100% client-side, sem round-trip ao servidor)
| Ferramenta | O que faz |
|------------|-----------|
| `json-formatter` | Formatar/validar JSON |
| `base64` | Encode/decode Base64 |
| `uuid` | Gerar UUID v4 (um ou em lote) |
| `timestamp` | Unix timestamp ↔ data legível |
| `color-converter` | HEX/RGB/HSL com preview visual |
| `regex-tester` | Testar regex contra texto, matches destacados |
| `markdown-preview` | Preview de Markdown ao vivo |
| `url-encoder` | Percent-encode/decode |

Catálogo aberto — cresce continuamente sem teto fixo (ver `docs/prd-quicktoolbox.md`).

## Comandos

```bash
# Web UI
npm start   # → http://localhost:3001

# CLI (operações de imagem/PDF)
node index.mjs <command> <dir> [options]
node index.mjs compress ./images --format=avif --quality=75
node index.mjs blur ./images --output=blur-map.json
```

## Stack Técnica

| Camada | Tecnologia | Versão | Notas |
|--------|-----------|--------|-------|
| Runtime | Node.js | ≥18 | ESM nativo (`"type": "module"`) |
| Imagens | sharp | ^0.34 | buffer → buffer, sem estado |
| PDF | pdf-lib | ^1.17 | merge, split, extract, img-to-pdf |
| PDF render | pdfjs-dist + @napi-rs/canvas | latest | pdf-to-img, sem binários nativos |
| Web server | Express | ^4 | rotas em `src/web/routes.mjs` |
| Upload | multer | ^2 | memoryStorage, buffer direto |
| ZIP | jszip | ^3 | output multi-arquivo |
| Linguagem | JavaScript | ESM | `.mjs`, sem TypeScript |

### Padrão ESM

Todo arquivo usa `.mjs` e `import`/`export`. Sem `require()`, sem `__dirname` (usar `import.meta.url`).

```js
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
```

### sharp — Padrões de Uso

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

### Express — Padrões de Uso

- Rotas em `src/web/routes.mjs`, montadas em `server.mjs`
- Upload via `multer({ storage: memoryStorage() })`
- Resposta: `res.download()` para arquivo único, `res.send(zipBuffer)` para ZIP
- Erros: `next(err)` com handler global

### Entradas CLI

- `index.mjs` — entry point CLI
- Argumentos: `node index.mjs <command> <dir> [options]`
- Opções parseadas manualmente (sem biblioteca de args)

## Estrutura de Arquivos

```
src/
  core/               # Funções puras (imagem/PDF): (Buffer, opts) → Buffer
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

  web/                # Rotas Express (só as 13 operações de imagem/PDF)
    routes.mjs        # Todas as rotas montadas aqui

  tools/              # Funções puras (dev tools client-side): (input, opts) → output
    json-formatter.mjs, base64.mjs, uuid.mjs, timestamp.mjs,
    color-converter.mjs, regex-tester.mjs, markdown-preview.mjs, url-encoder.mjs

  catalog/
    tools.mjs         # Fonte única: nav, home page, sitemap. Add ferramenta = 1 entrada aqui

templates/
  partials/           # layout.html, header.html, footer.html — compartilhados por toda página
  tools/              # <slug>.html — H1, copy, markup do form, <script type="module"> por ferramenta

scripts/
  build-pages.mjs     # Gera public/index.html + public/tools/<slug>/ no boot do server

public/
  shared/
    styles.css        # CSS compartilhado (design tokens, componentes)
    upload-widget.mjs # Wiring de upload/preview reusado pelas 13 páginas de imagem/PDF
  tools/              # GERADO no boot — não commitado (.gitignore)
  index.html          # GERADO no boot — não commitado (.gitignore)

index.mjs             # Entry point CLI
server.mjs            # Entry point web (Express) — roda buildPages() antes de listen()
package.json
```

### Convenções

- **`src/core/`** — sem imports de `fs`, `path`, `express`. Só `sharp`, `pdf-lib`, `pdfjs-dist`, `@napi-rs/canvas`, `jszip`
- **`src/cli/`** — usa `fs/promises`, `path`, `glob` ou `readdir` para iterar arquivos
- **`src/web/routes.mjs`** — todas as rotas em um arquivo; multer configurado aqui
- **`src/tools/`** — mesma regra do `src/core/`: puro, sem I/O, sem DOM. Importado tanto pelo teste (`node:test`) quanto pela página (`<script type="module">`, copiado pra `public/tools/<slug>/logic.mjs` no build)
- **`src/catalog/tools.mjs`** — única fonte de nav/home/sitemap. Nunca duplicar lista de ferramentas em outro lugar
- **`templates/`** — sem lógica condicional além de popular título/meta/H1 por página; qualquer coisa a mais é sinal de "framework escondido"
- **`public/shared/upload-widget.mjs`** — único módulo de upload/preview; nunca duplicar por página de imagem/PDF
- **`public/tools/` e `public/index.html`** — sempre gerados, nunca editados à mão nem commitados
- **`index.mjs`** — switch/case por comando, delega para `src/cli/`
- **`server.mjs`** — roda `buildPages()`, monta rotas, serve `public/`, inicia na porta 3001

## Regras Rígidas

### ✅ Sempre Faça

- **Funções core puras** — `(Buffer, options) → Buffer`. Sem I/O de arquivo, sem estado
- **ESM** — `.mjs`, `import`/`export`, sem `require()`
- **`__dirname` via `import.meta.url`** — não existe em ESM nativo
- **Erros descritivos** — incluir nome do arquivo e operação no message
- **Validar input** — checar mimetype/extensão antes de processar
- **Comentários em português** — explicar o porquê, não o quê

### ❌ Nunca Faça

- **Não ler/escrever arquivo nas funções `src/core/`** — só nos adapters CLI/web
- **Não instalar dependências com binários nativos** — sharp e @napi-rs/canvas já cobrem isso
- **Não usar `require()`** — projeto é ESM puro
- **Não criar arquivos `.ts`** — sem TypeScript neste projeto
- **Não adicionar estado global** — cada operação é stateless
- **Não swallow errors** — sempre propagar ou logar com contexto

### Separação de Responsabilidades

```
src/core/   → lógica pura (buffer → buffer). Sem Express, sem fs, sem path
src/cli/    → lê arquivos, chama core, escreve resultado, loga progresso
src/web/    → recebe upload, chama core, envia resposta
```

Nunca cruzar camadas: core não conhece Express, web não conhece fs diretamente.

### Checklist ao Adicionar Operação de Imagem/PDF

- [ ] Função core em `src/core/<operacao>.mjs` — recebe Buffer, retorna Buffer
- [ ] Adapter CLI em `src/cli/<operacao>.mjs` — lê dir, itera arquivos, chama core
- [ ] Rota web em `src/web/routes.mjs` — upload via multer, chama core, responde
- [ ] Comando registrado em `index.mjs`
- [ ] Página em `templates/tools/<slug>.html`, usando `public/shared/upload-widget.mjs`
- [ ] Entrada em `src/catalog/tools.mjs` (categoria "Image" ou "PDF")
- [ ] README atualizado com exemplo de uso

### Checklist ao Adicionar Dev Tool (client-side)

- [ ] Função pura em `src/tools/<slug>.mjs` — `(input, opções) → output`, sem I/O/DOM
- [ ] Teste em `test/<slug>.test.mjs` — input válido, inválido, vazio (via `node:test`)
- [ ] Página em `templates/tools/<slug>.html` — H1 e copy únicos, `<script type="module">` importando `./logic.mjs`
- [ ] Entrada em `src/catalog/tools.mjs` (categoria "Dev Tools")
- [ ] `npm test` e `npm run build:pages` passam limpo

## Issue Tracker

PRDs e planos grandes vão pro GitHub Issues deste repo (`jgbriel-io/Image-Pdf-Toolset`).
Label de triagem: `ready-for-agent` — aplicada quando o PRD está pronto pra um agente implementar,
sem necessidade de triagem adicional.

## Comportamento do Assistente

### Princípios

- Mudanças mínimas e precisas — não reescrever código que funciona
- Consistência > perfeição
- Reutilizar > reinventar
- Simplicidade — código que você entende em 6 meses

### Ao Editar

- Preservar estrutura existente
- Não refatorar partes não relacionadas
- Verificar se já existe algo similar antes de criar
- Não introduzir novas bibliotecas sem justificativa clara

### Ao Criar

- Seguir padrões existentes (ESM, buffer→buffer, sem I/O no core)
- Reutilizar funções core existentes
- Usar apenas o que está no `package.json`

### Comentários

- Sempre em português
- Explicar o porquê, não o quê
- Apenas em lógica complexa
- Evitar comentários óbvios

### Mapeamento de Intenções

**"tá quebrado" / "não funciona" / "bugou"**
→ Ler o código ao redor, diagnosticar (buffer vazio, opção inválida, erro de path, mimetype errado), aplicar fix mínimo.

**"melhora isso" / "refatora"**
→ Simplificar lógica, remover duplicação, melhorar nomes. Preservar comportamento exatamente.

**"adiciona operação X" (imagem/PDF, precisa de servidor)**
→ Criar `src/core/x.mjs` (puro), `src/cli/x.mjs` (adapter), rota em `src/web/routes.mjs`, registrar em `index.mjs`, página em `templates/tools/x.html` reusando `upload-widget.mjs`, entrada em `src/catalog/tools.mjs`.

**"adiciona ferramenta X" (dev tool, client-side)**
→ Criar `src/tools/x.mjs` (puro, sem I/O/DOM), `test/x.test.mjs`, página em `templates/tools/x.html` com `<script type="module">` importando `./logic.mjs`, entrada em `src/catalog/tools.mjs` categoria "Dev Tools".

**"faz funcionar no CLI e na web"**
→ Lógica no core, adapters separados. Nunca duplicar lógica entre CLI e web.

**"otimiza"**
→ Verificar pipeline sharp (operações encadeadas vs múltiplas instâncias), buffer desnecessário, operações síncronas bloqueando.

Sempre inferir intenção antes de codar. Não fazer perguntas desnecessárias se a intenção está clara.

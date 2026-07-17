# image-tools

Toolkit local para processar imagens e PDFs. Disponível como CLI e Web UI.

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

## Comandos

```bash
# Web UI
npm start   # → http://localhost:3000

# CLI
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

### Convenções

- **`src/core/`** — sem imports de `fs`, `path`, `express`. Só `sharp`, `pdf-lib`, `pdfjs-dist`, `@napi-rs/canvas`, `jszip`
- **`src/cli/`** — usa `fs/promises`, `path`, `glob` ou `readdir` para iterar arquivos
- **`src/web/routes.mjs`** — todas as rotas em um arquivo; multer configurado aqui
- **`public/index.html`** — UI completa em arquivo único, sem framework, sem build
- **`index.mjs`** — switch/case por comando, delega para `src/cli/`
- **`server.mjs`** — monta rotas, serve `public/`, inicia na porta 3000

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

### Checklist ao Adicionar Operação

- [ ] Função core em `src/core/<operacao>.mjs` — recebe Buffer, retorna Buffer
- [ ] Adapter CLI em `src/cli/<operacao>.mjs` — lê dir, itera arquivos, chama core
- [ ] Rota web em `src/web/routes.mjs` — upload via multer, chama core, responde
- [ ] Comando registrado em `index.mjs`
- [ ] README atualizado com exemplo de uso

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

**"adiciona operação X"**
→ Criar `src/core/x.mjs` (puro), `src/cli/x.mjs` (adapter), rota em `src/web/routes.mjs`, registrar em `index.mjs`.

**"faz funcionar no CLI e na web"**
→ Lógica no core, adapters separados. Nunca duplicar lógica entre CLI e web.

**"otimiza"**
→ Verificar pipeline sharp (operações encadeadas vs múltiplas instâncias), buffer desnecessário, operações síncronas bloqueando.

Sempre inferir intenção antes de codar. Não fazer perguntas desnecessárias se a intenção está clara.

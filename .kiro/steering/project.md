---
inclusion: always
---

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
node index.mjs report ./images
```

## Arquitetura

```
core (buffer→buffer) ← compartilhado por CLI e web
cli  (dir adapter)   ← lê arquivos, chama core, escreve resultado
web  (Express routes) ← upload multer, chama core, responde
```

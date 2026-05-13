---
inclusion: always
---

# Regras Rígidas — image-tools

## ✅ Sempre Faça

- **Funções core puras** — `(Buffer, options) → Buffer`. Sem I/O de arquivo, sem estado
- **ESM** — `.mjs`, `import`/`export`, sem `require()`
- **`__dirname` via `import.meta.url`** — não existe em ESM nativo
- **Erros descritivos** — incluir nome do arquivo e operação no message
- **Validar input** — checar mimetype/extensão antes de processar
- **Comentários em português** — explicar o porquê, não o quê

## ❌ Nunca Faça

- **Não ler/escrever arquivo nas funções `src/core/`** — só nos adapters CLI/web
- **Não instalar dependências com binários nativos** — sharp e @napi-rs/canvas já cobrem isso
- **Não usar `require()`** — projeto é ESM puro
- **Não criar arquivos `.ts`** — sem TypeScript neste projeto
- **Não adicionar estado global** — cada operação é stateless
- **Não swallow errors** — sempre propagar ou logar com contexto

## Separação de Responsabilidades

```
src/core/   → lógica pura (buffer → buffer). Sem Express, sem fs, sem path
src/cli/    → lê arquivos, chama core, escreve resultado, loga progresso
src/web/    → recebe upload, chama core, envia resposta
```

Nunca cruzar camadas: core não conhece Express, web não conhece fs diretamente.

## Checklist ao Adicionar Operação

- [ ] Função core em `src/core/<operacao>.mjs` — recebe Buffer, retorna Buffer
- [ ] Adapter CLI em `src/cli/<operacao>.mjs` — lê dir, itera arquivos, chama core
- [ ] Rota web em `src/web/routes.mjs` — upload via multer, chama core, responde
- [ ] Comando registrado em `index.mjs`
- [ ] README atualizado com exemplo de uso

# Deploy

CI roda em GitHub Actions a cada push/PR pra `master`. Deploy é manual via Render, sem domínio
próprio registrado ainda — serve direto do subdomínio `onrender.com`.

## CI

[.github/workflows/ci.yml](../.github/workflows/ci.yml) roda em Node 20:

```bash
npm ci
npm test          # node:test — 102 testes, lógica de imagem/PDF + dev tools
npm run check:meta  # falha se duas páginas geradas tiverem title/description iguais
```

`check:meta` chama `buildPages()` internamente antes de verificar — não depende de um build prévio
no pipeline.

## Render (produção)

Web service Node, sem root directory customizado (build/start rodam na raiz do repo):

| Campo | Valor |
|-------|-------|
| Language | Node |
| Branch | `master` |
| Build Command | `npm install` |
| Start Command | `npm start` |

Render injeta `PORT` automaticamente — `server.mjs` já lê `process.env.PORT \|\| 3001`, nenhuma
configuração extra necessária.

### Variáveis de ambiente

| Variável | Obrigatória | Efeito |
|----------|-------------|--------|
| `SITE_URL` | Não | Base URL usada em `public/sitemap.xml`. Sem essa variável, cai no default `https://quicktoolbox.online` (domínio decidido mas não registrado) — setar pra URL real do deploy evita um sitemap apontando pro domínio errado. |

### Node version

`package.json` fixa `"engines": { "node": ">=20" }` — necessário porque `hash-generator.mjs` usa
`crypto.subtle` (SHA-1/256/384/512), estável só a partir do Node 20. Sem essa pin, plataformas de
deploy podem cair numa versão mais antiga e quebrar em runtime, não em build.

## Verificação pós-deploy

Depois de qualquer deploy, checar:

```bash
curl -s -o /dev/null -w "%{http_code}" https://<url>/
curl -s -o /dev/null -w "%{http_code}" https://<url>/sitemap.xml
```

`sitemap.xml` deve listar URLs com o domínio real do deploy, não o default hardcoded — se estiver
errado, `SITE_URL` não foi setada no ambiente.

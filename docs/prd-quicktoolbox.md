# PRD: QuickToolbox — pivô de image-tools para hub multi-ferramenta

## Problem Statement

O projeto hoje é um toolkit local de imagem/PDF (13 operações) exposto como CLI + SPA single-file.
Funciona, mas é estreito demais como peça de portfólio e não tem caminho pra tráfego real: é uma
única página sem SEO por ferramenta, sem marca própria, e sem nada que o diferencie de qualquer
outro conversor de imagem que existe. Quem chega no repo via busca não encontra nada — a página
única não ranqueia pra nenhuma das dezenas de termos de busca (compress image, json formatter,
base64 encode, uuid generator) que cada operação individual poderia capturar.

O dono do projeto quer: (a) uma peça de portfólio mais impressionante, mostrando variedade de
engenharia, não só uma feature; (b) uma tentativa real de gerar tráfego orgânico e monetizar via
anúncios, competindo — mesmo que como underdog — num nicho de ferramentas online de alto volume
de busca (compressão de imagem, conversão de PDF, dev tools).

## Solution

Rebrand completo para **QuickToolbox** (domínio `quicktoolbox.online`), transformando a SPA única
num hub de mini-ferramentas com página própria indexável por ferramenta. As 13 operações de
imagem/PDF existentes viram as ferramentas "âncora" (mais robustas, únicas que precisam de
servidor) dentro de um catálogo maior que cresce continuamente com ferramentas novas 100%
client-side (JSON formatter, Base64 encode/decode, UUID generator, timestamp converter, color
converter, regex tester, markdown preview, URL encoder — e mais, sem teto fixo).

Sem conta de usuário, sem autenticação, sem banco de dados, sem billing — monetização via
anúncios display (AdSense) rodando em cima de rate-limit por IP que já existe (proteção de abuso,
não controle de acesso). Redesign visual aplicado via design system compartilhado, evitando cara
de template genérico.

Arquitetura mantém a filosofia do projeto — sem framework, sem build tool pesado — usando um
script Node simples (build-time, não runtime) pra injetar header/footer/nav compartilhados em
cada página estática.

## User Stories

1. Como visitante que busca "compress image online" no Google, quero encontrar uma página
   específica de compressão de imagem, pra não precisar navegar por um site genérico até achar
   a feature certa.
2. Como visitante que busca "json formatter online", quero encontrar uma página dedicada ao
   JSON formatter, com title/description que bate exatamente com o que busquei.
3. Como visitante, quero abrir a home do QuickToolbox e ver todas as ferramentas organizadas por
   categoria (imagem, PDF, dev tools, conversores), pra descobrir outras ferramentas úteis.
4. Como visitante, quero que a navegação (header/footer) seja idêntica em todas as páginas, pra
   sentir que é um produto coeso, não páginas soltas.
5. Como visitante, quero comprimir uma imagem PNG/JPG pra WebP ou AVIF, mantendo a funcionalidade
   que já existe hoje.
6. Como visitante, quero redimensionar uma imagem com diferentes fit modes, sem regressão da
   funcionalidade atual.
7. Como visitante, quero rotacionar uma imagem por ângulo ou via auto-orient EXIF.
8. Como visitante, quero converter imagem colorida pra escala de cinza.
9. Como visitante, quero adicionar uma marca d'água de texto configurável numa imagem.
10. Como visitante, quero remover metadados EXIF/GPS de uma imagem antes de compartilhar.
11. Como visitante, quero gerar um blur placeholder base64 pra usar com `next/image`.
12. Como visitante, quero um relatório de tamanho/dimensão/economia estimada da minha imagem.
13. Como visitante, quero juntar múltiplos PDFs num único arquivo.
14. Como visitante, quero dividir um PDF em um arquivo por página.
15. Como visitante, quero extrair páginas específicas de um PDF.
16. Como visitante, quero converter imagens em um PDF.
17. Como visitante, quero renderizar páginas de um PDF como imagens PNG.
18. Como visitante, quero formatar e validar JSON colado, com indicação clara de erro de sintaxe.
19. Como visitante, quero codificar/decodificar texto em Base64 sem enviar meus dados pra nenhum
    servidor (processamento 100% no navegador).
20. Como visitante, quero gerar UUIDs (v4) rapidamente, com opção de gerar múltiplos de uma vez.
21. Como visitante, quero converter timestamp Unix pra data legível e vice-versa.
22. Como visitante, quero converter cores entre HEX/RGB/HSL com preview visual.
23. Como visitante, quero testar uma expressão regex contra um texto de exemplo, vendo matches
    destacados.
24. Como visitante, quero colar Markdown e ver o preview renderizado ao lado.
25. Como visitante, quero codificar/decodificar uma URL (percent-encoding).
26. Como visitante, quero que cada ferramenta client-side funcione mesmo se eu estiver com conexão
    lenta/instável, já que não depende de round-trip ao servidor depois do carregamento inicial.
27. Como visitante em qualquer ferramenta, quero que o site tenha identidade visual consistente
    (paleta, tipografia, espaçamento) — não pareça um projeto genérico gerado por IA.
28. Como visitante, quero que o site seja responsivo e utilizável em mobile, já que parte do
    tráfego de busca chega via celular.
29. Como dono do site, quero adicionar uma ferramenta nova (página + lógica + entrada de
    navegação) sem precisar mexer em nenhuma outra página existente.
30. Como dono do site, quero que cada página tenha title/meta description únicos, verificáveis
    automaticamente (sem duplicata entre páginas).
31. Como dono do site, quero um sitemap.xml gerado automaticamente a partir da lista de
    ferramentas, sem manter isso manualmente.
32. Como dono do site, quero que a lógica de cada ferramenta (tanto imagem/PDF quanto as novas
    client-side) seja testável isoladamente, sem precisar de browser/DOM pra rodar o teste.
33. Como dono do site, quero que o rate-limit e os headers de segurança (helmet/CSP) já
    implementados continuem protegendo as rotas de upload, sem afetar as ferramentas client-side
    que não tocam o servidor.
34. Como dono do site, quero que a suíte de testes existente (`test/compress.test.mjs`) continue
    passando sem alteração de comportamento da API depois da migração de páginas.
35. Como dono do site, quero anúncios display (AdSense) posicionados nas páginas sem quebrar o
    layout ou a experiência de uso das ferramentas.
36. Como dono do site, quero que o rebrand (nome, favicon, footer, docs) seja consistente em todo
    o projeto, sem menções remanescentes ao nome antigo fora do histórico do git.

## Implementation Decisions

- **Esquema de URL**: cada ferramenta vive em `/tools/<slug>/` (achatado, sem categoria no path).
  Categoria existe só como metadado de navegação/UI, não na URL — evita quebrar links se uma
  ferramenta for reclassificada de categoria depois.
- **Mecanismo de página compartilhada**: script Node dev-time (não framework, não build tool em
  runtime) que injeta partials de header/footer/nav num HTML final por ferramenta, gerado antes
  do commit/deploy. Sem lógica condicional além de popular title/meta/H1 por página — qualquer
  coisa além disso é sinal de que virou "framework escondido" e deve ser revisto.
- **Fonte única de navegação**: um catálogo central (dados estruturados — nome, slug, categoria,
  descrição curta por ferramenta) alimenta tanto a navegação/header quanto a geração do
  `sitemap.xml`. Adicionar uma ferramenta = uma entrada nesse catálogo, não edição manual de nav
  em N arquivos.
- **Extração de lógica pura por ferramenta**: tanto as 13 operações de imagem/PDF (já seguem esse
  padrão) quanto cada ferramenta client-side nova devem expor sua lógica central como função pura
  `(input, opções) → output`, importável tanto pelo script do navegador quanto por teste
  automatizado — esse é o seam de teste único do projeto, confirmado com o usuário.
- **Migração das 13 ferramentas existentes**: a API HTTP (`src/web/routes.mjs`) permanece com o
  mesmo contrato — só o front-end é decomposto de SPA única em páginas individuais que continuam
  chamando os mesmos endpoints. Migração em lotes por categoria (imagem, depois PDF), cada lote
  sendo uma fatia completa e verificável.
- **Reuso de UI compartilhada**: componentes de upload/preview repetidos entre as páginas de
  imagem/PDF devem ser extraídos pra um módulo compartilhado, não duplicados página a página.
- **Design visual**: redesign aplicado ao CSS/tokens compartilhados (um lugar, propaga via
  partial pra todas as páginas geradas) — não redesign página por página.
- **Segurança/CSP**: configuração atual do `helmet` libera `'unsafe-inline'` pra script/style
  porque o HTML é inline hoje. Se a nova estrutura mover JS pra arquivos externos por ferramenta,
  isso abre a oportunidade de apertar a CSP removendo `unsafe-inline` — decisão a confirmar durante
  a implementação, não bloqueante.
- **Sem mudança de infraestrutura de dados**: nenhuma ferramenta nova ou existente introduz banco
  de dados, sessão, ou estado persistente. Tudo continua stateless.
- **Modelo de monetização**: anúncios display (AdSense), sem paywall, sem tier pago, sem conta de
  usuário. O rate-limit por IP já implementado (100 req/15min) é a única camada de proteção contra
  abuso — não é controle de acesso a feature.

## Testing Decisions

- **Seam de teste**: lógica pura de cada ferramenta, testada via `node:test` chamando a função
  diretamente — sem servidor, sem browser, sem DOM. Mesmo padrão já usado em
  `test/compress.test.mjs` pras funções de `src/core/`.
- Todo módulo de lógica novo (ferramentas client-side) ganha um arquivo de teste espelhando esse
  padrão — casos de entrada válida, entrada vazia/inválida, e limites conhecidos (ex: JSON
  malformado no formatter, string não-Base64 no decoder).
- Wiring de DOM/evento (clique, render de resultado na tela) **não** é testado automaticamente —
  é responsabilidade do usuário validar visualmente, seguindo a regra já estabelecida no projeto
  de que QA de UI é humano, não automatizado.
- A suíte de API existente (`test/compress.test.mjs`) não deve regredir — nenhuma mudança de
  contrato HTTP é esperada pela migração de página.
- Verificação de unicidade de title/meta description por página pode ser um script simples que
  varre as páginas geradas e falha em duplicata — não é teste de comportamento de feature, é
  checagem estrutural de SEO.

## Out of Scope

- Conta de usuário, autenticação, login.
- Billing, plano pago, freemium com limite trackado por usuário.
- Deploy real / escolha final de hospedagem — Render está com problema de deploy via GitHub no
  momento, pausado; infraestrutura de produção fica pendente, fora deste PRD.
- Registro de domínio e configuração de DNS.
- Conteúdo de blog/artigos como estratégia de SEO de cauda longa — mencionado como direção futura
  possível, mas não faz parte da implementação deste PRD.
- Definição fechada do número final de ferramentas — o catálogo é aberto/contínuo; este PRD cobre
  a arquitetura + migração das 13 existentes + o primeiro lote de ferramentas novas, não um teto
  fixo de "todas as ferramentas do mundo".

## Further Notes

- Contexto de negócio: o nicho (compressão de imagem, conversão de PDF, dev tools) tem volume de
  busca real, mas é dominado por concorrentes estabelecidos (TinyPNG, iLovePDF, Smallpdf,
  it-tools.tech, 10015.io). Ranquear organicamente é esperado ser lento; a estratégia de múltiplas
  ferramentas ajuda a capturar cauda longa (termos menos competitivos) em vez de competir de frente
  pelos termos mais disputados.
- AdSense tende a pagar pouco pra esse tipo de ferramenta (sessão curta, poucas pageviews por
  visita) — expectativa de receita foi definida como baixa/incerta, o objetivo primário é
  portfólio, monetização é bônus especulativo.
- Nome/domínio já decididos nesta conversa: **QuickToolbox**, `quicktoolbox.online` (gTLD,
  evita geo-signal negativo que um `.com.br` teria pra busca internacional).
- Antes de começar a implementação, falta fechar o **MVP de lançamento**: quantas ferramentas
  novas mínimas entram antes do primeiro deploy real, já que o escopo "todas as ferramentas" é
  intencionalmente aberto e sem esse corte vira trabalho sem fim.

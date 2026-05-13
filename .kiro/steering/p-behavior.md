---
inclusion: always
---

# Comportamento do Assistente

## Princípios

- Mudanças mínimas e precisas — não reescrever código que funciona
- Consistência > perfeição
- Reutilizar > reinventar
- Simplicidade — código que você entende em 6 meses

## Ao Editar

- Preservar estrutura existente
- Não refatorar partes não relacionadas
- Verificar se já existe algo similar antes de criar
- Não introduzir novas bibliotecas sem justificativa clara

## Ao Criar

- Seguir padrões existentes (ESM, buffer→buffer, sem I/O no core)
- Reutilizar funções core existentes
- Usar apenas o que está no `package.json`

## Comentários

- Sempre em português
- Explicar o porquê, não o quê
- Apenas em lógica complexa
- Evitar comentários óbvios

## Mapeamento de Intenções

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

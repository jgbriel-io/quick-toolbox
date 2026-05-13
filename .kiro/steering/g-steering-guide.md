---
inclusion: manual
---

# Steering Files — Como Criar e Manter

## Convenção de Nomenclatura

```
g-*.md  →  regras genéricas (agnósticas de projeto)
p-*.md  →  regras do projeto (contexto e convenções específicas)
```

## Front Matter

```yaml
---
inclusion: always      # sempre incluído
---

---
inclusion: fileMatch   # incluído quando arquivo específico está em contexto
fileMatchPattern: ['**/*.mjs']
---

---
inclusion: manual      # só quando referenciado explicitamente no chat
---
```

## Quando Usar Cada Tipo

- `always` — regras que se aplicam a qualquer tarefa (contexto do projeto, comportamento)
- `fileMatch` — regras específicas de arquivo (boas práticas só quando editando `.mjs`)
- `manual` — documentação de referência, guias longos, contexto opcional

## Arquivos Atuais

**Projeto (`p-`) — `inclusion: always`:**
- `p-behavior.md` — como o assistente deve agir, mapeamento de intenções
- `project.md` — visão geral, operações disponíveis, comandos
- `stack.md` — versões exatas, padrões ESM, sharp, Express
- `hard-rules.md` — regras inegociáveis, checklist de operação
- `file-structure.md` — estrutura de pastas e convenções

**Genéricos (`g-`):**
- `g-code-reviewer.md` — checklist de code review (`always`)
- `g-steering-guide.md` — este arquivo (`manual`)

## Boas Práticas

- Ser direto e denso — steering é lido em todo contexto
- Exemplos de código valem mais que explicações longas
- Focar em regras que o AI tende a errar sem o guia
- Atualizar quando padrões do projeto mudarem

---
inclusion: manual
---

# Comando: Adicionar/Atualizar Design Tokens

$ARGUMENTS

Fonte unica de verdade: `src/app/globals.css` — bloco `@theme { ... }`.

## Passos

1. **Leia o `globals.css`** antes de qualquer alteracao para evitar duplicatas.

2. **Adicione o token dentro de `@theme`**:

```css
@theme {
  /* Cor de marca */
  --color-<categoria>-<shade>: oklch(...);

  /* Largura de layout */
  --width-<nome>: <valor>rem;

  /* Radius */
  --radius-<nome>: <valor>rem;

  /* Spacing semantico */
  --spacing-<nome>: <valor>rem;
}
```

3. **Nomenclatura**:
   - Cores: `--color-cafe-500` gera `bg-cafe-500`, `text-cafe-500`, `border-cafe-500`
   - Larguras: `--width-container` use como `max-w-(--width-container)`
   - Radius: `--radius-card` use como `rounded-(--radius-card)` ou `var(--radius-card)`
   - Sempre kebab-case

4. **Cores sempre em OKLCH** — ex: `oklch(38.5% 0.072 47.6)`

5. **Tokens semanticos** apontam para tokens de marca:
```css
--color-primary: var(--color-cafe-500);
--color-accent: var(--color-ouro-500);
```

6. **Dark mode** — atualize o bloco `.dark` em `globals.css` se necessario:
```css
.dark {
  --color-primary: var(--color-ouro-500);
}
```

7. **Nao crie `tailwind.config.js`** — Tailwind v4 le exclusivamente do `globals.css`.

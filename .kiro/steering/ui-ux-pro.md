---
inclusion: manual
---

# UI/UX Pro Max - Design Intelligence

Guia de design para web. Paletas, tipografia, padrões de layout, UX guidelines, acessibilidade.
Stack deste projeto: HTML + CSS vanilla (sem framework). Ignorar seções React/Next.js/Vue/Svelte.

> **Nota:** O script Python de busca não está disponível neste projeto. Usar este arquivo como referência estática — o assistente aplica os princípios diretamente.

## Quando Aplicar

- Redesenhar ou melhorar `public/index.html`
- Escolher paleta de cores e tipografia
- Revisar UX/acessibilidade da interface
- Implementar componentes visuais (botões, cards, formulários)

## Regras por Prioridade

### 1. Acessibilidade (CRÍTICO)

- Contraste mínimo 4.5:1 para texto normal
- Focus rings visíveis em elementos interativos
- `alt` descritivo em imagens
- `aria-label` em botões icon-only
- Tab order segue ordem visual
- `<label>` associado a todo input

### 2. Touch & Interação (CRÍTICO)

- Touch targets mínimo 44×44px
- `cursor-pointer` em elementos clicáveis
- Desabilitar botão durante operação async
- Feedback de erro claro, próximo ao problema
- Estados de loading visíveis

### 3. Performance (ALTO)

- Imagens com lazy loading
- Reservar espaço para conteúdo async (evitar CLS)
- `prefers-reduced-motion` respeitado

### 4. Layout & Responsivo (ALTO)

- `<meta name="viewport" content="width=device-width, initial-scale=1">`
- Fonte mínima 16px no mobile
- Sem scroll horizontal
- Z-index em escala definida (10, 20, 30, 50)

### 5. Tipografia & Cor (MÉDIO)

- Line-height 1.5–1.75 para corpo de texto
- Linha máxima 65–75 caracteres
- Pares de fonte com personalidades compatíveis

### 6. Animação (MÉDIO)

- Micro-interações: 150–300ms
- Usar `transform`/`opacity`, não `width`/`height`
- Skeleton screens ou spinners para loading

## Checklist Pré-Entrega

### Visual
- [ ] Sem emojis como ícones (usar SVG)
- [ ] Hover states sem layout shift
- [ ] Contraste suficiente light e dark

### Interação
- [ ] `cursor-pointer` em tudo clicável
- [ ] Hover com feedback visual claro
- [ ] Transições suaves (150–300ms)
- [ ] Focus visível para navegação por teclado

### Layout
- [ ] Sem conteúdo escondido atrás de elementos fixos
- [ ] Responsivo em 375px, 768px, 1024px, 1440px
- [ ] Sem scroll horizontal no mobile

### Acessibilidade
- [ ] Todas as imagens com alt
- [ ] Inputs com labels
- [ ] Cor não é o único indicador de estado

## Padrões Comuns — HTML/CSS Vanilla

### Botão com estado de loading
```html
<button id="btn" onclick="handleSubmit(this)">
  <span class="btn-text">Processar</span>
  <span class="btn-spinner" hidden>...</span>
</button>
```
```js
function handleSubmit(btn) {
  btn.disabled = true;
  btn.querySelector('.btn-text').hidden = true;
  btn.querySelector('.btn-spinner').hidden = false;
}
```

### Focus ring acessível
```css
:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}
```

### Transição suave
```css
.btn {
  transition: background-color 150ms ease, transform 150ms ease;
}
.btn:hover { transform: translateY(-1px); }
.btn:active { transform: translateY(0); }
```

### Contraste — paleta segura para tool UI
```css
:root {
  --color-bg: #0f1117;
  --color-surface: #1a1d27;
  --color-border: #2d3148;
  --color-primary: #6366f1;   /* indigo */
  --color-text: #e2e8f0;
  --color-muted: #94a3b8;
}
```

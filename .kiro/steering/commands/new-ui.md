---
inclusion: manual
---

# Comando: Novo Componente UI

Cria um novo componente primitivo: $ARGUMENTS

Caminho: `src/components/ui/<Nome>.tsx`

## Regras

- Estenda as props do elemento HTML via `interface <Nome>Props extends HTMLAttributes<HTMLElement>`
- Use `forwardRef` para elementos interativos/focusáveis (buttons, inputs, links)
- Use CVA para variantes e tamanhos
- Use apenas tokens do Tailwind — sem hex ou pixel hardcoded
- Defina `<Nome>.displayName = '<Nome>'` para React DevTools
- Adicione ao barrel `src/components/ui/index.ts`:

```ts
export { <Nome> } from './<Nome>';
```

## Padrão de referência (com CVA)

```tsx
import { forwardRef } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const <nome>Variants = cva('base-classes', {
  variants: {
    variant: {
      default: 'bg-primary text-primary-foreground',
      outline: 'border border-input bg-background',
    },
    size: {
      sm: 'h-8 px-3 text-xs',
      md: 'h-9 px-4',
      lg: 'h-10 px-8',
    },
  },
  defaultVariants: { variant: 'default', size: 'md' },
});

interface <Nome>Props
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof <nome>Variants> {}

const <Nome> = forwardRef<HTMLButtonElement, <Nome>Props>(
  ({ variant, size, className, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(<nome>Variants({ variant, size }), className)}
      {...props}
    />
  )
);

<Nome>.displayName = '<Nome>';
export { <Nome> };
```

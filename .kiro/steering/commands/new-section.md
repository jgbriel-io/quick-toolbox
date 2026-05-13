---
inclusion: manual
---

# Comando: Nova Seção

Cria um novo componente de seção: $ARGUMENTS

Formato esperado: `<feature>/<NomeDaSecao>` — ex: `hero/HeroHeader` ou `contact/ContactForm`

## Passos

1. **Crie o arquivo**: `src/components/sections/<feature>/<NomeDaSecao>.tsx`

2. **Scaffold do componente** (Server Component por padrão):

```tsx
import { sectionContent } from '@/content/<feature>';
import { useLanguage } from '@/contexts/language-context';

// Se precisar de estado/hooks, adicione 'use client' e use useLanguage()
// Caso contrário, receba language como prop do page.tsx

interface Props {
  language: 'pt' | 'en';
}

export function <NomeDaSecao>({ language }: Props) {
  const content = sectionContent[language];

  return (
    <section id="<id-semantico>" className="py-[var(--section-padding-y)] md:py-[var(--section-padding-y-md)]">
      <div className="max-w-[var(--container-2xl)] mx-auto px-4 md:px-6">
        <h2 className="text-4xl font-bold tracking-tight">
          {content.title}
        </h2>
      </div>
    </section>
  );
}
```

3. **Se precisar de estado (Client Component)**:

```tsx
'use client';

import { useState } from 'react';
import { useLanguage } from '@/contexts/language-context';
import { sectionContent } from '@/content/<feature>';

export function <NomeDaSecao>() {
  const { language } = useLanguage();
  const content = sectionContent[language];
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section id="<id-semantico>" className="py-[var(--section-padding-y)] md:py-[var(--section-padding-y-md)]">
      <div className="max-w-[var(--container-2xl)] mx-auto px-4 md:px-6">
        {/* conteúdo */}
      </div>
    </section>
  );
}
```

4. **Regras obrigatórias**:
   - `id` semântico na `<section>` para smooth scroll
   - Container sempre `max-w-[var(--container-2xl)] mx-auto px-4 md:px-6`
   - Texto sempre de `src/content/` — nunca hardcoded
   - Sem valores arbitrários `[]` — use tokens
   - Sem Motion/framer-motion — use Tailwind transitions

5. **Adicione à página** — `src/app/page.tsx`:
```tsx
import { <NomeDaSecao> } from '@/components/sections/<feature>/<NomeDaSecao>';
```

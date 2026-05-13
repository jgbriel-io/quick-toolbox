---
inclusion: always
---

# Code Review — Checklist

## Arquitetura

- [ ] Função core recebe Buffer, retorna Buffer? Sem I/O de arquivo?
- [ ] CLI adapter lê/escreve arquivos, core não?
- [ ] Rota web usa multer, chama core, responde — sem lógica de processamento inline?
- [ ] Sem duplicação de lógica entre CLI e web?

## Qualidade

- [ ] ESM puro? Sem `require()`, sem `module.exports`?
- [ ] `__dirname` via `import.meta.url` se necessário?
- [ ] Erros propagados com contexto (nome do arquivo, operação)?
- [ ] Input validado (mimetype, extensão) antes de processar?
- [ ] Sem estado global mutável?

## sharp

- [ ] Operações encadeadas em pipeline única (não múltiplas instâncias)?
- [ ] `toBuffer()` no final, não `toFile()`?
- [ ] Opções com defaults sensatos?

## Express / Web

- [ ] Upload via `multer` com `memoryStorage`?
- [ ] Resposta correta: `res.download()` para arquivo, buffer + header para ZIP?
- [ ] `next(err)` para erros, não `res.status(500).send(err.message)` inline?

## Padrões Comuns de Problema

```js
// ❌ I/O no core
export async function compress(filePath) {
  const buf = await fs.readFile(filePath);
  ...
}

// ✅ core puro
export async function compress(buffer, opts) {
  return sharp(buffer).webp(opts).toBuffer();
}
```

```js
// ❌ require() em ESM
const sharp = require('sharp');

// ✅ ESM
import sharp from 'sharp';
```

```js
// ❌ múltiplas instâncias sharp
const meta = await sharp(buf).metadata();
const out = await sharp(buf).resize(w).toBuffer();

// ✅ pipeline única quando possível
const out = await sharp(buf).resize(w).toBuffer();
```

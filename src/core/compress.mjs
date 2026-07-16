import sharp from "sharp";

const SUPPORTED = [".png", ".jpg", ".jpeg"];

// string vazia (input limpo no form) deve cair no default, não virar 0
function numOr(value, fallback) {
  const n = Number(value);
  return value === undefined || value === null || value === "" || Number.isNaN(n) ? fallback : n;
}

/**
 * Comprime um buffer de imagem para WebP ou AVIF.
 * @param {Buffer} buffer
 * @param {{ format?: string, quality?: number, width?: number, lossless?: boolean }} options
 * @returns {{ buffer: Buffer, format: string }}
 */
export async function compress(buffer, options = {}) {
  const format   = options.format ?? "webp";
  const quality  = numOr(options.quality, 82);
  const maxWidth = numOr(options.width, 1920);
  const lossless = options.lossless === true;

  if (!["webp", "avif"].includes(format)) throw new Error(`Formato inválido: ${format}`);

  // lossless ignora quality — preserva qualidade original sem artefatos
  const formatOpts = lossless ? { lossless: true } : { quality };

  const out = await sharp(buffer)
    .resize({ width: maxWidth, withoutEnlargement: true })
    [format](formatOpts)
    .toBuffer();

  return { buffer: out, format };
}

export { SUPPORTED };

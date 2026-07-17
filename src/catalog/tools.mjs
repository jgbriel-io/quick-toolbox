// Catálogo central de ferramentas — fonte única pra navegação, geração de
// páginas e (futuro) sitemap.xml. Adicionar ferramenta = uma entrada aqui.
export const tools = [
  {
    slug: "compress",
    name: "Compress",
    category: "Image",
    description: "Convert PNG/JPG to WebP or AVIF and shrink file size by up to 85% with minimal quality loss.",
  },
  {
    slug: "resize",
    name: "Resize",
    category: "Image",
    description: "Resize images to exact dimensions with inside, cover, contain, or fill fit modes.",
  },
  {
    slug: "rotate",
    name: "Rotate",
    category: "Image",
    description: "Rotate images by 90°, 180° or 270°, or auto-correct orientation from EXIF data.",
  },
  {
    slug: "grayscale",
    name: "Grayscale",
    category: "Image",
    description: "Convert color images to black & white in one click.",
  },
  {
    slug: "watermark",
    name: "Watermark",
    category: "Image",
    description: "Overlay a configurable text watermark on images with custom position and opacity.",
  },
  {
    slug: "strip-metadata",
    name: "Strip Metadata",
    category: "Image",
    description: "Remove EXIF, GPS, and other embedded metadata from images before sharing them.",
  },
  {
    slug: "blur",
    name: "Blur Placeholder",
    category: "Image",
    description: "Generate a base64 blur placeholder for next/image and similar lazy-loading components.",
  },
  {
    slug: "report",
    name: "Report",
    category: "Image",
    description: "Analyze an image's size, dimensions, and estimated savings if converted to WebP.",
  },
  {
    slug: "pdf-merge",
    name: "Merge PDFs",
    category: "PDF",
    description: "Combine multiple PDF files into a single document, in upload order.",
  },
  {
    slug: "pdf-split",
    name: "Split PDF",
    category: "PDF",
    description: "Split a PDF into individual pages, returned as a ZIP archive.",
  },
  {
    slug: "pdf-extract",
    name: "Extract Pages",
    category: "PDF",
    description: "Extract specific pages from a PDF into a new document.",
  },
  {
    slug: "img-to-pdf",
    name: "Images to PDF",
    category: "PDF",
    description: "Convert one or more images into a single PDF document, one image per page.",
  },
  {
    slug: "pdf-to-img",
    name: "PDF to Images",
    category: "PDF",
    description: "Render PDF pages as PNG images, returned as a ZIP archive.",
  },
  {
    slug: "json-formatter",
    name: "JSON Formatter",
    category: "Dev Tools",
    description: "Format and validate JSON online with clear syntax error messages. Runs entirely in your browser.",
  },
];

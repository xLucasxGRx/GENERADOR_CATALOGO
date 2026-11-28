# 07 — Generación de PDF y Distribución A4

La vista previa y el PDF utilizan **exactamente el mismo DOM** (`.a4-page-slot > .a4-page`) y las mismas reglas CSS de cuadrícula, evitando divergencias entre lo que ve el usuario y lo que imprime/guarda.

## 1. Formato de página y dimensiones reales

Definidos en `css/styles.css`:
- `@page { size: A4 portrait; margin: 0; }`
- En pantalla (`.a4-page`): `width: 210mm; height: 297mm; padding: 10mm 10mm 9mm 10mm; background-color: #ffffff; color: #000000;`
- En impresión (`@media print`):
  - `.a4-page-slot` y `.a4-page`: `width: 210mm !important; height: 296.5mm !important; transform: none !important; border: none !important; box-shadow: none !important; margin: 0 !important;`
  - Salto de página limpio: `page-break-after: always; break-after: page; page-break-inside: avoid; break-inside: avoid;` (y `:last-child { page-break-after: auto; break-after: auto; }`).
  - Se usa `296.5mm` en impresión para evitar que un redondeo de subpíxeles en Chrome genere una hoja en blanco extra.

## 2. Encabezado de página

Selector `.page-header` / `.page-title` (creado por `createPageHeader()`):
- Título centrado en mayúsculas, color `#000000`, fondo `#ffffff`.
- Tipografía serif elegante: `Georgia, "Times New Roman", Times, serif`, `22pt`, `font-weight: 400`, `letter-spacing: 0.1em`.
- Valor por defecto si el campo está vacío: `'STOCK DUNES PARFUMS'`.
- El logo **no** se muestra en el encabezado; vive en el bloque inferior.

## 3. Paginación y grilla de productos (máx. 17 por página)

Constante en `js/app.js`: `PRODUCTS_PER_PAGE = 17`.
- `totalPages = Math.max(1, Math.ceil(activeProducts.length / 17))`
  - `0–17` productos → 1 página
  - `18–34` productos → 2 páginas
  - `35–51` productos → 3 páginas
- Grilla CSS (`.products-grid`):
  - `display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); grid-auto-rows: 49mm; row-gap: 2.2mm; column-gap: 3mm; align-content: start;`
  - 4 filas ocupan `4 × 49mm + 3 × 2.2mm = 202.6mm` dentro de ~`262mm` útiles (garantizando cero desbordamiento en A4).

## 4. Tarjetas de productos (`.product-card`)

Creadas por `createProductCard(product)`:
- Altura controlada por `grid-auto-rows: 49mm`, `padding: 0.9mm 1.1mm`, borde sutil `0.2mm solid #efefef`, `break-inside: avoid`.
- **Imagen (`.product-image-box` / `.product-image`)**:
  - `height: 36.5mm`, `margin-bottom: 0.8mm`, `object-fit: contain` (`max-width: 100%; max-height: 100%`), sin deformaciones ni recortes.
  - Si no hay URL muestra placeholder `'Sin imagen'`; si falla la carga (`error` event) reemplaza por `'Imagen no disponible'`.
- **Textos (`.product-info`)**: `gap: 0.4mm`.
  - `.product-name`: `8pt`, `font-weight: 500`, `line-height: 1.14`, clamp a 2 líneas (`-webkit-line-clamp: 2`).
  - `.product-price`: `9pt`, `font-weight: 700`, `line-height: 1.1`, una sola línea (`white-space: nowrap; text-overflow: ellipsis`).

## 5. Bloque inferior de marca y contactos (posicionamiento dinámico)

Creado por `createBrandContactBlock(pageProducts.length)` y calculado **por cada página individualmente** en `getBrandBlockPlacement(pageProductCount)`:

- **Contenido real** (sin texto de nombre de marca):
  1. Logo original del usuario (`.brand-logo`, `height: 32mm; max-height: 34mm; max-width: 96mm; object-fit: contain`), en sus colores originales.
  2. Fila WhatsApp (`.contact-whatsapp`): ícono SVG negro + número.
  3. Fila Redes (`.contact-social`): íconos SVG negros de TikTok e Instagram juntos + un único username.
- **Regla de posicionamiento** (`ultimaFila = pageProductCount % 5 || 5`):

| Productos en última fila | Modo (`data-placement`) | Fila (`grid-row`) | Columnas (`grid-column`) | Comportamiento visual |
|---|---|---|---|---|
| 0 (catálogo vacío) | `below` | `2 / 3` | `1 / 6` | Centrado debajo del mensaje vacío |
| 1 (ej. 1, 6, 11, 16) | `beside` | `totalRows` | `2 / 6` | A la derecha del producto (4 cols) |
| 2 (ej. 2, 7, 12, 17) | `beside` | `totalRows` | `3 / 6` | A la derecha de los 2 productos (3 cols) |
| 3 (ej. 3, 8, 13) | `beside-narrow` | `totalRows` | `4 / 6` | A la derecha de los 3 productos (2 cols, logo `27mm`, texto `9.5pt`) |
| 4 (ej. 4, 9, 14) | `below` | `totalRows + 1` | `1 / 6` | Debajo de la última fila, centrado horizontalmente |
| 5 (ej. 5, 10, 15) | `below` | `totalRows + 1` | `1 / 6` | Debajo de la última fila, centrado horizontalmente |

## 6. Proceso de exportación a PDF (`handleGeneratePdf()`)

1. Si existe un `previewTimer` pendiente, fuerza `renderPreview()`.
2. Deshabilita `#btn-generate-pdf` mostrando `'CARGANDO IMÁGENES...'`.
3. Espera `await waitForAllPreviewImages()` (cada imagen usa `complete` + `img.decode()` con timeout de `8000ms` para no quedar colgado si una URL externa falla).
4. Aplica nombre personalizado del archivo mediante `document.title = sanitizeFilename(el.pdfFilename.value)`.
5. Ejecuta `clearPreviewScaleForPrint()` para quitar los estilos inline de escalado de pantalla (`width`, `height`, `transform`).
6. Espera dos `requestAnimationFrame` e invoca `window.print()`.
7. Al cerrarse el diálogo (`afterprint`, con fallback de `1500ms`), restaura `DEFAULT_DOCUMENT_TITLE` y vuelve a aplicar `updatePreviewScale()`.

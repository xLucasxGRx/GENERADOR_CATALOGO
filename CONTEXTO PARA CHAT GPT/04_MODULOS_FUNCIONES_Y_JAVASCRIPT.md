# 04 — Módulos, Funciones y JavaScript (`js/app.js`)

El proyecto cuenta con un único archivo JavaScript: `js/app.js` (~2,040 líneas, 62 funciones declaradas dentro de una IIFE `'use strict'`).

## Constantes y variables principales

| Identificador | Valor / Tipo | Propósito |
|---|---|---|
| `PRODUCTS_PER_PAGE` | `17` | Máximo de productos por hoja A4 |
| `A4_WIDTH_PX` / `A4_HEIGHT_PX` | `793.7007874` / `1122.519685` | Equivalencia A4 (`210mm × 297mm`) a 96 DPI para el escalado visual |
| `DEFAULT_DOCUMENT_TITLE` | `document.title` | Título original restaurado tras `window.print()` |
| `SVG_NS` / `ICON_PATHS` | `'http://www.w3.org/2000/svg'` / objeto | Paths vectoriales de `whatsapp`, `tiktok` e `instagram` |
| `DB_NAME` / `DB_VERSION` / `STORE_NAME` / `STATE_KEY` | `'GeneradorCatalogoDB'` / `1` / `'catalogo'` / `'current_state'` | Configuración de IndexedDB |
| `FALLBACK_STORAGE_KEY` | `'generador_catalogo_state_v1'` | Clave espejo en `localStorage` |
| `state` | Objeto | Estado completo del catálogo en memoria |
| `el` | Objeto | Caché de referencias DOM obtenidas por `getElementById` |
| `previewTimer` / `saveTimer` | `number \| null` | Timers de debounce para vista previa (`100ms`) y guardado (`150ms`) |
| `isInitialized` | `boolean` | Bloquea escrituras en IndexedDB durante la carga inicial |
| `dbPromise` | `Promise \| null` | Conexión singleton cacheada a IndexedDB |
| `pendingImportedProducts` | `Array \| null` | Buffer temporal entre selección de archivo XLSX/CSV y confirmación del modal |
| `dragSourceIndex` / `dragOverRow` / `dragDropPosition` | `number \| null` / `Element \| null` / `'before' \| 'after'` | Estado interno de Drag & Drop |
| `CRC32_TABLE` | `Uint32Array(256)` | Tabla precalculada para checksums ZIP al exportar `.xlsx` |

---

## Catálogo completo de funciones por bloque funcional

### A. Persistencia y estado

| Función | Parámetros | Retorno | Descripción |
|---|---|---|---|
| `setSaveStatus(text)` | `text: string` | `void` | Actualiza `#save-status` y su `dataset.status` (`'saved'`, `'saving'`, `'error'`). |
| `openDatabase()` | — | `Promise<IDBDatabase \| null>` | Abre o crea `GeneradorCatalogoDB` y su store `catalogo`. |
| `serializeState()` | — | `Object` | Devuelve copia serializable limpia de `state` (incluyendo orden exacto de `products`). |
| `persistStateNow()` | — | `Promise<void>` | Escribe `serializeState()` en IndexedDB y lo refleja en `localStorage`. |
| `scheduleSave(immediate)` | `immediate = false` | `void` | Muestra `'Guardando...'` y dispara `persistStateNow()` de inmediato o tras `150ms`. |
| `loadPersistedState()` | — | `Promise<void>` | Carga estado desde IndexedDB (o `localStorage` si no existe) y puebla `state`. |
| `syncFormFromState()` | — | `void` | Sincroniza los inputs HTML con los valores actuales de `state`. |
| `createEmptyProduct()` | — | `{ name, price, imageUrl }` | Crea una fila vacía. |
| `isProductFilled(product)` | `product: Object` | `boolean` | Retorna `true` si alguno de los 3 campos tiene texto no vacío. |
| `getActiveProducts()` | — | `Array<Object>` | Filtra `state.products` devolviendo solo filas con contenido. |
| `getEffectiveLogo()` | — | `string` | Prioriza `state.logoFileDataUrl` sobre `state.logoUrl.trim()`. |

### B. Parser de texto tabulado / CSV

| Función | Parámetros | Retorno | Descripción |
|---|---|---|---|
| `splitDelimitedRows(rawText, delimiter)` | `rawText: string, delimiter: string` | `string[][]` | Parser RFC 4180 que respeta comillas dobles, comillas escapadas `""` y saltos de línea internos. |
| `looksLikeHeaderRow(cells)` | `cells: string[]` | `boolean` | Detecta encabezados (`N.º`, `Nombre`, `Precio`, `URL`, etc.) si hay >= 2 coincidencias y no hay URL `http`. |
| `parseTabularInput(rawText)` | `rawText: string` | `Array<Product>` | Parsea pegado desde Excel (`\t`) o tuberías (`|`), omite encabezado opcional y soporta 3 o 4 columnas. |

### C. Tabla editable y Drag & Drop

| Función | Parámetros | Retorno | Descripción |
|---|---|---|---|
| `renderTable()` | — | `void` | Renderiza `#products-tbody` con 6 columnas (`drag-handle`, `N.º`, `name`, `price`, `imageUrl`, `delete`). |
| `addEmptyRow(focusNewRow)` | `focusNewRow = false` | `void` | Agrega fila vacía, re-renderiza, guarda y opcionalmente enfoca el campo `name`. |
| `deleteRow(index)` | `index: number` | `void` | Elimina fila (conserva al menos 1 fila vacía), actualiza vista previa y guarda. |
| `reorderProduct(fromIndex, toIndex)` | `fromIndex: number, toIndex: number` | `void` | Reordena `state.products` con `splice`, actualiza tabla, vista previa y guarda de inmediato. |
| `clearDragVisuals()` | — | `void` | Limpia `.is-dragging`, `.drag-over-top`, `.drag-over-bottom` y `draggable = false`. |
| `autoScrollTableOnDrag(clientY)` | `clientY: number` | `void` | Desplaza `#table-wrapper` si el puntero está a menos de `46px` del borde superior o inferior. |
| `clearTableCells()` | — | `void` | Pide confirmación si hay productos activos, vacía todas las celdas manteniendo filas y guarda. |
| `deleteAllProducts()` | — | `void` | Pide confirmación, reinicia a 1 fila vacía, actualiza vista previa y guarda. |
| `insertProductsAt(startRowIndex, importedProducts)` | `number, Array<Product>` | `void` | Inserta/sobrescribe productos desde la fila indicada (usado en pegado directo en tabla). |
| `appendImportedProducts(importedProducts)` | `Array<Product>` | `void` | Reemplaza si la tabla solo tiene filas vacías; si no, quita filas vacías finales y agrega al final. |
| `handleTablePaste(event)` | `ClipboardEvent` | `void` | Maneja pegado directo desde Excel en celdas (multifila, multicolumna y columna única en precio/URL). |

### D. Vista previa A4 y generación de PDF

| Función | Parámetros | Retorno | Descripción |
|---|---|---|---|
| `schedulePreviewRender()` | — | `void` | Programa `renderPreview()` con debounce de `100ms`. |
| `createVectorIcon(name)` | `'whatsapp' \| 'tiktok' \| 'instagram'` | `SVGElement` | Genera ícono SVG vectorial negro (`viewBox="0 0 24 24"`). |
| `createPageHeader()` | — | `HTMLElement` | Crea `<header class="page-header">` con `<h1 class="page-title">` (fallback `'STOCK DUNES PARFUMS'`). |
| `getBrandBlockPlacement(pageProductCount)` | `number` | `{ row, colStart, colEnd, placement }` | Calcula fila, columnas y modo (`'beside'`, `'beside-narrow'`, `'below'`) del bloque de marca por página. |
| `createBrandContactBlock(pageProductCount)` | `number` | `HTMLElement` | Construye `<aside class="brand-contact-block">` con logo, WhatsApp y TikTok/Instagram (sin texto de marca). |
| `createProductCard(product)` | `Product` | `HTMLElement` | Crea `<article class="product-card">` con imagen (`object-fit: contain`), fallback de error, nombre y precio. |
| `renderPreview()` | — | `void` | Actualiza contadores y renderiza todas las páginas `.a4-page-slot > .a4-page` (máx. 17 productos/pág.). |
| `updatePreviewScale()` | — | `void` | Escala proporcionalmente `.a4-page` al ancho de `#preview-viewport`. |
| `waitForImage(img, timeoutMs)` | `HTMLImageElement, number = 8000` | `Promise<void>` | Espera carga y `img.decode()` con timeout de seguridad por imagen. |
| `waitForAllPreviewImages()` | — | `Promise<void>` | Espera a todas las `<img>` dentro de `#preview-container`. |
| `sanitizeFilename(name)` | `string` | `string` | Limpia caracteres inválidos y quita `.pdf` final (fallback `'catalogo-productos'`). |
| `clearPreviewScaleForPrint()` | — | `void` | Limpia `width`, `height` y `transform` inline antes de imprimir. |
| `handleGeneratePdf()` | — | `Promise<void>` | Espera imágenes, ajusta `document.title`, limpia escala, llama `window.print()` y restaura en `afterprint`. |

### E. Modales y exportación/importación (JSON, XLSX, CSV)

| Función | Parámetros | Retorno | Descripción |
|---|---|---|---|
| `openPasteModal()` / `closePasteModal()` / `confirmPasteModal()` | — | `void` | Controlan el modal `#paste-modal` para pegado tabulado o con `|`. |
| `getDateStamp()` / `getCatalogSlug()` / `downloadBlob(blob, filename)` | varios | `string` / `void` | Utilidades de nombre de archivo con fecha `YYYY-MM-DD` y descarga local por `Blob` URL. |
| `buildProjectExportObject()` / `handleExportProject()` | — | `Object` / `Promise<void>` | Construye y descarga el JSON completo del proyecto (`catalogo-<slug>-YYYY-MM-DD.json`). |
| `validateProjectJson(data)` / `importProjectFromText(jsonText)` | `Object` / `string` | `boolean` / `Promise<void>` | Valida JSON, pide confirmación y restaura estado completo + IndexedDB. |
| `crc32(bytes)` / `buildZipStore(files)` | `Uint8Array` / `Array` | `number` / `Uint8Array` | Constructor ZIP estándar (STORE, UTF-8) para generar `.xlsx`. |
| `inflateRawBytes(compressedBytes)` / `extractZipEntries(arrayBuffer)` | `Uint8Array` / `ArrayBuffer` | `Promise<Uint8Array>` / `Promise<Map>` | Lector ZIP compatible con STORE y DEFLATE (`DecompressionStream('deflate-raw')`). |
| `escapeXml(text)` / `unescapeXml(text)` | `string` | `string` | Escapado/desescapado de entidades XML. |
| `buildProductsXlsxBytes(products)` / `handleExportXlsx()` | `Array<Product>` / — | `Uint8Array` / `void` | Genera y descarga archivo `.xlsx` con `N.º`, `Nombre del producto`, `Precio`, `URL de imagen`. |
| `colLettersToIndex(letters)` / `parseSharedStringsXml(xmlText)` / `resolveFirstSheetPath(entries)` | varios | `number` / `string[]` / `string \| null` | Utilidades de lectura OOXML (soporta `sharedStrings.xml` y rutas de hojas por relaciones). |
| `mapRowsToProducts(rawRows)` / `parseProductsFromXlsx(arrayBuffer)` | `string[][]` / `ArrayBuffer` | `Array<Product>` / `Promise<Array<Product>>` | Mapea filas de Excel/CSV a objetos producto respetando encabezados y 3/4 columnas. |
| `escapeCsvCell(value)` / `buildProductsCsvText(products)` / `handleExportCsv()` | varios | `string` / `void` | Genera y descarga CSV con UTF-8 BOM (`\uFEFF`) compatible con Excel. |
| `detectCsvDelimiter(text)` / `parseProductsFromCsv(rawText)` | `string` | `string` / `Array<Product>` | Detecta `,`, `;` o `\t`, elimina BOM y parsea productos CSV con tildes/caracteres especiales. |
| `openImportModeModal(products, sourceLabel)` / `closeImportModeModal()` / `applyPendingImport(mode)` | varios | `void` / `Promise<void>` | Muestra modal de elección (`replace` vs `append`) al importar XLSX/CSV y persiste en IndexedDB. |
| `bindEvents()` / `init()` | — | `void` / `Promise<void>` | Enlaza todos los eventos DOM e inicializa la aplicación en orden seguro. |

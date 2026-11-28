# 06 — Productos, Tabla Editable, Reordenamiento e Importaciones

## 1. Estructura de la tabla editable (`#products-table`)

Ubicada dentro de `#table-wrapper` (`height: clamp(380px, 60dvh, 780px)`, `overflow: auto`, `overscroll-behavior: contain`), sin paginación interna (todos los productos en una sola lista desplazable con cabecera `sticky`).

| Columna | Clase `<th>` | Ancho | Contenido en `<tbody>` |
|---|---|---|---|
| Arrastre | `.col-drag` | `30px` | `<button class="drag-handle">` con SVG de 6 puntos |
| Numeración | `.col-num` | `44px` | Índice 1-based automático (`.cell-num`) |
| Nombre | `.col-name` | `33%` | `<input class="cell-input" data-field="name" data-col="0">` |
| Precio | `.col-price` | `17%` | `<input class="cell-input" data-field="price" data-col="1">` |
| URL de imagen | `.col-url` | `auto` | `<input class="cell-input" data-field="imageUrl" data-col="2">` |
| Eliminar | `.col-action` | `38px` | `<button class="btn-delete-row" data-action="delete-row">×</button>` |

- **Edición en vivo**: evento `input` delegado en `#products-tbody` actualiza `state.products[index][field]` sin re-renderizar la tabla (no pierde el foco) y programa `schedulePreviewRender()` + `scheduleSave()`.
- **Atajo de teclado**: pulsar `Enter` en la última fila agrega automáticamente una nueva fila vacía y enfoca su campo de nombre.

## 2. Pegado masivo desde Excel

Implementado en `handleTablePaste(event)` y `parseTabularInput(rawText)`:

- **Pegado directo en celdas**: si el portapapeles contiene `\t`, `\n` o `\r`, intercepta el evento (`preventDefault()`). Si es texto simple de una celda, permite el pegado normal.
- **Formato soportado**:
  - 3 columnas: `Nombre \t Precio \t URL de imagen`
  - 4 columnas con numeración inicial (`1 \t Nombre \t Precio \t URL`): detecta automáticamente la columna numérica (`^\d+[.)°º]?$`) y la omite.
  - Encabezado opcional en la fila 1: si `looksLikeHeaderRow()` detecta >= 2 términos de cabecera sin URL `http`, omite la primera fila.
  - Columna única multifila pegada en Precio (`col=1`) o URL (`col=2`): rellena únicamente esa columna hacia abajo sin sobrescribir las demás.
- **Modal `PEGAR PRODUCTOS` (`#paste-modal`)**: acepta datos separados por tabulación `\t` o por `|` (`Nombre | Precio | URL de imagen`) y los agrega mediante `appendImportedProducts()`.

## 3. Reordenamiento Drag & Drop

Implementado mediante delegación en `#products-tbody`:

- **Activación aislada**: `tr.draggable = true` se activa únicamente al hacer `mousedown` sobre `.drag-handle` (ícono de 6 puntos) y se limpia en `mouseup`/`dragend`. Esto evita interferir con la selección o edición de texto dentro de los `<input>`.
- **Indicadores visuales**: `.is-dragging` (fila origen) y `.drag-over-top` / `.drag-over-bottom` (línea de inserción según si `e.clientY` supera la mitad vertical de la fila destino).
- **Auto-scroll**: `autoScrollTableOnDrag(e.clientY)` desplaza `#table-wrapper` hacia arriba o abajo cuando el puntero entra en los `46px` cercanos a sus bordes.
- **Sincronización**: `reorderProduct(fromIndex, toIndex)` mueve el elemento con `splice`, re-renderiza tabla (actualizando numeración `1..N`), actualiza vista previa (y por ende PDF) y ejecuta `scheduleSave(true)` en IndexedDB.

## 4. Exportación e importación de archivos

### A. Proyecto completo (JSON)
- **Botones**: `#btn-export-project` / `#btn-import-project` (`#input-import-project`).
- **Nombre de archivo exportado**: `catalogo-<slug>-YYYY-MM-DD.json` (ejemplo: `catalogo-dunes-2026-11-28.json`).
- **Estructura JSON**:
  ```json
  {
    "format": "generador-catalogo-proyecto",
    "version": 1,
    "exportedAt": "ISO-8601",
    "info": { "title", "description", "brand", "whatsapp", "social", "pdfFilename" },
    "logo": { "url", "fileDataUrl" },
    "config": { "productsPerPage": 17, "columns": 5, "maxRows": 4, "pageFormat": "A4-portrait", "layout": "compact-dynamic-brand-bottom-right" },
    "products": [ { "order": 1, "name": "...", "price": "...", "imageUrl": "..." } ]
  }
  ```
- **Protección al importar**: valida la estructura (`validateProjectJson`) y exige confirmación explícita (`"Importar este proyecto reemplazará el catálogo que tienes abierto actualmente. ¿Deseas continuar?"`). Restaura todos los campos, logo, productos, orden, tabla, vista previa e IndexedDB.

### B. Productos en Excel (`.xlsx`)
- **Botones**: `#btn-export-xlsx` / `#btn-import-xlsx` (`#input-import-xlsx`).
- **Exportación**: `buildProductsXlsxBytes()` construye un archivo OOXML ZIP válido (`[Content_Types].xml`, `_rels/.rels`, `xl/workbook.xml`, `xl/_rels/workbook.xml.rels`, `xl/worksheets/sheet1.xml`, hoja `Productos`) con columnas `N.º`, `Nombre del producto`, `Precio`, `URL de imagen`.
- **Importación**: `parseProductsFromXlsx()` descomprime entradas `STORE` y `DEFLATE` (`DecompressionStream('deflate-raw')`), lee `xl/sharedStrings.xml`, celdas `inlineStr` y valores numéricos, y abre `#import-mode-modal` para elegir **Reemplazar actuales**, **Agregar al final** o **Cancelar**, sin modificar los datos generales del catálogo.

### C. Productos en CSV (`.csv` / `.txt`)
- **Botones**: `#btn-export-csv` / `#btn-import-csv` (`#input-import-csv`).
- **Exportación**: `buildProductsCsvText()` antepone UTF-8 BOM (`\uFEFF`) para compatibilidad con Excel en español y escapa comillas/comas/saltos según RFC 4180 (`Nombre del producto,Precio,URL de imagen`).
- **Importación**: `parseProductsFromCsv()` elimina BOM, detecta automáticamente delimitador (`,`, `;` o `\t`) mediante `detectCsvDelimiter()`, respeta tildes/eñes y utiliza el mismo modal `#import-mode-modal` (reemplazar o agregar al final).

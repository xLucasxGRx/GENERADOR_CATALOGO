# 10 — Reglas de Desarrollo y Restricciones

Esta guía define los límites estrictos que deben respetarse en cualquier modificación futura del proyecto.

## 1. Restricciones arquitectónicas permanentes

- **Solo HTML, CSS y JavaScript puro**: no introducir frameworks (React, Vue, Tailwind, Bootstrap) ni bundlers ni dependencias externas innecesarias.
- **100 % local y sin backend**: no crear servidores, APIs externas, bases de datos remotas, login, usuarios ni contraseñas.
- **Alcance estricto**: no agregar módulos fuera de alcance (inventario, control de stock, carrito, pagos, panel administrativo).
- **No rehacer el proyecto**: trabajar siempre de forma quirúrgica sobre las funciones o estilos solicitados.

## 2. Funcionalidades protegidas (no romper)

| Funcionalidad crítica | Punto clave en el código |
|---|---|
| Paginación de máx. 17 productos/página | `PRODUCTS_PER_PAGE = 17` en `js/app.js` |
| Posicionamiento dinámico del bloque de marca | `getBrandBlockPlacement(pageProductCount)` + `data-placement` en `css/styles.css` |
| Bloque inferior sin texto de nombre de marca | `createBrandContactBlock()` solo renderiza logo + WhatsApp + TikTok/Instagram |
| Tarjetas compactas A4 (`49mm`, imagen `36.5mm`) | `.products-grid`, `.product-card`, `.product-image-box` en `css/styles.css` |
| Vista previa = PDF | Mismos nodos `.a4-page`, `clearPreviewScaleForPrint()` y `@media print` |
| Pegado masivo desde Excel | `handleTablePaste()` y `parseTabularInput()` |
| Reordenamiento Drag & Drop | `.drag-handle`, `reorderProduct()`, `autoScrollTableOnDrag()` |
| Persistencia automática segura | `isInitialized` guard + `loadPersistedState()` antes de `persistStateNow()` |
| Confirmaciones de borrado e importación JSON | `window.confirm()` en `clearTableCells()`, `deleteAllProducts()` e `importProjectFromText()` |
| Exportación/Importación JSON, XLSX y CSV | `handleExportProject`, `importProjectFromText`, `buildProductsXlsxBytes`, `parseProductsFromXlsx`, `buildProductsCsvText`, `parseProductsFromCsv` |

## 3. Cómo modificar CSS sin afectar el PDF

1. En `css/styles.css`, los estilos de la interfaz de usuario están en la parte superior y los estilos del documento A4 están claramente separados bajo las secciones `A4 Page Layout` y `Print / PDF Output (A4 Portrait)`.
2. No aplicar `transform`, `padding`, `box-shadow` ni cambios de tipografía global que alteren `.a4-page`, `.products-grid`, `.product-card` o `.brand-contact-block` cuando solo se busca cambiar la UI del editor.
3. Si se añade cualquier elemento nuevo a la UI del editor, asegurarse de que esté dentro de `.app-header`, `.editor-panel`, `.preview-toolbar` o `.modal-overlay` (ocultos automáticamente en `@media print`), o agregarlo a la regla `display: none !important` de `@media print`.

## 4. Cómo agregar nuevas funciones de forma segura

1. Antes de editar, verificar todos los `id` y clases existentes en `index.html` y `js/app.js`.
2. Si se agrega un nuevo campo a `state`, actualizar en conjunto:
   - Objeto `state` inicial.
   - `serializeState()` y `loadPersistedState()` (manteniendo compatibilidad hacia atrás si el campo no existe en registros guardados anteriores).
   - `syncFormFromState()`.
   - `buildProjectExportObject()` e `importProjectFromText()`.
3. Nunca llamar a `scheduleSave()` ni `persistStateNow()` antes de que `init()` termine de cargar IndexedDB (`isInitialized = true`).

## 5. Checklist de validación obligatoria tras cada cambio

- `node --check js/app.js` sin errores de sintaxis.
- Probar pegado masivo desde Excel y edición/eliminación/reordenamiento de filas.
- Verificar paginación con 17, 18 y 35 productos y el bloque inferior con última fila de 1, 2, 3, 4 y 5 productos.
- Verificar persistencia tras recargar página y exportación/importación JSON, XLSX y CSV.
- Verificar vista previa e impresión a PDF A4 vertical.

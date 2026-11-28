# 03 — Arquitectura y Flujo de Funcionamiento

## 1. Inicialización de la aplicación

Toda la lógica vive dentro de una IIFE `(() => { 'use strict'; ... })()` en `js/app.js`. Al ejecutarse el script al final de `<body>`, se invoca `init()` (función `async`):

1. `bindEvents()` registra todos los listeners de formulario, tabla, Drag & Drop, modales, exportación/importación y `ResizeObserver`.
2. `await loadPersistedState()` intenta leer el estado guardado desde `IndexedDB` (`GeneradorCatalogoDB`, store `catalogo`, clave `current_state`). Si no encuentra datos o falla `IndexedDB`, consulta `localStorage` (`generador_catalogo_state_v1`).
3. `syncFormFromState()` rellena los inputs del formulario (`#catalog-title`, `#catalog-brand`, `#catalog-whatsapp`, `#catalog-social`, `#logo-url`, `#pdf-filename`) con los valores recuperados.
4. `renderTable()` construye las filas de `#products-tbody` mediante `DocumentFragment`.
5. `renderPreview()` genera las páginas `.a4-page` dentro de `#preview-container`, actualiza `#product-count` y `#page-count`, y llama a `updatePreviewScale()`.
6. Recién al finalizar, `isInitialized = true` habilita el autoguardado y `setSaveStatus('Cambios guardados')` marca el indicador como guardado. Esto impide sobrescribir datos guardados durante el arranque.

```mermaid
sequenceDiagram
  participant Browser as Navegador
  participant App as js/app.js
  participant IDB as IndexedDB / localStorage
  participant DOM as index.html DOM

  Browser->>App: Ejecuta init()
  App->>DOM: bindEvents()
  App->>IDB: await loadPersistedState()
  IDB-->>App: Estado guardado (o null)
  App->>DOM: syncFormFromState()
  App->>DOM: renderTable()
  App->>DOM: renderPreview() + updatePreviewScale()
  App->>App: isInitialized = true
  App->>DOM: setSaveStatus("Cambios guardados")
```

## 2. Estado centralizado en memoria

Existe una única fuente de verdad en memoria (`state`):

```js
const state = {
  title: '',
  description: '',
  brand: '',
  whatsapp: '',
  social: '',
  logoUrl: '',
  logoFileDataUrl: '',
  pdfFilename: 'catalogo-productos',
  products: [createEmptyProduct()]
};
```

- Las filas completamente vacías se mantienen en la tabla para edición, pero `getActiveProducts()` filtra únicamente productos con al menos un campo con contenido (`name`, `price` o `imageUrl`) para contadores, vista previa, PDF y exportaciones.

## 3. Flujo desde edición de producto hasta generación de PDF

```mermaid
flowchart TD
  A["Ingreso de producto<br/>(Edición manual / Pegado Excel / Modal / XLSX / CSV / Drag & Drop)"] --> B["Actualiza state.products"]
  B --> C["renderTable() (si cambia estructura u orden)"]
  B --> D["schedulePreviewRender() / renderPreview()"]
  B --> E["scheduleSave() -> persistStateNow()"]
  E --> F["Guarda en IndexedDB + espejo localStorage"]
  D --> G["Filtra getActiveProducts()"]
  G --> H["Divide en páginas de máx. 17 productos"]
  H --> I["Calcula getBrandBlockPlacement(pageProducts.length)"]
  I --> J["Renderiza .a4-page-slot > .a4-page en #preview-container"]
  J --> K["updatePreviewScale() escala vista previa en pantalla"]
  K --> L["Usuario pulsa GENERAR PDF"]
  L --> M["waitForAllPreviewImages() espera carga/decode"]
  M --> N["clearPreviewScaleForPrint() + document.title = filename"]
  N --> O["window.print() usando @page y @media print"]
  O --> P["afterprint restaura document.title y updatePreviewScale()"]
```

## 4. Comunicación entre componentes y rendimiento

- **Delegación de eventos**: la tabla `#products-tbody` utiliza delegación en `input`, `click`, `paste`, `keydown`, `mousedown`, `mouseup`, `dragstart`, `dragover`, `drop` y `dragend` en lugar de listeners por celda.
- **Debounce de vista previa y guardado**:
  - `schedulePreviewRender()` usa un temporizador de `100ms` al escribir en inputs para evitar re-renderizados costosos tecla por tecla.
  - `scheduleSave(immediate = false)` usa `150ms` para edición continua y guardado inmediato (`immediate = true`) en acciones discretas (eliminar fila, reordenar, pegar desde Excel, subir/quitar logo, limpiar/borrar).
- **Escalado responsivo de vista previa**: `ResizeObserver` observa `#preview-viewport` y recalcula el factor `scale = Math.min(1, viewportWidth / 793.7007874)` sin alterar las dimensiones reales en milímetros (`210mm × 297mm`).

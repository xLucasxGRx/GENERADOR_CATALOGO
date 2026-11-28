# 08 — Interfaz, CSS y Diseño (`css/styles.css`)

## 1. Dirección visual y tokens (`:root`)

Diseño minimalista de aplicación de escritorio comercial sin degradados ni animaciones llamativas:

| Variable CSS | Valor | Uso |
|---|---|---|
| `--bg-app` | `#f5f6f8` | Fondo general del panel editor |
| `--bg-surface` | `#ffffff` | Tarjetas blancas, barra superior, tabla y modales |
| `--bg-subtle` | `#f9fafb` | Cabecera de tabla, pills, hint, pie de modales |
| `--bg-preview` | `#eceef2` | Fondo del área de vista previa alrededor de las hojas A4 |
| `--ink-primary` | `#111827` | Texto principal y botón primario negro |
| `--ink-secondary` | `#4b5563` | Etiquetas, títulos de sección y descripciones |
| `--ink-muted` | `#6b7280` | Numeración, extensiones e íconos secundarios |
| `--border-subtle` / `--border-control` / `--border-strong` | `#e5e7eb` / `#d1d5db` / `#9ca3af` | Bordes de tarjetas, inputs y hover |
| `--danger-ink` / `--danger-bg` / `--danger-border` | `#b42318` / `#fef3f2` / `#fecdca` | Acción destructiva (`#btn-delete-all`) y estado de error |
| `--radius-sm` / `--radius-md` / `--radius-lg` | `6px` / `8px` / `10px` | Esquinas ligeramente redondeadas |
| `--shadow-card` / `--shadow-page` / `--shadow-modal` | Sombras suaves | Elevación de tarjetas, hojas A4 en pantalla y modales |

## 2. Secciones de la interfaz

1. **Cabecera fija (`.app-header`)**: título (`Generador de Catálogos`), contadores en píldoras (`.counter-pill`), indicador de guardado (`.save-status[data-status="saved|saving|error"]`), campo de nombre PDF (`.filename-input-wrap`) y botón `#btn-generate-pdf`.
2. **Layout de dos paneles (`.app-layout`)**: `grid-template-columns: minmax(520px, 1.08fr) minmax(420px, 0.92fr); height: calc(100vh - 59px);`.
3. **Panel izquierdo (`.editor-panel`)**: contiene 3 tarjetas blancas (`.panel-section`):
   - **Información del catálogo**: `.form-grid` de 2 columnas, inputs uniformes de `36px`, file input estilizado con `::file-selector-button`.
   - **Gestión de proyectos (`.panel-section-projects`)**: `.project-actions` en grilla de 3 columnas (`repeat(3, minmax(0, 1fr))`) con los 6 botones de exportación/importación.
   - **Productos (`.panel-section-products`)**: cabecera `.products-header`, barra de herramientas `.table-actions`, nota `.table-hint` y tabla dentro de `#table-wrapper`.
4. **Panel derecho (`.preview-panel`)**: barra `.preview-toolbar` y contenedor desplazable `#preview-viewport` con hojas `.a4-page-slot` centradas (`gap: 24px`).
5. **Modales (`.modal-overlay`)**: `#paste-modal` y `#import-mode-modal`.

## 3. Sistema de botones y tabla

- **Botones**: `.btn` (`height: 34px`), `.btn-primary` (negro `#111827` con texto blanco), `.btn-primary-outline` (borde oscuro), `.btn-danger` (destructivo discreto), `.btn-small` (`height: 36px` para alinear con file input), `.btn-icon` (cierre de modales), `.btn-svg` (`14px × 14px`).
- **Tabla y scroll**:
  - `.table-wrapper`: `height: clamp(380px, 60dvh, 780px)` (fallback `60vh`), `min-height: 380px`, `overflow: auto`, `overscroll-behavior: contain`, scrollbar fina visible.
  - `#products-table`: `min-width: 540px`, `table-layout: fixed`, `thead th` con `position: sticky; top: 0; z-index: 2;`.
  - Filas de `36px`, `.cell-input[data-field="price"]` en seminegrita con `tabular-nums`, `.drag-handle` con cursor `grab`/`grabbing`, estados `.is-dragging`, `.drag-over-top`, `.drag-over-bottom`.

## 4. Breakpoints responsive

| Media Query | Comportamiento |
|---|---|
| `max-width: 1280px` | `.project-actions` pasa de 3 a 2 columnas |
| `max-width: 1040px` | `.app-layout` pasa a 1 columna apilada; `.table-wrapper` usa `clamp(340px, 56dvh, 580px)` |
| `max-width: 640px` | `.form-grid` y `.project-actions` pasan a 1 columna; padding reducido |
| `@media print` | Oculta toda la UI de edición y deja únicamente `.a4-page-slot > .a4-page` en `210mm × 296.5mm` |

## 5. IDs y clases críticas (NO renombrar sin actualizar `js/app.js`)

- **IDs usados por JS**: `product-count`, `page-count`, `save-status`, `pdf-filename`, `btn-generate-pdf`, `catalog-title`, `catalog-brand`, `catalog-whatsapp`, `catalog-social`, `logo-url`, `logo-file`, `btn-clear-logo`, `btn-export-project`, `btn-import-project`, `btn-export-xlsx`, `btn-import-xlsx`, `btn-export-csv`, `btn-import-csv`, `input-import-project`, `input-import-xlsx`, `input-import-csv`, `btn-open-paste`, `btn-add-row`, `btn-clear-table`, `btn-delete-all`, `table-wrapper`, `products-tbody`, `preview-viewport`, `preview-container`, `paste-modal`, `paste-textarea`, `btn-close-paste`, `btn-cancel-paste`, `btn-confirm-paste`, `import-mode-modal`, `import-mode-message`, `btn-close-import-mode`, `btn-import-cancel`, `btn-import-append`, `btn-import-replace`.
- **Clases con acoplamiento funcional en JS**: `.cell-input`, `.drag-handle`, `.is-dragging`, `.drag-over-top`, `.drag-over-bottom`, `.a4-page-slot`, `.a4-page`, `.brand-contact-block`, `.product-card`.
- **Regla de aislamiento PDF**: cualquier cambio visual de la interfaz debe realizarse fuera de las secciones `A4 Page Layout` y `Print / PDF Output` de `css/styles.css`.

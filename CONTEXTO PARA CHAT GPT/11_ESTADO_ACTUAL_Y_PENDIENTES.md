# 11 — Estado Actual y Pendientes

Registro estrictamente basado en la auditoría del código fuente real y las ejecuciones de verificación realizadas hasta el `2026-11-28`.

## Implementado y verificado (mediante inspección de código y pruebas automatizadas en Node.js v23.3.0)

- **Sintaxis y referencias DOM**: `node --check js/app.js` aprobado; todos los `id` referenciados en `js/app.js` existen en `index.html`.
- **Tabla editable y pegado masivo desde Excel**: pegado directo multifila/multicolumna, 4 columnas con numeración, omisión de encabezados, columna única en precio/URL, modal `PEGAR PRODUCTOS` (tabulación y `|`), edición en vivo, eliminación individual, limpieza y borrado total con confirmación.
- **Reordenamiento Drag & Drop**: controlador de 6 puntos (`.drag-handle`), bloqueo de arrastre al editar inputs, auto-scroll en extremos de `#table-wrapper`, renumeración automática, persistencia inmediata y sincronización con vista previa, PDF y JSON (`ALL_8_V8_VALIDATIONS_PASSED`).
- **Paginación de 17 productos y bloque inferior dinámico**: probado con 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 16, 17, 18, 34 y 35 productos por página; verificación de fila/columna y modo (`beside`, `beside-narrow`, `below`) y coincidencia entre vista previa e impresión (`ALL_14_V5_PLACEMENT_TESTS_PASSED`).
- **Persistencia local (`IndexedDB` + `localStorage`)**: autoguardado tras cambios, protección `isInitialized`, recuperación tras recarga y tras borrado de `localStorage` solo desde `IndexedDB`, conservación de logo local en Base64 e indicador `#save-status`.
- **Exportación e importación JSON, XLSX y CSV**: exportación e importación completa JSON con confirmación, generación de `.xlsx` (OOXML STORE), importación de `.xlsx` comprimido con DEFLATE + `sharedStrings.xml` (simulando guardado de Microsoft Excel), exportación/importación CSV con UTF-8 BOM, tildes y delimitador `;`, y modal de elección reemplazar/agregar (`ALL_V4_IO_VALIDATIONS_PASSED`).

## Implementado pero no probado en entorno real (navegador gráfico / Microsoft Excel de escritorio)

> Durante el desarrollo, el subagente de navegador Chrome DevTools no pudo conectarse porque el puerto de depuración remota de Chrome (`DevToolsActivePort`) no estaba activo en el equipo. Por lo tanto, lo siguiente está implementado en el código pero **requiere confirmación visual manual por el usuario**:

- Renderizado visual real en Google Chrome / Edge de la interfaz rediseñada (V4) y las tarjetas compactas (`49mm` / imagen `36.5mm`).
- Salida final impresa en PDF desde el diálogo nativo de Chrome (`Guardar como PDF`) verificando visualmente márgenes A4, saltos de página y calidad de imágenes externas reales.
- Apertura, edición y guardado de un archivo `.xlsx` exportado directamente dentro de **Microsoft Excel** de escritorio y su reimportación posterior.
- Interacción táctil / mouse real del Drag & Drop y auto-scroll en Chrome con 50+ filas.

## Incompleto / Detalles menores detectados en la auditoría

- **Campo `description` en el estado**: `state.description` existe en `js/app.js`, se guarda en `IndexedDB` y se exporta/importa en JSON, pero **no existe ningún campo de formulario en `index.html`** ni renderizado en `createPageHeader()` para editarlo o mostrarlo (fue eliminado al pasar al diseño minimalista del encabezado `STOCK DUNES PARFUMS`).
- **Carpeta `assets/logo/`**: existe vacía como parte de la estructura inicial; los logos locales se suben mediante `<input type="file" id="logo-file">` y se guardan en Base64 dentro de `IndexedDB` / JSON.

## Pendiente

- No existen funcionalidades solicitadas sin implementar en el alcance actual (V1 a V8). Cualquier mejora futura deberá registrarse aquí antes o durante su desarrollo.

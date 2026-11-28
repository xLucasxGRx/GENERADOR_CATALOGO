# 09 — Configuración, Dependencias y Ejecución

## 1. Cómo ejecutar el proyecto

No requiere instalación, compilación ni servidor backend. Existen dos formas válidas de ejecución:

1. **Apertura directa local (`file://`)**:
   - Hacer doble clic sobre `index.html` o abrir `file:///.../GENERADOR_CATALOGO/index.html` en el navegador.
2. **Servidor local opcional (recomendado para persistencia por origen estable en algunos navegadores)**:
   - Usar la extensión **Live Server** de VS Code (configurada en `.vscode/settings.json` en el puerto `5501`, URL `http://127.0.0.1:5501/index.html`).

## 2. Archivos de configuración detectados

- `.vscode/settings.json`:
  ```json
  {
    "liveServer.settings.port": 5501
  }
  ```
- No existen `package.json`, `vite.config.*`, `webpack.config.*`, `.eslintrc.*` ni `tsconfig.json`.

## 3. Dependencias y librerías

- **Dependencias de terceros**: `0` (ninguna).
- **APIs nativas del navegador requeridas**:
  - `IndexedDB` y `localStorage` (persistencia local).
  - `FileReader.readAsDataURL()` y `File.text()` / `File.arrayBuffer()` (carga de logo y archivos JSON/XLSX/CSV).
  - `DecompressionStream('deflate-raw')` (lectura de archivos `.xlsx` comprimidos con DEFLATE guardados por Microsoft Excel).
  - `ResizeObserver` (con fallback a `window.addEventListener('resize', ...)`).
  - `ClipboardEvent.clipboardData` (pegado masivo desde Excel).
  - `HTML5 Drag and Drop API` (reordenamiento de filas).
  - `window.print()` + `@page` / `@media print` (exportación a PDF).

## 4. Navegadores compatibles

Por el uso de `DecompressionStream('deflate-raw')`, CSS Grid y `dvh` (con fallback `vh`):
- **Google Chrome** 80+ (recomendado para impresión a PDF con "Guardar como PDF").
- **Microsoft Edge** 80+.
- **Mozilla Firefox** 113+.
- **Safari** 16.4+.

## 5. Posibles problemas de ejecución conocidos

- **Imágenes externas caídas o bloqueadas por el servidor remoto**: el catálogo sustituye la imagen fallida por `'Imagen no disponible'` y `waitForImage()` tiene un timeout de `8000ms` para no bloquear `GENERAR PDF`.
- **Margen o encabezados/pies del navegador al imprimir**: en el diálogo de impresión del navegador, asegurarse de que "Márgenes" esté en "Ninguno / Predeterminado" y "Gráficos de fondo" habilitado si aplica (el CSS ya declara `@page { size: A4 portrait; margin: 0; }` y `print-color-adjust: exact`).
- **Aislamiento de `IndexedDB` en `file://` vs `http://127.0.0.1:5501`**: el navegador mantiene bases de datos separadas para `file://` y para `http://127.0.0.1:5501`. Si se cambia de método de apertura, usar `EXPORTAR PROYECTO` / `IMPORTAR PROYECTO` (JSON) para trasladar los datos.

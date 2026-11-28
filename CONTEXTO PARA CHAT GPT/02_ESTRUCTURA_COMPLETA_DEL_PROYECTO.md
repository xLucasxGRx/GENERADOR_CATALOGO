# 02 — Estructura Completa del Proyecto

## Árbol real de directorios

Obtenido directamente del sistema de archivos del proyecto (`GENERADOR_CATALOGO`):

```text
GENERADOR_CATALOGO/
├── .git/                         # Repositorio Git local (rama main, remoto origin/main)
├── .vscode/
│   └── settings.json             # Configuración de Live Server (puerto 5501)
├── assets/
│   └── logo/                     # Directorio reservado para archivos de logo (actualmente vacío)
├── css/
│   └── styles.css                # Hoja de estilos completa (UI de escritorio + A4 + @media print)
├── js/
│   └── app.js                    # Lógica completa de la aplicación (IIFE)
├── index.html                    # Punto de entrada único HTML5
├── CONTEXTO PARA CHAT GPT/       # Documentación técnica generada para continuidad
└── CONTEXTO_PARA_CHAT_GPT.zip    # Archivo comprimido de la documentación
```

## Inventario y responsabilidad de archivos principales

| Archivo | Tamaño aprox. | Líneas | Tipo | Responsabilidad real |
|---|---:|---:|---|---|
| `index.html` | 10,811 bytes | 204 | Entrada HTML | Define la cabecera (`.app-header`), los dos paneles (`.editor-panel`, `.preview-panel`), la tabla `#products-table`, inputs ocultos de importación y los modales `#paste-modal` y `#import-mode-modal`. Carga `css/styles.css` y `js/app.js`. |
| `css/styles.css` | 24,743 bytes | ~1,127 | Estilos | Define variables `:root`, estilos de escritorio (`#F5F6F8` / tarjetas blancas), tabla sticky y Drag & Drop, vista previa A4 (`210mm × 297mm`), tarjetas compactas (`49mm`), bloque de marca dinámico y reglas `@page` / `@media print`. |
| `js/app.js` | 69,523 bytes | ~2,040 | Lógica JS | Gestiona el estado (`state`), persistencia (`IndexedDB` + `localStorage`), parser TSV/Excel, tabla editable + Drag & Drop, renderizado de vista previa A4, generación de PDF y exportación/importación JSON, XLSX y CSV. |
| `.vscode/settings.json` | 39 bytes | 3 | Config IDE | Configura `"liveServer.settings.port": 5501` para desarrollo opcional con la extensión Live Server de VS Code. |
| `assets/logo/` | — | — | Directorio | Carpeta vacía creada por estructura inicial; los logos subidos desde el equipo se almacenan como Data URL Base64 en `IndexedDB` / JSON. |

## Relaciones entre archivos

```mermaid
flowchart LR
  HTML["index.html"] -->|"<link rel='stylesheet'>"| CSS["css/styles.css"]
  HTML -->|"<script src='js/app.js'>"| JS["js/app.js"]
  JS -->|"Lee/escribe DOM por id y clases"| HTML
  JS -->|"Aplica clases e inline styles (gridRow, gridColumn, transform)"| CSS
  JS <-->|"Persiste y restaura estado"| IDB["IndexedDB (GeneradorCatalogoDB)"]
  JS <-->|"Respaldo espejo"| LS["localStorage"]
```

## Dependencias externas
- **Ninguna.** No existe `package.json`, `node_modules`, bundler ni scripts externos desde CDN.
- Toda la funcionalidad (incluyendo lectura/escritura `.xlsx` ZIP/OOXML e íconos SVG) está implementada de forma nativa en `js/app.js` e `index.html`.

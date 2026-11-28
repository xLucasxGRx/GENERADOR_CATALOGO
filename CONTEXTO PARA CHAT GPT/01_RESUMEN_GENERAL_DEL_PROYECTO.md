# 01 — Resumen General del Proyecto

## Nombre del proyecto
**Generador de Catálogos de Productos** (carpeta raíz: `GENERADOR_CATALOGO`, diseñado para catálogos comerciales como *Dunes Parfums*).

## Objetivo principal
Proveer una aplicación web **100 % local** (sin backend, sin servidor obligatorio, sin base de datos externa ni inicio de sesión) que permita cargar productos masivamente desde Excel o archivos, organizar su orden, previsualizar en tiempo real el catálogo en formato **A4 vertical** y exportarlo a **PDF** conservando todos los datos de forma permanente en el navegador.

## Problema que resuelve
- Elimina la carga manual producto por producto mediante formularios individuales.
- Evita maquetar manualmente catálogos en programas de diseño cada vez que cambian precios o stock.
- Mantiene consistencia visual A4 (cuadrícula de 5 columnas, máximo 17 productos por página y bloque de marca/contacto posicionado dinámicamente).
- Permite guardar y recuperar catálogos completos en archivos `.json`, así como editar precios en Excel (`.xlsx` / `.csv`) y reimportarlos.

## Tecnologías utilizadas

| Capa | Tecnología real | Dependencias externas |
|---|---|---|
| Estructura | HTML5 (`index.html`) | Ninguna |
| Estilos y PDF | CSS3 con Custom Properties, Flexbox, CSS Grid, `@page` y `@media print` (`css/styles.css`) | Ninguna |
| Lógica | JavaScript ES2020+ vanilla en IIFE `'use strict'` (`js/app.js`) | Ninguna |
| Persistencia | API nativa `IndexedDB` + respaldo en `localStorage` | Ninguna |
| Excel `.xlsx` | Generador ZIP (STORE + CRC-32) y lector ZIP (`STORE` + `DecompressionStream('deflate-raw')`) + XML OOXML propio | Ninguna |
| Iconografía | SVG inline embebido en HTML y creado vía `document.createElementNS` en JS | Ninguna |

## Arquitectura general
Aplicación monolítica de cliente puro (Single Page local) sin build step ni transpilación:
- **Panel izquierdo (`.editor-panel`)**: configuración del catálogo, gestión de proyectos (JSON/XLSX/CSV) y tabla editable de productos con Drag & Drop.
- **Panel derecho (`.preview-panel`)**: vista previa en vivo a escala de hojas A4 exactas (`210mm × 297mm`) que son las mismas nodos DOM utilizados por `window.print()` para generar el PDF.
- **Capa de estado y persistencia**: objeto en memoria `state` sincronizado automáticamente con `IndexedDB` (`GeneradorCatalogoDB`) y `localStorage`.

## Alcance actual y características implementadas
- Sin usuarios, contraseñas, backend, inventario, stock ni pasarelas de pago.
- Edición en vivo de título del catálogo, nombre de marca (usado para slug de exportación y `alt` del logo), número de WhatsApp, usuario único de Instagram/TikTok, logo por URL o archivo local (Base64 Data URL) y nombre personalizado del archivo PDF.
- Tabla editable con numeración automática, pegado masivo directo desde Excel, modal `PEGAR PRODUCTOS`, reordenamiento Drag & Drop mediante controlador de 6 puntos con auto-scroll, edición de celdas, eliminación individual, limpieza de tabla y borrado total con confirmación.
- Exportación e importación de proyectos completos en **JSON**, productos en **Excel `.xlsx`** y productos en **CSV** (UTF-8 con BOM).
- Paginación automática de máximo **17 productos por página** con bloque de marca y contactos posicionado dinámicamente según la cantidad de productos de la última fila de cada página.
- Exportación a PDF mediante `window.print()` esperando la carga/decodificación de imágenes y desactivando el escalado visual antes de imprimir.

# 12 — Historial de Desarrollo

Bitácora técnica del proyecto **Generador de Catálogos de Productos**.  
**Fecha de documentación base:** 2026-11-28

---

## Estado base documentado (2026-11-28)

### Evolución acumulada presente en el código actual
1. **Base inicial**: creación de aplicación local HTML/CSS/JS con tabla editable, pegado masivo desde Excel, modal `PEGAR PRODUCTOS`, vista previa A4 vertical y exportación PDF mediante `window.print()`.
2. **Rediseño de estructura A4 (17 productos)**: cambio de 20 a **17 productos por página**, encabezado minimalista centrado en mayúsculas (`STOCK DUNES PARFUMS`), traslado del logo al bloque inferior derecho junto a WhatsApp y TikTok/Instagram con un solo username.
3. **V2 — Corrección PDF y persistencia permanente**: grilla estricta `minmax(0, 1fr)`, limpieza de escalado inline al imprimir, implementación de `IndexedDB` (`GeneradorCatalogoDB`) + respaldo `localStorage`, indicador `Cambios guardados` y confirmaciones antes de limpiar/eliminar.
4. **Ajuste del bloque inferior**: eliminación completa del nombre de marca en texto dentro del bloque inferior derecho dejando únicamente logo grande + WhatsApp + TikTok/Instagram.
5. **V3 y V6 — Compactación de tarjetas**: filas compactas `grid-auto-rows: 49mm`, `row-gap: 2.2mm`, `column-gap: 3mm`, padding `0.9mm 1.1mm`, contenedor de imagen `36.5mm` con `object-fit: contain`.
6. **Gestión de proyectos (JSON / XLSX / CSV)**: sección `GESTIÓN DE PROYECTOS` con exportación/importación completa en JSON, motor nativo ZIP/OOXML para `.xlsx` (STORE y DEFLATE) y CSV UTF-8 con BOM, más modal para elegir reemplazar o agregar al final.
7. **V4 — Rediseño visual CSS**: interfaz de escritorio profesional (`#F5F6F8`, tarjetas blancas, tokens `:root`, píldoras de estado, botones con íconos SVG, responsive).
8. **V5 — Posicionamiento inteligente del bloque inferior**: cálculo por página basado en `ultimaFila = n % 5 || 5` (1–3 productos → a la derecha ocupando las columnas libres; 4–5 productos → debajo centrado).
9. **V7 y V8 — Scroll completo y Drag & Drop**: eliminación del botón `Expandir tabla`, tabla única desplazable de `clamp(380px, 60dvh, 780px)` con cabecera fija y reordenamiento Drag & Drop mediante controlador de 6 puntos con auto-scroll, sincronizado con `IndexedDB`, vista previa, PDF y JSON.
10. **Documentación técnica (`CONTEXTO PARA CHAT GPT`)**: auditoría completa del código fuente real y generación de 14 documentos Markdown + `CONTEXTO_PARA_CHAT_GPT.zip`.

---

## Plantilla para futuras entradas

```markdown
### [YYYY-MM-DD] — Título del cambio (V9+)
- **Archivos modificados:** ...
- **Cambios realizados:** ...
- **Impacto en IndexedDB / JSON / PDF:** ...
- **Pruebas realizadas:** ...
```

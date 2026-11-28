# 05 — Base de Datos y Persistencia Local

El proyecto almacena todos los datos exclusivamente en el navegador del usuario mediante **IndexedDB** como almacenamiento principal y **localStorage** como respaldo espejo.

## 1. Configuración real de IndexedDB

Definida en `js/app.js`:

| Propiedad | Valor exacto |
|---|---|
| Nombre de la base de datos (`DB_NAME`) | `'GeneradorCatalogoDB'` |
| Versión (`DB_VERSION`) | `1` |
| Object Store (`STORE_NAME`) | `'catalogo'` (sin `keyPath`, clave explícita) |
| Clave única del registro (`STATE_KEY`) | `'current_state'` |
| Clave de respaldo (`FALLBACK_STORAGE_KEY`) | `'generador_catalogo_state_v1'` (en `localStorage`) |

## 2. Estructura real del registro guardado

Generada por `serializeState()`:

```json
{
  "title": "STOCK DUNES PARFUMS",
  "description": "",
  "brand": "DUNES PARFUMS",
  "whatsapp": "986 510 573",
  "social": "DUNES.PARFUMS",
  "logoUrl": "",
  "logoFileDataUrl": "data:image/png;base64,...",
  "pdfFilename": "catalogo-productos",
  "products": [
    {
      "name": "Asad Bourbon",
      "price": "S/149",
      "imageUrl": "https://imagen.com/1.png"
    }
  ]
}
```

> **Nota verificada del código:** El campo `description` existe en `state`, en IndexedDB y en la exportación/importación JSON, aunque el formulario HTML actual no muestra un campo de entrada para `description` (fue retirado cuando el encabezado pasó a mostrar solo el título en mayúsculas).

## 3. Operaciones de lectura y escritura

- **Apertura (`openDatabase()`)**: usa `indexedDB.open('GeneradorCatalogoDB', 1)` y crea el store `'catalogo'` en `onupgradeneeded` si no existe. Cachea la promesa en `dbPromise`.
- **Escritura (`persistStateNow()`)**:
  - Protegida por `if (!isInitialized) return;` para impedir escrituras incompletas al arrancar.
  - Abre transacción `'readwrite'` sobre `'catalogo'` y ejecuta `put(payload, 'current_state')`.
  - Refleja `JSON.stringify(payload)` en `localStorage.setItem('generador_catalogo_state_v1', ...)`.
- **Lectura (`loadPersistedState()`)**:
  - Se ejecuta una sola vez al inicio, **antes** de renderizar y de activar `isInitialized = true`.
  - Consulta `get('current_state')` en IndexedDB; si devuelve `null` o falla, intenta `JSON.parse(localStorage.getItem('generador_catalogo_state_v1'))`.
  - Valida tipos de cada campo y asegura al menos una fila vacía si `products` está vacío.
- **No existe borrado automático de la base de datos**: las acciones `Limpiar tabla` y `Eliminar todos los productos` requieren `window.confirm(...)` antes de sobrescribir el registro con filas vacías.

## 4. Guardado automático e indicador visual

- `scheduleSave(immediate = false)`:
  - Al editar texto en formulario o celdas: debounce de `150ms`.
  - En acciones discretas (eliminar fila, reordenar Drag & Drop, pegar desde Excel, subir/quitar logo, limpiar/eliminar todo, importar JSON/XLSX/CSV): guardado inmediato.
- `setSaveStatus(text)` actualiza `#save-status` y `dataset.status`:
  - `'Guardando...'` → `data-status="saving"` (ámbar).
  - `'Cambios guardados'` → `data-status="saved"` (verde).
  - `'Error al guardar'` → `data-status="error"` (rojo, solo si fallan tanto IndexedDB como `localStorage`).

## 5. Persistencia del logo

- **Logo por URL**: se guarda como cadena en `logoUrl` y limpia `logoFileDataUrl`.
- **Logo desde archivo local**: `FileReader.readAsDataURL(file)` convierte la imagen a Base64 (`data:image/...`) y la guarda en `logoFileDataUrl` dentro de IndexedDB (sin límite práctico de 5 MB como `localStorage`).

## 6. Manejo de errores y limitaciones reales

- Si `localStorage` lanza error de cuota (por ejemplo, con un logo local muy pesado en Base64), el error se ignora siempre que `savedToIdb === true`.
- Si `indexedDB` no está disponible (modo incógnito estricto o contexto restringido), el sistema cae automáticamente a `localStorage`.
- **Limitación del protocolo `file://`**: dependiendo del navegador y su política de origen en `file://`, el almacenamiento local queda vinculado al navegador y perfil donde se abrió `index.html`. Para respaldo portable entre equipos o navegadores, debe usarse `EXPORTAR PROYECTO` (JSON).

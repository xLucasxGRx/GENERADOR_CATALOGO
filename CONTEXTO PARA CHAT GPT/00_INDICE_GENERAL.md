# Índice General — Documentación Técnica del Proyecto

**Proyecto:** Generador de Catálogos de Productos (`GENERADOR_CATALOGO`)  
**Última actualización:** 2026-11-28  
**Fuente de verdad:** Código fuente real del repositorio (`index.html`, `css/styles.css`, `js/app.js`, `.vscode/settings.json`).

---

## Descripción de esta carpeta

La carpeta `CONTEXTO PARA CHAT GPT` contiene la documentación técnica completa y verificada del estado real del proyecto **Generador de Catálogos de Productos**. Su finalidad es servir como memoria técnica permanente para iniciar nuevas conversaciones con ChatGPT (u otro asistente) sin perder el contexto arquitectónico, funcional ni las restricciones del proyecto.

## Índice de documentos

| N.º | Archivo | Contenido principal |
|---|---|---|
| 00 | `00_INDICE_GENERAL.md` | Descripción de la carpeta, índice y guía de uso |
| 01 | `01_RESUMEN_GENERAL_DEL_PROYECTO.md` | Propósito, tecnologías, arquitectura y alcance real |
| 02 | `02_ESTRUCTURA_COMPLETA_DEL_PROYECTO.md` | Árbol real de directorios, responsabilidades y relaciones |
| 03 | `03_ARQUITECTURA_Y_FLUJO_DE_FUNCIONAMIENTO.md` | Ciclo de vida, estado, eventos y diagramas Mermaid |
| 04 | `04_MODULOS_FUNCIONES_Y_JAVASCRIPT.md` | Inventario completo de funciones, parámetros y eventos en `js/app.js` |
| 05 | `05_BASE_DE_DATOS_Y_PERSISTENCIA.md` | Esquema real de IndexedDB, respaldo en `localStorage` y autoguardado |
| 06 | `06_PRODUCTOS_TABLA_Y_IMPORTACIONES.md` | Tabla editable, pegado desde Excel, Drag & Drop, JSON, XLSX y CSV |
| 07 | `07_GENERACION_PDF_Y_DISTRIBUCION.md` | Maquetación A4, 17 productos/página, bloque dinámico e impresión PDF |
| 08 | `08_INTERFAZ_CSS_Y_DISENO.md` | Tokens CSS, componentes, tabla, vista previa, responsive e impresión |
| 09 | `09_CONFIGURACION_DEPENDENCIAS_Y_EJECUCION.md` | Ejecución local, compatibilidad de navegadores y requisitos |
| 10 | `10_REGLAS_DE_DESARROLLO_Y_RESTRICCIONES.md` | Reglas de protección, áreas críticas y cómo realizar cambios seguros |
| 11 | `11_ESTADO_ACTUAL_Y_PENDIENTES.md` | Matriz verificada: implementado, no probado en navegador real, incompleto y pendiente |
| 12 | `12_HISTORIAL_DE_DESARROLLO.md` | Bitácora técnica inicial y plantilla para futuras versiones |
| 13 | `13_PROMPT_PARA_CONTINUAR_EN_CHATGPT.md` | Prompt listo para copiar y pegar en una nueva conversación |

## Cómo utilizar esta documentación

1. Al abrir una nueva conversación en ChatGPT, adjunta el archivo `CONTEXTO_PARA_CHAT_GPT.zip` (o los archivos `.md` de esta carpeta).
2. Copia y pega el texto contenido en `13_PROMPT_PARA_CONTINUAR_EN_CHATGPT.md`.
3. Si vas a pedir un cambio específico de código, adjunta también los archivos fuente implicados (`index.html`, `css/styles.css` o `js/app.js`).
4. Al finalizar cambios importantes, actualiza el documento correspondiente y agrega una entrada en `12_HISTORIAL_DE_DESARROLLO.md`.

## Orden recomendado de lectura

1. `01_RESUMEN_GENERAL_DEL_PROYECTO.md` → visión general.
2. `02_ESTRUCTURA_COMPLETA_DEL_PROYECTO.md` y `03_ARQUITECTURA_Y_FLUJO_DE_FUNCIONAMIENTO.md` → cómo se organiza y ejecuta.
3. `04_MODULOS_FUNCIONES_Y_JAVASCRIPT.md` y `05_BASE_DE_DATOS_Y_PERSISTENCIA.md` → detalle interno del código y datos.
4. `06_PRODUCTOS_TABLA_Y_IMPORTACIONES.md`, `07_GENERACION_PDF_Y_DISTRIBUCION.md` y `08_INTERFAZ_CSS_Y_DISENO.md` → subsistemas clave.
5. `10_REGLAS_DE_DESARROLLO_Y_RESTRICCIONES.md` y `11_ESTADO_ACTUAL_Y_PENDIENTES.md` → restricciones y estado verificado.

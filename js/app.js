(() => {
  'use strict';

  const PRODUCTS_PER_PAGE = 17;
  const A4_WIDTH_PX = 793.7007874;  // 210mm at 96dpi
  const A4_HEIGHT_PX = 1122.519685; // 297mm at 96dpi
  const DEFAULT_DOCUMENT_TITLE = document.title;

  const SVG_NS = 'http://www.w3.org/2000/svg';

  const ICON_PATHS = {
    whatsapp:
      'M12.031 2C6.508 2 2.016 6.492 2.016 12.016c0 1.766.461 3.489 1.336 5.008L2 22l5.117-1.344a9.975 9.975 0 0 0 4.914 1.289h.004c5.52 0 10.012-4.492 10.012-10.016C22.047 6.492 17.555 2 12.031 2zm5.828 14.172c-.246.695-1.441 1.332-1.988 1.414-.508.078-1.168.109-1.887-.117-.434-.141-.992-.324-1.707-.633-3.004-1.297-4.965-4.32-5.117-4.52-.148-.199-1.223-1.629-1.223-3.105 0-1.477.773-2.203 1.047-2.504.273-.301.598-.375.797-.375.199 0 .398.004.574.012.184.008.43-.07.672.512.246.598.844 2.063.918 2.215.074.148.125.324.023.523-.098.199-.148.324-.297.496-.148.176-.313.391-.449.527-.148.148-.305.309-.133.609.176.301.777 1.281 1.668 2.078 1.148 1.023 2.113 1.34 2.414 1.492.301.148.477.125.652-.074.176-.199.746-.871.945-1.172.199-.301.398-.25.672-.148.273.098 1.742.82 2.039.969.301.148.5.223.574.348.074.125.074.723-.172 1.418z',
    tiktok:
      'M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5 2.59 2.59 0 0 1-2.6-2.59 2.59 2.59 0 0 1 2.6-2.59c.27 0 .52.04.77.12V9.66a5.7 5.7 0 0 0-.77-.05A5.69 5.69 0 0 0 4.17 15.3 5.69 5.69 0 0 0 9.86 21a5.69 5.69 0 0 0 5.68-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z',
    instagram:
      'M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2zm-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6zm9.65 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'
  };

  const DB_NAME = 'GeneradorCatalogoDB';
  const DB_VERSION = 1;
  const STORE_NAME = 'catalogo';
  const STATE_KEY = 'current_state';
  const FALLBACK_STORAGE_KEY = 'generador_catalogo_state_v1';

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

  // DOM References
  const el = {
    productCount: document.getElementById('product-count'),
    pageCount: document.getElementById('page-count'),
    saveStatus: document.getElementById('save-status'),
    pdfFilename: document.getElementById('pdf-filename'),
    btnGeneratePdf: document.getElementById('btn-generate-pdf'),

    catalogTitle: document.getElementById('catalog-title'),
    catalogBrand: document.getElementById('catalog-brand'),
    catalogWhatsapp: document.getElementById('catalog-whatsapp'),
    catalogSocial: document.getElementById('catalog-social'),
    logoUrl: document.getElementById('logo-url'),
    logoFile: document.getElementById('logo-file'),
    btnClearLogo: document.getElementById('btn-clear-logo'),

    btnOpenPaste: document.getElementById('btn-open-paste'),
    btnAddRow: document.getElementById('btn-add-row'),
    btnClearTable: document.getElementById('btn-clear-table'),
    btnDeleteAll: document.getElementById('btn-delete-all'),

    btnExportProject: document.getElementById('btn-export-project'),
    btnImportProject: document.getElementById('btn-import-project'),
    btnExportXlsx: document.getElementById('btn-export-xlsx'),
    btnImportXlsx: document.getElementById('btn-import-xlsx'),
    btnExportCsv: document.getElementById('btn-export-csv'),
    btnImportCsv: document.getElementById('btn-import-csv'),
    inputImportProject: document.getElementById('input-import-project'),
    inputImportXlsx: document.getElementById('input-import-xlsx'),
    inputImportCsv: document.getElementById('input-import-csv'),

    tableWrapper: document.getElementById('table-wrapper'),
    productsTbody: document.getElementById('products-tbody'),
    previewViewport: document.getElementById('preview-viewport'),
    previewContainer: document.getElementById('preview-container'),

    pasteModal: document.getElementById('paste-modal'),
    pasteTextarea: document.getElementById('paste-textarea'),
    btnClosePaste: document.getElementById('btn-close-paste'),
    btnCancelPaste: document.getElementById('btn-cancel-paste'),
    btnConfirmPaste: document.getElementById('btn-confirm-paste'),

    importModeModal: document.getElementById('import-mode-modal'),
    importModeMessage: document.getElementById('import-mode-message'),
    btnCloseImportMode: document.getElementById('btn-close-import-mode'),
    btnImportCancel: document.getElementById('btn-import-cancel'),
    btnImportAppend: document.getElementById('btn-import-append'),
    btnImportReplace: document.getElementById('btn-import-replace')
  };

  let previewTimer = null;
  let saveTimer = null;
  let isInitialized = false;
  let dbPromise = null;
  let pendingImportedProducts = null;
  let dragSourceIndex = null;
  let dragOverRow = null;
  let dragDropPosition = 'before';

  /* =========================
     Permanent Local Storage (IndexedDB + localStorage fallback)
     ========================= */
  function setSaveStatus(text) {
    if (el.saveStatus) {
      el.saveStatus.textContent = text;
      const lower = String(text || '').toLowerCase();
      if (lower.includes('error')) {
        el.saveStatus.dataset.status = 'error';
      } else if (lower.includes('guardando')) {
        el.saveStatus.dataset.status = 'saving';
      } else {
        el.saveStatus.dataset.status = 'saved';
      }
    }
  }

  function openDatabase() {
    if (dbPromise) return dbPromise;
    if (typeof indexedDB === 'undefined') {
      return Promise.resolve(null);
    }

    dbPromise = new Promise((resolve) => {
      try {
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        request.onupgradeneeded = (event) => {
          const db = event.target.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            db.createObjectStore(STORE_NAME);
          }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => resolve(null);
      } catch (_err) {
        resolve(null);
      }
    });

    return dbPromise;
  }

  function serializeState() {
    return {
      title: state.title,
      description: state.description,
      brand: state.brand,
      whatsapp: state.whatsapp,
      social: state.social,
      logoUrl: state.logoUrl,
      logoFileDataUrl: state.logoFileDataUrl,
      pdfFilename: state.pdfFilename,
      products: state.products.map((p) => ({
        name: p.name || '',
        price: p.price || '',
        imageUrl: p.imageUrl || ''
      }))
    };
  }

  async function persistStateNow() {
    if (!isInitialized) return;

    const payload = serializeState();
    let savedToIdb = false;

    const db = await openDatabase();
    if (db) {
      savedToIdb = await new Promise((resolve) => {
        try {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.objectStore(STORE_NAME).put(payload, STATE_KEY);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch (_err) {
          resolve(false);
        }
      });
    }

    // Mirror to localStorage as additional safety (ignore quota errors for huge local logos)
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(FALLBACK_STORAGE_KEY, JSON.stringify(payload));
      }
    } catch (_err) {
      if (!savedToIdb) {
        setSaveStatus('Error al guardar');
        return;
      }
    }

    setSaveStatus('Cambios guardados');
  }

  function scheduleSave(immediate = false) {
    if (!isInitialized) return;

    setSaveStatus('Guardando...');
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }

    if (immediate) {
      persistStateNow();
    } else {
      saveTimer = setTimeout(() => {
        saveTimer = null;
        persistStateNow();
      }, 150);
    }
  }

  async function loadPersistedState() {
    let saved = null;

    const db = await openDatabase();
    if (db) {
      saved = await new Promise((resolve) => {
        try {
          const tx = db.transaction(STORE_NAME, 'readonly');
          const req = tx.objectStore(STORE_NAME).get(STATE_KEY);
          req.onsuccess = () => resolve(req.result || null);
          req.onerror = () => resolve(null);
        } catch (_err) {
          resolve(null);
        }
      });
    }

    if (!saved && typeof localStorage !== 'undefined') {
      try {
        const raw = localStorage.getItem(FALLBACK_STORAGE_KEY);
        if (raw) saved = JSON.parse(raw);
      } catch (_err) {
        saved = null;
      }
    }

    if (!saved || typeof saved !== 'object') return;

    state.title = typeof saved.title === 'string' ? saved.title : '';
    state.description = typeof saved.description === 'string' ? saved.description : '';
    state.brand = typeof saved.brand === 'string' ? saved.brand : '';
    state.whatsapp = typeof saved.whatsapp === 'string' ? saved.whatsapp : '';
    state.social = typeof saved.social === 'string' ? saved.social : '';
    state.logoUrl = typeof saved.logoUrl === 'string' ? saved.logoUrl : '';
    state.logoFileDataUrl = typeof saved.logoFileDataUrl === 'string' ? saved.logoFileDataUrl : '';
    state.pdfFilename = typeof saved.pdfFilename === 'string' && saved.pdfFilename.trim()
      ? saved.pdfFilename
      : 'catalogo-productos';

    if (Array.isArray(saved.products) && saved.products.length > 0) {
      state.products = saved.products.map((p) => ({
        name: typeof p?.name === 'string' ? p.name : '',
        price: typeof p?.price === 'string' ? p.price : '',
        imageUrl: typeof p?.imageUrl === 'string' ? p.imageUrl : ''
      }));
    } else {
      state.products = [createEmptyProduct()];
    }
  }

  function syncFormFromState() {
    el.catalogTitle.value = state.title;
    el.catalogBrand.value = state.brand;
    el.catalogWhatsapp.value = state.whatsapp;
    el.catalogSocial.value = state.social;
    el.logoUrl.value = state.logoUrl;
    el.pdfFilename.value = state.pdfFilename;
  }

  function createEmptyProduct() {
    return { name: '', price: '', imageUrl: '' };
  }

  function isProductFilled(product) {
    return Boolean(
      (product.name && product.name.trim()) ||
      (product.price && product.price.trim()) ||
      (product.imageUrl && product.imageUrl.trim())
    );
  }

  function getActiveProducts() {
    return state.products.filter(isProductFilled);
  }

  function getEffectiveLogo() {
    if (state.logoFileDataUrl) {
      return state.logoFileDataUrl;
    }
    return state.logoUrl.trim();
  }

  /* =========================
     TSV / Excel Parser
     ========================= */
  function splitDelimitedRows(rawText, delimiter) {
    const rows = [];
    let currentRow = [];
    let currentField = '';
    let inQuotes = false;

    for (let i = 0; i < rawText.length; i++) {
      const ch = rawText[i];
      const next = rawText[i + 1];

      if (inQuotes) {
        if (ch === '"' && next === '"') {
          currentField += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          currentField += ch;
        }
      } else {
        if (ch === '"' && currentField.length === 0) {
          inQuotes = true;
        } else if (ch === delimiter) {
          currentRow.push(currentField.trim());
          currentField = '';
        } else if (ch === '\r' && next === '\n') {
          currentRow.push(currentField.trim());
          rows.push(currentRow);
          currentRow = [];
          currentField = '';
          i++;
        } else if (ch === '\n' || ch === '\r') {
          currentRow.push(currentField.trim());
          rows.push(currentRow);
          currentRow = [];
          currentField = '';
        } else {
          currentField += ch;
        }
      }
    }

    if (currentField.length > 0 || currentRow.length > 0) {
      currentRow.push(currentField.trim());
      rows.push(currentRow);
    }

    return rows.filter((row) => row.some((cell) => cell !== ''));
  }

  function looksLikeHeaderRow(cells) {
    if (!cells || cells.length < 2) return false;
    const joined = cells.join(' ').toLowerCase();
    if (/https?:\/\//i.test(joined)) return false;

    const first = cells[0].toLowerCase();
    const second = (cells[1] || '').toLowerCase();
    const third = (cells[2] || '').toLowerCase();

    const headerTerms = [
      'n°', 'nº', 'n.', 'n.º', 'no', '#', 'num', 'número', 'numero',
      'nombre', 'producto', 'nombre del producto', 'artículo', 'articulo', 'item',
      'precio', 'valor', 'costo', 'price',
      'url', 'imagen', 'url de imagen', 'url imagen', 'foto', 'image'
    ];

    const matches = [first, second, third].filter((c) => headerTerms.includes(c)).length;
    return matches >= 2;
  }

  function parseTabularInput(rawText) {
    if (!rawText || !rawText.trim()) return [];

    const hasTabs = rawText.includes('\t');
    const hasPipes = !hasTabs && rawText.includes('|');
    const delimiter = hasTabs ? '\t' : (hasPipes ? '|' : '\t');

    const rawRows = splitDelimitedRows(rawText, delimiter);
    if (rawRows.length === 0) return [];

    let startIndex = 0;
    if (rawRows.length > 1 && looksLikeHeaderRow(rawRows[0])) {
      startIndex = 1;
    }

    const parsed = [];
    for (let i = startIndex; i < rawRows.length; i++) {
      const cols = rawRows[i];
      if (!cols.some((c) => c !== '')) continue;

      // Support 4-column copy from Excel that includes a leading row number column
      if (cols.length >= 4 && /^\d+[.)°º]?$/.test(cols[0])) {
        parsed.push({
          name: cols[1] || '',
          price: cols[2] || '',
          imageUrl: cols[3] || ''
        });
      } else {
        parsed.push({
          name: cols[0] || '',
          price: cols[1] || '',
          imageUrl: cols[2] || ''
        });
      }
    }

    return parsed;
  }

  /* =========================
     Table Rendering & Actions
     ========================= */
  function renderTable() {
    if (state.products.length === 0) {
      state.products.push(createEmptyProduct());
    }

    const fragment = document.createDocumentFragment();

    state.products.forEach((product, index) => {
      const tr = document.createElement('tr');
      tr.dataset.index = String(index);

      const tdDrag = document.createElement('td');
      tdDrag.className = 'cell-drag';
      const dragHandle = document.createElement('button');
      dragHandle.type = 'button';
      dragHandle.className = 'drag-handle';
      dragHandle.title = 'Arrastrar para reordenar';
      dragHandle.setAttribute('aria-label', `Reordenar producto ${index + 1}`);
      const gripSvg = document.createElementNS(SVG_NS, 'svg');
      gripSvg.setAttribute('viewBox', '0 0 16 16');
      gripSvg.setAttribute('class', 'drag-handle-svg');
      gripSvg.setAttribute('aria-hidden', 'true');
      const gripPath = document.createElementNS(SVG_NS, 'path');
      gripPath.setAttribute(
        'd',
        'M5.5 3.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zm5 0a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zm-5 3.25a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zm5 0a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zm-5 3.25a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zm5 0a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5z'
      );
      gripSvg.appendChild(gripPath);
      dragHandle.appendChild(gripSvg);
      tdDrag.appendChild(dragHandle);

      const tdNum = document.createElement('td');
      tdNum.className = 'cell-num';
      tdNum.textContent = String(index + 1);

      const tdName = document.createElement('td');
      const inputName = document.createElement('input');
      inputName.type = 'text';
      inputName.className = 'cell-input';
      inputName.dataset.field = 'name';
      inputName.dataset.col = '0';
      inputName.value = product.name;
      inputName.placeholder = index === 0 ? 'Nombre del producto' : '';
      inputName.setAttribute('aria-label', `Nombre del producto ${index + 1}`);
      tdName.appendChild(inputName);

      const tdPrice = document.createElement('td');
      const inputPrice = document.createElement('input');
      inputPrice.type = 'text';
      inputPrice.className = 'cell-input';
      inputPrice.dataset.field = 'price';
      inputPrice.dataset.col = '1';
      inputPrice.value = product.price;
      inputPrice.placeholder = index === 0 ? 'Ej. S/149' : '';
      inputPrice.setAttribute('aria-label', `Precio del producto ${index + 1}`);
      tdPrice.appendChild(inputPrice);

      const tdUrl = document.createElement('td');
      const inputUrl = document.createElement('input');
      inputUrl.type = 'text';
      inputUrl.className = 'cell-input';
      inputUrl.dataset.field = 'imageUrl';
      inputUrl.dataset.col = '2';
      inputUrl.value = product.imageUrl;
      inputUrl.placeholder = index === 0 ? 'https://imagen.com/1.png' : '';
      inputUrl.setAttribute('aria-label', `URL de imagen del producto ${index + 1}`);
      tdUrl.appendChild(inputUrl);

      const tdAction = document.createElement('td');
      tdAction.className = 'cell-action';
      const btnDelete = document.createElement('button');
      btnDelete.type = 'button';
      btnDelete.className = 'btn-delete-row';
      btnDelete.dataset.action = 'delete-row';
      btnDelete.title = 'Eliminar fila';
      btnDelete.setAttribute('aria-label', `Eliminar fila ${index + 1}`);
      btnDelete.textContent = '×';
      tdAction.appendChild(btnDelete);

      tr.append(tdDrag, tdNum, tdName, tdPrice, tdUrl, tdAction);
      fragment.appendChild(tr);
    });

    el.productsTbody.innerHTML = '';
    el.productsTbody.appendChild(fragment);
  }

  function addEmptyRow(focusNewRow = false) {
    state.products.push(createEmptyProduct());
    renderTable();
    scheduleSave();
    if (focusNewRow) {
      const lastRow = el.productsTbody.lastElementChild;
      if (lastRow) {
        const firstInput = lastRow.querySelector('input[data-field="name"]');
        if (firstInput) firstInput.focus();
      }
    }
  }

  function deleteRow(index) {
    if (state.products.length <= 1) {
      state.products = [createEmptyProduct()];
    } else {
      state.products.splice(index, 1);
    }
    renderTable();
    renderPreview();
    scheduleSave(true);
  }

  function reorderProduct(fromIndex, toIndex) {
    if (
      fromIndex === toIndex ||
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= state.products.length ||
      toIndex >= state.products.length
    ) {
      return;
    }

    const [moved] = state.products.splice(fromIndex, 1);
    state.products.splice(toIndex, 0, moved);
    renderTable();
    renderPreview();
    scheduleSave(true);
  }

  function clearDragVisuals() {
    if (dragOverRow) {
      dragOverRow.classList.remove('drag-over-top', 'drag-over-bottom');
      dragOverRow = null;
    }
    const draggingRows = el.productsTbody.querySelectorAll('tr.is-dragging');
    draggingRows.forEach((row) => {
      row.classList.remove('is-dragging');
      row.draggable = false;
    });
  }

  function autoScrollTableOnDrag(clientY) {
    if (!el.tableWrapper || typeof el.tableWrapper.getBoundingClientRect !== 'function') return;
    const rect = el.tableWrapper.getBoundingClientRect();
    const edgeThreshold = 46;
    const maxStep = 18;

    if (clientY < rect.top + edgeThreshold) {
      const ratio = Math.max(0.2, (rect.top + edgeThreshold - clientY) / edgeThreshold);
      el.tableWrapper.scrollTop -= Math.round(maxStep * ratio);
    } else if (clientY > rect.bottom - edgeThreshold) {
      const ratio = Math.max(0.2, (clientY - (rect.bottom - edgeThreshold)) / edgeThreshold);
      el.tableWrapper.scrollTop += Math.round(maxStep * ratio);
    }
  }

  function clearTableCells() {
    if (getActiveProducts().length > 0) {
      const confirmed = window.confirm('¿Deseas limpiar el contenido de todas las filas de la tabla?');
      if (!confirmed) return;
    }
    state.products = state.products.map(() => createEmptyProduct());
    renderTable();
    renderPreview();
    scheduleSave(true);
  }

  function deleteAllProducts() {
    if (getActiveProducts().length > 0 || state.products.length > 1) {
      const confirmed = window.confirm('¿Deseas eliminar todos los productos del catálogo? Esta acción no se puede deshacer.');
      if (!confirmed) return;
    }
    state.products = [createEmptyProduct()];
    renderTable();
    renderPreview();
    scheduleSave(true);
  }

  function insertProductsAt(startRowIndex, importedProducts) {
    if (!importedProducts || importedProducts.length === 0) return;

    for (let i = 0; i < importedProducts.length; i++) {
      const targetIndex = startRowIndex + i;
      if (targetIndex < state.products.length) {
        state.products[targetIndex] = { ...importedProducts[i] };
      } else {
        state.products.push({ ...importedProducts[i] });
      }
    }

    renderTable();
    renderPreview();
    scheduleSave(true);
  }

  function appendImportedProducts(importedProducts) {
    if (!importedProducts || importedProducts.length === 0) return;

    const hasOnlyEmptyRows = state.products.every((p) => !isProductFilled(p));
    if (hasOnlyEmptyRows) {
      state.products = importedProducts.map((p) => ({ ...p }));
    } else {
      // Remove trailing completely empty rows before appending
      while (state.products.length > 0 && !isProductFilled(state.products[state.products.length - 1])) {
        state.products.pop();
      }
      importedProducts.forEach((p) => state.products.push({ ...p }));
    }

    renderTable();
    renderPreview();
    scheduleSave(true);
  }

  /* =========================
     Table Direct Excel Paste
     ========================= */
  function handleTablePaste(event) {
    const input = event.target.closest('input.cell-input');
    if (!input) return;

    const clipboardText = (event.clipboardData || window.clipboardData)?.getData('text/plain');
    if (!clipboardText) return;

    const isMultiCell = clipboardText.includes('\t') || clipboardText.includes('\n') || clipboardText.includes('\r');
    if (!isMultiCell) {
      // Allow regular single-cell paste
      return;
    }

    event.preventDefault();

    const tr = input.closest('tr');
    const rowIndex = Number(tr.dataset.index);
    const colIndex = Number(input.dataset.col);
    const fieldName = input.dataset.field;

    const hasTabs = clipboardText.includes('\t');

    // If user pasted a single column of multiple rows into Price or Image URL
    if (!hasTabs && colIndex > 0) {
      const lines = clipboardText
        .split(/\r\n|\n|\r/)
        .map((line) => line.trim())
        .filter((line) => line !== '');

      if (lines.length === 0) return;

      for (let i = 0; i < lines.length; i++) {
        const targetIndex = rowIndex + i;
        if (!state.products[targetIndex]) {
          state.products.push(createEmptyProduct());
        }
        state.products[targetIndex][fieldName] = lines[i];
      }

      renderTable();
      renderPreview();
      scheduleSave(true);
      return;
    }

    // Standard Excel multi-column / multi-row paste
    const parsed = parseTabularInput(clipboardText);
    if (parsed.length === 0) return;

    insertProductsAt(rowIndex, parsed);
  }

  /* =========================
     Catalog Preview Rendering
     ========================= */
  function schedulePreviewRender() {
    if (previewTimer) {
      clearTimeout(previewTimer);
    }
    previewTimer = setTimeout(() => {
      previewTimer = null;
      renderPreview();
    }, 100);
  }

  function createVectorIcon(name) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('class', 'contact-icon');
    svg.setAttribute('aria-hidden', 'true');

    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', ICON_PATHS[name]);
    svg.appendChild(path);
    return svg;
  }

  function createPageHeader() {
    const header = document.createElement('header');
    header.className = 'page-header';

    const titleEl = document.createElement('h1');
    titleEl.className = 'page-title';
    titleEl.textContent = state.title.trim() || 'STOCK DUNES PARFUMS';
    header.appendChild(titleEl);

    return header;
  }

  function getBrandBlockPlacement(pageProductCount) {
    if (pageProductCount === 0) {
      return { row: 2, colStart: 1, colEnd: 6, placement: 'below' };
    }

    const totalRows = Math.ceil(pageProductCount / 5);
    const remainder = pageProductCount % 5;
    const lastRowCount = remainder === 0 ? 5 : remainder;

    if (lastRowCount <= 3) {
      return {
        row: totalRows,
        colStart: lastRowCount + 1,
        colEnd: 6,
        placement: lastRowCount === 3 ? 'beside-narrow' : 'beside'
      };
    }

    return {
      row: totalRows + 1,
      colStart: 1,
      colEnd: 6,
      placement: 'below'
    };
  }

  function createBrandContactBlock(pageProductCount) {
    const block = document.createElement('aside');
    block.className = 'brand-contact-block';
    const { row, colStart, colEnd, placement } = getBrandBlockPlacement(pageProductCount);
    block.style.gridRow = `${row} / ${row + 1}`;
    block.style.gridColumn = `${colStart} / ${colEnd}`;
    block.dataset.brandRow = String(row);
    block.dataset.placement = placement;

    const inner = document.createElement('div');
    inner.className = 'brand-contact-inner';

    const logoSrc = getEffectiveLogo();
    const whatsappText = state.whatsapp.trim();
    const socialText = state.social.trim();

    if (logoSrc) {
      const logoImg = document.createElement('img');
      logoImg.className = 'brand-logo';
      logoImg.src = logoSrc;
      logoImg.alt = state.brand.trim() || 'Logo de marca';
      logoImg.loading = 'eager';
      logoImg.decoding = 'async';
      logoImg.addEventListener('error', () => {
        logoImg.style.display = 'none';
      });
      inner.appendChild(logoImg);
    }

    if (whatsappText || socialText) {
      const contacts = document.createElement('div');
      contacts.className = 'brand-contacts';

      if (whatsappText) {
        const waRow = document.createElement('div');
        waRow.className = 'contact-row contact-whatsapp';

        const waIcons = document.createElement('span');
        waIcons.className = 'contact-icons';
        waIcons.appendChild(createVectorIcon('whatsapp'));

        const waText = document.createElement('span');
        waText.className = 'contact-text';
        waText.textContent = whatsappText;

        waRow.append(waIcons, waText);
        contacts.appendChild(waRow);
      }

      if (socialText) {
        const socialRow = document.createElement('div');
        socialRow.className = 'contact-row contact-social';

        const socialIcons = document.createElement('span');
        socialIcons.className = 'contact-icons';
        socialIcons.appendChild(createVectorIcon('tiktok'));
        socialIcons.appendChild(createVectorIcon('instagram'));

        const socialHandle = document.createElement('span');
        socialHandle.className = 'contact-text';
        socialHandle.textContent = socialText;

        socialRow.append(socialIcons, socialHandle);
        contacts.appendChild(socialRow);
      }

      inner.appendChild(contacts);
    }

    block.appendChild(inner);
    return block;
  }

  function createProductCard(product) {
    const card = document.createElement('article');
    card.className = 'product-card';

    const imgBox = document.createElement('div');
    imgBox.className = 'product-image-box';

    const imageUrl = (product.imageUrl || '').trim();
    if (imageUrl) {
      const img = document.createElement('img');
      img.className = 'product-image';
      img.src = imageUrl;
      img.alt = product.name.trim() || 'Producto';
      img.loading = 'eager';
      img.decoding = 'async';
      img.addEventListener('error', () => {
        imgBox.innerHTML = '';
        const fallback = document.createElement('div');
        fallback.className = 'product-image-placeholder';
        fallback.textContent = 'Imagen no disponible';
        imgBox.appendChild(fallback);
      });
      imgBox.appendChild(img);
    } else {
      const placeholder = document.createElement('div');
      placeholder.className = 'product-image-placeholder';
      placeholder.textContent = 'Sin imagen';
      imgBox.appendChild(placeholder);
    }

    const info = document.createElement('div');
    info.className = 'product-info';

    const nameEl = document.createElement('p');
    nameEl.className = 'product-name';
    nameEl.textContent = product.name.trim() || '—';

    const priceEl = document.createElement('p');
    priceEl.className = 'product-price';
    priceEl.textContent = product.price.trim() || '';

    info.append(nameEl, priceEl);
    card.append(imgBox, info);
    return card;
  }

  function renderPreview() {
    const activeProducts = getActiveProducts();
    const totalProducts = activeProducts.length;
    const totalPages = Math.max(1, Math.ceil(totalProducts / PRODUCTS_PER_PAGE));

    el.productCount.textContent = String(totalProducts);
    el.pageCount.textContent = String(totalPages);

    const fragment = document.createDocumentFragment();

    for (let pageIndex = 0; pageIndex < totalPages; pageIndex++) {
      const slot = document.createElement('div');
      slot.className = 'a4-page-slot';

      const page = document.createElement('div');
      page.className = 'a4-page';

      page.appendChild(createPageHeader());

      const grid = document.createElement('div');
      grid.className = 'products-grid';

      const start = pageIndex * PRODUCTS_PER_PAGE;
      const pageProducts = activeProducts.slice(start, start + PRODUCTS_PER_PAGE);

      if (totalProducts === 0) {
        const emptyMsg = document.createElement('div');
        emptyMsg.className = 'empty-catalog-message';
        emptyMsg.textContent = 'Agrega o pega productos en la tabla para visualizar el catálogo.';
        grid.appendChild(emptyMsg);
      } else {
        pageProducts.forEach((product) => {
          grid.appendChild(createProductCard(product));
        });
      }

      grid.appendChild(createBrandContactBlock(pageProducts.length));
      page.appendChild(grid);

      slot.appendChild(page);
      fragment.appendChild(slot);
    }

    el.previewContainer.innerHTML = '';
    el.previewContainer.appendChild(fragment);
    updatePreviewScale();
  }

  function updatePreviewScale() {
    const viewportWidth = el.previewViewport.clientWidth - 40; // horizontal padding
    if (viewportWidth <= 0) return;

    const scale = Math.min(1, viewportWidth / A4_WIDTH_PX);
    const scaledWidth = Math.floor(A4_WIDTH_PX * scale);
    const scaledHeight = Math.floor(A4_HEIGHT_PX * scale);

    const slots = el.previewContainer.querySelectorAll('.a4-page-slot');
    slots.forEach((slot) => {
      slot.style.width = `${scaledWidth}px`;
      slot.style.height = `${scaledHeight}px`;
      const page = slot.firstElementChild;
      if (page) {
        page.style.transform = scale < 1 ? `scale(${scale})` : 'none';
      }
    });
  }

  /* =========================
     PDF Generation
     ========================= */
  function waitForImage(img, timeoutMs = 8000) {
    return new Promise((resolve) => {
      if (img.complete) {
        if (img.naturalWidth > 0 && typeof img.decode === 'function') {
          img.decode().catch(() => {}).finally(resolve);
        } else {
          resolve();
        }
        return;
      }

      let finished = false;
      const done = () => {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        img.removeEventListener('load', onLoad);
        img.removeEventListener('error', done);
        resolve();
      };

      const onLoad = () => {
        if (typeof img.decode === 'function') {
          img.decode().catch(() => {}).finally(done);
        } else {
          done();
        }
      };

      const timer = setTimeout(done, timeoutMs);
      img.addEventListener('load', onLoad);
      img.addEventListener('error', done);
    });
  }

  function waitForAllPreviewImages() {
    const images = Array.from(el.previewContainer.querySelectorAll('img'));
    if (images.length === 0) return Promise.resolve();
    return Promise.all(images.map((img) => waitForImage(img)));
  }

  function sanitizeFilename(name) {
    const cleaned = (name || '')
      .trim()
      .replace(/\.pdf$/i, '')
      .replace(/[<>:"/\\|?*\x00-\x1F]/g, '-')
      .replace(/\s+/g, ' ')
      .trim();
    return cleaned || 'catalogo-productos';
  }

  function clearPreviewScaleForPrint() {
    const slots = el.previewContainer.querySelectorAll('.a4-page-slot');
    slots.forEach((slot) => {
      slot.style.width = '';
      slot.style.height = '';
      const page = slot.firstElementChild;
      if (page) {
        page.style.transform = '';
      }
    });
  }

  async function handleGeneratePdf() {
    if (previewTimer) {
      clearTimeout(previewTimer);
      previewTimer = null;
      renderPreview();
    }

    const originalButtonText = el.btnGeneratePdf.textContent;
    el.btnGeneratePdf.disabled = true;
    el.btnGeneratePdf.textContent = 'CARGANDO IMÁGENES...';

    try {
      await waitForAllPreviewImages();

      const customTitle = sanitizeFilename(el.pdfFilename.value);
      document.title = customTitle;

      // Remove inline screen scaling so print uses true 210x297mm dimensions
      clearPreviewScaleForPrint();

      let restored = false;
      const restoreAfterPrint = () => {
        if (restored) return;
        restored = true;
        document.title = DEFAULT_DOCUMENT_TITLE;
        updatePreviewScale();
        window.removeEventListener('afterprint', restoreAfterPrint);
      };
      window.addEventListener('afterprint', restoreAfterPrint);

      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      window.print();

      setTimeout(restoreAfterPrint, 1500);
    } finally {
      el.btnGeneratePdf.disabled = false;
      el.btnGeneratePdf.textContent = originalButtonText;
    }
  }

  /* =========================
     Modal "PEGAR PRODUCTOS"
     ========================= */
  function openPasteModal() {
    el.pasteTextarea.value = '';
    el.pasteModal.hidden = false;
    el.pasteTextarea.focus();
  }

  function closePasteModal() {
    el.pasteModal.hidden = true;
  }

  function confirmPasteModal() {
    const parsed = parseTabularInput(el.pasteTextarea.value);
    if (parsed.length > 0) {
      appendImportedProducts(parsed);
    }
    closePasteModal();
  }

  /* =========================
     Project & Product Export / Import (JSON, XLSX, CSV)
     ========================= */
  function getDateStamp() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function getCatalogSlug() {
    const raw = (state.brand || state.title || 'productos')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s-]/g, ' ')
      .trim();
    const firstWord = raw.split(/\s+/).find((w) => w && w !== 'stock' && w !== 'catalogo') || 'productos';
    return firstWord;
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /* --- 1 & 2. JSON Project Export / Import --- */
  function buildProjectExportObject() {
    const snapshot = serializeState();
    return {
      format: 'generador-catalogo-proyecto',
      version: 1,
      exportedAt: new Date().toISOString(),
      info: {
        title: snapshot.title,
        description: snapshot.description,
        brand: snapshot.brand,
        whatsapp: snapshot.whatsapp,
        social: snapshot.social,
        pdfFilename: snapshot.pdfFilename
      },
      logo: {
        url: snapshot.logoUrl,
        fileDataUrl: snapshot.logoFileDataUrl
      },
      config: {
        productsPerPage: PRODUCTS_PER_PAGE,
        columns: 5,
        maxRows: 4,
        pageFormat: 'A4-portrait',
        layout: 'compact-dynamic-brand-bottom-right'
      },
      products: snapshot.products.filter(isProductFilled).map((p, idx) => ({
        order: idx + 1,
        name: p.name,
        price: p.price,
        imageUrl: p.imageUrl
      }))
    };
  }

  async function handleExportProject() {
    await persistStateNow();
    const projectData = buildProjectExportObject();
    const jsonText = JSON.stringify(projectData, null, 2);
    const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
    const filename = `catalogo-${getCatalogSlug()}-${getDateStamp()}.json`;
    downloadBlob(blob, filename);
  }

  function validateProjectJson(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) return false;
    if (!Array.isArray(data.products)) return false;
    if (data.format && data.format !== 'generador-catalogo-proyecto') return false;
    const hasInfo = data.info && typeof data.info === 'object';
    const hasLegacyTopLevel = typeof data.title === 'string' || typeof data.brand === 'string';
    return Boolean(hasInfo || hasLegacyTopLevel);
  }

  async function importProjectFromText(jsonText) {
    let parsed;
    try {
      parsed = JSON.parse(jsonText);
    } catch (_err) {
      window.alert('El archivo seleccionado no es un JSON válido.');
      return;
    }

    if (!validateProjectJson(parsed)) {
      window.alert('El archivo JSON no tiene una estructura compatible con este generador de catálogos.');
      return;
    }

    const confirmed = window.confirm(
      'Importar este proyecto reemplazará el catálogo que tienes abierto actualmente. ¿Deseas continuar?'
    );
    if (!confirmed) return;

    const info = parsed.info || parsed;
    const logo = parsed.logo || {};

    state.title = typeof info.title === 'string' ? info.title : '';
    state.description = typeof info.description === 'string' ? info.description : '';
    state.brand = typeof info.brand === 'string' ? info.brand : '';
    state.whatsapp = typeof info.whatsapp === 'string' ? info.whatsapp : '';
    state.social = typeof info.social === 'string' ? info.social : '';
    state.pdfFilename = typeof info.pdfFilename === 'string' && info.pdfFilename.trim()
      ? info.pdfFilename
      : 'catalogo-productos';

    state.logoUrl = typeof logo.url === 'string'
      ? logo.url
      : (typeof parsed.logoUrl === 'string' ? parsed.logoUrl : '');
    state.logoFileDataUrl = typeof logo.fileDataUrl === 'string'
      ? logo.fileDataUrl
      : (typeof parsed.logoFileDataUrl === 'string' ? parsed.logoFileDataUrl : '');

    const restoredProducts = parsed.products
      .map((p) => ({
        name: typeof p?.name === 'string' ? p.name : '',
        price: typeof p?.price === 'string' ? p.price : (p?.price != null ? String(p.price) : ''),
        imageUrl: typeof p?.imageUrl === 'string' ? p.imageUrl : ''
      }))
      .filter(isProductFilled);

    state.products = restoredProducts.length > 0 ? restoredProducts : [createEmptyProduct()];

    el.logoFile.value = '';
    syncFormFromState();
    renderTable();
    renderPreview();
    await persistStateNow();
  }

  /* --- 3 & 4. Native XLSX (ZIP + OOXML) Export / Import --- */
  const CRC32_TABLE = (() => {
    const table = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let j = 0; j < 8; j++) {
        c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      }
      table[i] = c >>> 0;
    }
    return table;
  })();

  function crc32(bytes) {
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) {
      crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  function buildZipStore(files) {
    const encoder = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    for (const file of files) {
      const nameBytes = encoder.encode(file.name);
      const dataBytes = typeof file.content === 'string' ? encoder.encode(file.content) : file.content;
      const checksum = crc32(dataBytes);

      const localHeader = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(localHeader.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true); // UTF-8 filename flag
      lv.setUint16(8, 0, true);      // STORE (no compression)
      lv.setUint16(10, 0, true);
      lv.setUint16(12, 0, true);
      lv.setUint32(14, checksum, true);
      lv.setUint32(18, dataBytes.length, true);
      lv.setUint32(22, dataBytes.length, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      localHeader.set(nameBytes, 30);

      localParts.push(localHeader, dataBytes);

      const centralHeader = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(centralHeader.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, 0, true);
      cv.setUint16(14, 0, true);
      cv.setUint32(16, checksum, true);
      cv.setUint32(20, dataBytes.length, true);
      cv.setUint32(24, dataBytes.length, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      centralHeader.set(nameBytes, 46);

      centralParts.push(centralHeader);
      offset += localHeader.length + dataBytes.length;
    }

    const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    const totalLength = offset + centralSize + eocd.length;
    const result = new Uint8Array(totalLength);
    let pos = 0;
    for (const part of localParts) {
      result.set(part, pos);
      pos += part.length;
    }
    for (const part of centralParts) {
      result.set(part, pos);
      pos += part.length;
    }
    result.set(eocd, pos);
    return result;
  }

  async function inflateRawBytes(compressedBytes) {
    if (typeof DecompressionStream === 'undefined') {
      throw new Error('DecompressionStream no disponible en este navegador.');
    }
    const ds = new DecompressionStream('deflate-raw');
    const writer = ds.writable.getWriter();
    writer.write(compressedBytes);
    writer.close();
    const chunks = [];
    const reader = ds.readable.getReader();
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      if (value) chunks.push(value);
    }
    const total = chunks.reduce((sum, c) => sum + c.length, 0);
    const out = new Uint8Array(total);
    let offset = 0;
    for (const c of chunks) {
      out.set(c, offset);
      offset += c.length;
    }
    return out;
  }

  async function extractZipEntries(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);
    const view = new DataView(arrayBuffer);
    const decoder = new TextDecoder('utf-8');

    // Locate End of Central Directory (EOCD)
    let eocdOffset = -1;
    const minOffset = Math.max(0, bytes.length - 65557);
    for (let i = bytes.length - 22; i >= minOffset; i--) {
      if (view.getUint32(i, true) === 0x06054b50) {
        eocdOffset = i;
        break;
      }
    }
    if (eocdOffset === -1) {
      throw new Error('Archivo XLSX inválido (cabecera ZIP no encontrada).');
    }

    const totalEntries = view.getUint16(eocdOffset + 10, true);
    let cdOffset = view.getUint32(eocdOffset + 16, true);
    const entries = new Map();

    for (let i = 0; i < totalEntries; i++) {
      if (view.getUint32(cdOffset, true) !== 0x02014b50) break;

      const method = view.getUint16(cdOffset + 10, true);
      const compressedSize = view.getUint32(cdOffset + 20, true);
      const nameLen = view.getUint16(cdOffset + 28, true);
      const extraLen = view.getUint16(cdOffset + 30, true);
      const commentLen = view.getUint16(cdOffset + 32, true);
      const localHeaderOffset = view.getUint32(cdOffset + 42, true);

      const name = decoder.decode(bytes.subarray(cdOffset + 46, cdOffset + 46 + nameLen));
      cdOffset += 46 + nameLen + extraLen + commentLen;

      const localNameLen = view.getUint16(localHeaderOffset + 26, true);
      const localExtraLen = view.getUint16(localHeaderOffset + 28, true);
      const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
      const rawData = bytes.subarray(dataStart, dataStart + compressedSize);

      if (method === 0) {
        entries.set(name, decoder.decode(rawData));
      } else if (method === 8) {
        const inflated = await inflateRawBytes(rawData);
        entries.set(name, decoder.decode(inflated));
      }
    }

    return entries;
  }

  function escapeXml(text) {
    return String(text || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  function unescapeXml(text) {
    return String(text || '')
      .replace(/&apos;/g, "'")
      .replace(/&quot;/g, '"')
      .replace(/&gt;/g, '>')
      .replace(/&lt;/g, '<')
      .replace(/&amp;/g, '&')
      .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex) => String.fromCodePoint(parseInt(hex, 16)))
      .replace(/&#(\d+);/g, (_m, dec) => String.fromCodePoint(parseInt(dec, 10)));
  }

  function buildProductsXlsxBytes(products) {
    const inlineStrCell = (ref, value) =>
      `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${escapeXml(value)}</t></is></c>`;

    const rowXmlParts = [];
    rowXmlParts.push(
      `<row r="1">` +
        inlineStrCell('A1', 'N.º') +
        inlineStrCell('B1', 'Nombre del producto') +
        inlineStrCell('C1', 'Precio') +
        inlineStrCell('D1', 'URL de imagen') +
      `</row>`
    );

    products.forEach((product, idx) => {
      const r = idx + 2;
      rowXmlParts.push(
        `<row r="${r}">` +
          `<c r="A${r}"><v>${idx + 1}</v></c>` +
          inlineStrCell(`B${r}`, product.name || '') +
          inlineStrCell(`C${r}`, product.price || '') +
          inlineStrCell(`D${r}`, product.imageUrl || '') +
        `</row>`
      );
    });

    const sheetXml =
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
        `<cols>` +
          `<col min="1" max="1" width="8" customWidth="1"/>` +
          `<col min="2" max="2" width="32" customWidth="1"/>` +
          `<col min="3" max="3" width="14" customWidth="1"/>` +
          `<col min="4" max="4" width="48" customWidth="1"/>` +
        `</cols>` +
        `<sheetData>${rowXmlParts.join('')}</sheetData>` +
      `</worksheet>`;

    const contentTypesXml =
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
        `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
        `<Default Extension="xml" ContentType="application/xml"/>` +
        `<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>` +
        `<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>` +
      `</Types>`;

    const rootRelsXml =
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
        `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>` +
      `</Relationships>`;

    const workbookXml =
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
        `<sheets><sheet name="Productos" sheetId="1" r:id="rId1"/></sheets>` +
      `</workbook>`;

    const workbookRelsXml =
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
        `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>` +
      `</Relationships>`;

    return buildZipStore([
      { name: '[Content_Types].xml', content: contentTypesXml },
      { name: '_rels/.rels', content: rootRelsXml },
      { name: 'xl/workbook.xml', content: workbookXml },
      { name: 'xl/_rels/workbook.xml.rels', content: workbookRelsXml },
      { name: 'xl/worksheets/sheet1.xml', content: sheetXml }
    ]);
  }

  function handleExportXlsx() {
    const activeProducts = getActiveProducts();
    const xlsxBytes = buildProductsXlsxBytes(activeProducts);
    const blob = new Blob([xlsxBytes], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
    const filename = `productos-${getCatalogSlug()}-${getDateStamp()}.xlsx`;
    downloadBlob(blob, filename);
  }

  function colLettersToIndex(letters) {
    let idx = 0;
    for (let i = 0; i < letters.length; i++) {
      idx = idx * 26 + (letters.charCodeAt(i) - 64);
    }
    return idx - 1;
  }

  function parseSharedStringsXml(xmlText) {
    if (!xmlText) return [];
    const strings = [];
    const siMatches = xmlText.matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>/gi);
    for (const m of siMatches) {
      const inner = m[1];
      const textParts = [...inner.matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/gi)].map((t) => unescapeXml(t[1]));
      strings.push(textParts.join(''));
    }
    return strings;
  }

  function resolveFirstSheetPath(entries) {
    const workbookXml = entries.get('xl/workbook.xml') || '';
    const relsXml = entries.get('xl/_rels/workbook.xml.rels') || '';

    const sheetMatch = workbookXml.match(/<sheet\b[^>]*r:id="([^"]+)"/i);
    if (sheetMatch && relsXml) {
      const relId = sheetMatch[1];
      const relRegex = new RegExp(`<Relationship\\b[^>]*Id="${relId}"[^>]*Target="([^"]+)"`, 'i');
      const relRegexAlt = new RegExp(`<Relationship\\b[^>]*Target="([^"]+)"[^>]*Id="${relId}"`, 'i');
      const targetMatch = relsXml.match(relRegex) || relsXml.match(relRegexAlt);
      if (targetMatch) {
        const target = targetMatch[1].replace(/^\/+/, '');
        const normalized = target.startsWith('xl/') ? target : `xl/${target}`;
        if (entries.has(normalized)) return normalized;
      }
    }

    if (entries.has('xl/worksheets/sheet1.xml')) return 'xl/worksheets/sheet1.xml';
    for (const key of entries.keys()) {
      if (/^xl\/worksheets\/sheet\d+\.xml$/i.test(key)) return key;
    }
    return null;
  }

  function mapRowsToProducts(rawRows) {
    const nonEmptyRows = rawRows.filter((r) => r.some((cell) => String(cell || '').trim() !== ''));
    if (nonEmptyRows.length === 0) return [];

    let startIndex = 0;
    let nameIdx = 0;
    let priceIdx = 1;
    let urlIdx = 2;

    const firstRow = nonEmptyRows[0].map((c) => String(c || '').trim());
    if (looksLikeHeaderRow(firstRow)) {
      startIndex = 1;
      const lower = firstRow.map((c) => c.toLowerCase());
      const foundName = lower.findIndex((c) => c.includes('nombre') || c.includes('producto') || c.includes('art'));
      const foundPrice = lower.findIndex((c) => c.includes('precio') || c.includes('valor') || c.includes('price'));
      const foundUrl = lower.findIndex((c) => c.includes('url') || c.includes('imagen') || c.includes('foto') || c.includes('image'));

      if (foundName !== -1) nameIdx = foundName;
      if (foundPrice !== -1) priceIdx = foundPrice;
      if (foundUrl !== -1) urlIdx = foundUrl;
    }

    const products = [];
    for (let i = startIndex; i < nonEmptyRows.length; i++) {
      const cols = nonEmptyRows[i].map((c) => String(c || '').trim());
      if (!cols.some((c) => c !== '')) continue;

      let product;
      if (startIndex === 0 && cols.length >= 4 && /^\d+[.)°º]?$/.test(cols[0])) {
        product = { name: cols[1] || '', price: cols[2] || '', imageUrl: cols[3] || '' };
      } else {
        product = {
          name: cols[nameIdx] || '',
          price: cols[priceIdx] || '',
          imageUrl: cols[urlIdx] || ''
        };
      }

      if (isProductFilled(product)) {
        products.push(product);
      }
    }

    return products;
  }

  async function parseProductsFromXlsx(arrayBuffer) {
    const entries = await extractZipEntries(arrayBuffer);
    const sheetPath = resolveFirstSheetPath(entries);
    if (!sheetPath) {
      throw new Error('No se encontró ninguna hoja de cálculo en el archivo XLSX.');
    }

    const sharedStrings = parseSharedStringsXml(entries.get('xl/sharedStrings.xml'));
    const sheetXml = entries.get(sheetPath) || '';
    const rows = [];

    const rowMatches = sheetXml.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/gi);
    for (const rowMatch of rowMatches) {
      const rowInner = rowMatch[1];
      const rowCells = [];
      let fallbackCol = 0;

      const cellMatches = rowInner.matchAll(/<c\b([^>]*)>([\s\S]*?)<\/c>/gi);
      for (const cellMatch of cellMatches) {
        const attrs = cellMatch[1];
        const cellInner = cellMatch[2];

        const refMatch = attrs.match(/\br="([A-Z]+)\d+"/i);
        const colIdx = refMatch ? colLettersToIndex(refMatch[1].toUpperCase()) : fallbackCol;
        fallbackCol = colIdx + 1;

        const typeMatch = attrs.match(/\bt="([^"]+)"/i);
        const cellType = typeMatch ? typeMatch[1] : '';

        let cellValue = '';
        if (cellType === 'inlineStr') {
          const textParts = [...cellInner.matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/gi)].map((t) => unescapeXml(t[1]));
          cellValue = textParts.join('');
        } else if (cellType === 's') {
          const vMatch = cellInner.match(/<v\b[^>]*>([\s\S]*?)<\/v>/i);
          const strIdx = vMatch ? parseInt(vMatch[1], 10) : -1;
          cellValue = strIdx >= 0 && strIdx < sharedStrings.length ? sharedStrings[strIdx] : '';
        } else {
          const vMatch = cellInner.match(/<v\b[^>]*>([\s\S]*?)<\/v>/i);
          cellValue = vMatch ? unescapeXml(vMatch[1]) : '';
        }

        rowCells[colIdx] = cellValue.trim();
      }

      if (rowCells.length > 0) {
        rows.push(rowCells);
      }
    }

    return mapRowsToProducts(rows);
  }

  /* --- 5. CSV Export / Import (Excel-compatible UTF-8 BOM) --- */
  function escapeCsvCell(value) {
    const str = String(value || '');
    if (/[",\r\n;]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  function buildProductsCsvText(products) {
    const lines = ['Nombre del producto,Precio,URL de imagen'];
    products.forEach((p) => {
      lines.push([
        escapeCsvCell(p.name),
        escapeCsvCell(p.price),
        escapeCsvCell(p.imageUrl)
      ].join(','));
    });
    return `\uFEFF${lines.join('\r\n')}`;
  }

  function handleExportCsv() {
    const activeProducts = getActiveProducts();
    const csvText = buildProductsCsvText(activeProducts);
    const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8' });
    const filename = `productos-${getCatalogSlug()}-${getDateStamp()}.csv`;
    downloadBlob(blob, filename);
  }

  function detectCsvDelimiter(text) {
    const firstLine = text.split(/\r\n|\n|\r/).find((line) => line.trim() !== '') || '';
    const countOutsideQuotes = (delim) => {
      let inQuotes = false;
      let count = 0;
      for (let i = 0; i < firstLine.length; i++) {
        const ch = firstLine[i];
        if (ch === '"') inQuotes = !inQuotes;
        else if (!inQuotes && ch === delim) count++;
      }
      return count;
    };

    const tabs = countOutsideQuotes('\t');
    const semis = countOutsideQuotes(';');
    const commas = countOutsideQuotes(',');

    if (tabs >= semis && tabs >= commas && tabs > 0) return '\t';
    if (semis > commas && semis > 0) return ';';
    return ',';
  }

  function parseProductsFromCsv(rawText) {
    const cleanText = String(rawText || '').replace(/^\uFEFF/, '');
    if (!cleanText.trim()) return [];
    const delimiter = detectCsvDelimiter(cleanText);
    const rawRows = splitDelimitedRows(cleanText, delimiter);
    return mapRowsToProducts(rawRows);
  }

  /* --- Shared Import Mode Modal (Excel & CSV) --- */
  function openImportModeModal(products, sourceLabel) {
    pendingImportedProducts = products;
    el.importModeMessage.textContent =
      `Se encontraron ${products.length} producto${products.length === 1 ? '' : 's'} en el archivo ${sourceLabel}. ` +
      '¿Deseas reemplazar los productos actuales o agregarlos al final de la lista? (Los datos generales del catálogo no se modificarán).';
    el.importModeModal.hidden = false;
  }

  function closeImportModeModal() {
    pendingImportedProducts = null;
    el.importModeModal.hidden = true;
  }

  async function applyPendingImport(mode) {
    if (!pendingImportedProducts || pendingImportedProducts.length === 0) {
      closeImportModeModal();
      return;
    }

    const productsToApply = pendingImportedProducts.map((p) => ({ ...p }));
    closeImportModeModal();

    if (mode === 'replace') {
      state.products = productsToApply;
      renderTable();
      renderPreview();
      await persistStateNow();
    } else if (mode === 'append') {
      appendImportedProducts(productsToApply);
      await persistStateNow();
    }
  }

  /* =========================
     Event Listeners & Init
     ========================= */
  function bindEvents() {
    // Catalog info inputs (update preview & auto-save without touching products)
    el.catalogTitle.addEventListener('input', (e) => {
      state.title = e.target.value;
      schedulePreviewRender();
      scheduleSave();
    });

    el.catalogBrand.addEventListener('input', (e) => {
      state.brand = e.target.value;
      schedulePreviewRender();
      scheduleSave();
    });

    el.catalogWhatsapp.addEventListener('input', (e) => {
      state.whatsapp = e.target.value;
      schedulePreviewRender();
      scheduleSave();
    });

    el.catalogSocial.addEventListener('input', (e) => {
      state.social = e.target.value;
      schedulePreviewRender();
      scheduleSave();
    });

    el.logoUrl.addEventListener('input', (e) => {
      state.logoUrl = e.target.value;
      if (state.logoUrl.trim()) {
        state.logoFileDataUrl = '';
        el.logoFile.value = '';
      }
      schedulePreviewRender();
      scheduleSave();
    });

    el.logoFile.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = () => {
        state.logoFileDataUrl = typeof reader.result === 'string' ? reader.result : '';
        state.logoUrl = '';
        el.logoUrl.value = '';
        renderPreview();
        scheduleSave(true);
      };
      reader.readAsDataURL(file);
    });

    el.btnClearLogo.addEventListener('click', () => {
      state.logoUrl = '';
      state.logoFileDataUrl = '';
      el.logoUrl.value = '';
      el.logoFile.value = '';
      renderPreview();
      scheduleSave(true);
    });

    el.pdfFilename.addEventListener('input', (e) => {
      state.pdfFilename = e.target.value;
      scheduleSave();
    });

    // Table actions
    el.btnAddRow.addEventListener('click', () => addEmptyRow(true));
    el.btnClearTable.addEventListener('click', clearTableCells);
    el.btnDeleteAll.addEventListener('click', deleteAllProducts);
    el.btnOpenPaste.addEventListener('click', openPasteModal);
    el.btnGeneratePdf.addEventListener('click', handleGeneratePdf);

    // Table Drag & Drop Reordering (activated strictly via the 6-dot drag handle)
    el.productsTbody.addEventListener('mousedown', (e) => {
      const handle = e.target.closest('.drag-handle');
      if (!handle) return;
      const tr = handle.closest('tr');
      if (tr) {
        tr.draggable = true;
      }
    });

    el.productsTbody.addEventListener('mouseup', () => {
      if (dragSourceIndex === null) {
        el.productsTbody.querySelectorAll('tr[draggable="true"]').forEach((row) => {
          row.draggable = false;
        });
      }
    });

    el.productsTbody.addEventListener('dragstart', (e) => {
      const tr = e.target.closest('tr');
      if (!tr || !tr.draggable) {
        e.preventDefault();
        return;
      }
      dragSourceIndex = Number(tr.dataset.index);
      tr.classList.add('is-dragging');
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', String(dragSourceIndex));
      }
    });

    el.productsTbody.addEventListener('dragover', (e) => {
      if (dragSourceIndex === null) return;
      e.preventDefault();
      if (e.dataTransfer) {
        e.dataTransfer.dropEffect = 'move';
      }

      if (typeof e.clientY === 'number') {
        autoScrollTableOnDrag(e.clientY);
      }

      const targetRow = e.target.closest('tr');
      if (!targetRow) return;

      const targetIndex = Number(targetRow.dataset.index);
      if (targetIndex === dragSourceIndex) {
        if (dragOverRow) {
          dragOverRow.classList.remove('drag-over-top', 'drag-over-bottom');
          dragOverRow = null;
        }
        return;
      }

      let position = 'before';
      if (typeof targetRow.getBoundingClientRect === 'function' && typeof e.clientY === 'number') {
        const rect = targetRow.getBoundingClientRect();
        position = e.clientY > rect.top + rect.height / 2 ? 'after' : 'before';
      }

      if (dragOverRow && dragOverRow !== targetRow) {
        dragOverRow.classList.remove('drag-over-top', 'drag-over-bottom');
      }
      dragOverRow = targetRow;
      dragDropPosition = position;
      targetRow.classList.remove('drag-over-top', 'drag-over-bottom');
      targetRow.classList.add(position === 'after' ? 'drag-over-bottom' : 'drag-over-top');
    });

    el.productsTbody.addEventListener('drop', (e) => {
      if (dragSourceIndex === null) return;
      e.preventDefault();

      const targetRow = e.target.closest('tr') || dragOverRow;
      const fromIndex = dragSourceIndex;
      const position = dragDropPosition;

      clearDragVisuals();
      dragSourceIndex = null;

      if (!targetRow) return;
      const targetIndex = Number(targetRow.dataset.index);
      if (Number.isNaN(targetIndex) || targetIndex === fromIndex) return;

      const toIndex = position === 'after'
        ? (fromIndex < targetIndex ? targetIndex : targetIndex + 1)
        : (fromIndex < targetIndex ? targetIndex - 1 : targetIndex);

      reorderProduct(fromIndex, toIndex);
    });

    el.productsTbody.addEventListener('dragend', () => {
      clearDragVisuals();
      dragSourceIndex = null;
    });

    // Project & Product Export / Import actions
    el.btnExportProject.addEventListener('click', handleExportProject);
    el.btnImportProject.addEventListener('click', () => {
      el.inputImportProject.value = '';
      el.inputImportProject.click();
    });

    el.inputImportProject.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        await importProjectFromText(text);
      } catch (_err) {
        window.alert('No se pudo leer el archivo del proyecto.');
      } finally {
        el.inputImportProject.value = '';
      }
    });

    el.btnExportXlsx.addEventListener('click', handleExportXlsx);
    el.btnImportXlsx.addEventListener('click', () => {
      el.inputImportXlsx.value = '';
      el.inputImportXlsx.click();
    });

    el.inputImportXlsx.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const buffer = await file.arrayBuffer();
        const products = await parseProductsFromXlsx(buffer);
        if (products.length === 0) {
          window.alert('No se encontraron productos válidos en el archivo Excel.');
          return;
        }
        openImportModeModal(products, 'Excel');
      } catch (_err) {
        window.alert('No se pudo leer el archivo XLSX. Asegúrate de que sea un archivo de Excel válido.');
      } finally {
        el.inputImportXlsx.value = '';
      }
    });

    el.btnExportCsv.addEventListener('click', handleExportCsv);
    el.btnImportCsv.addEventListener('click', () => {
      el.inputImportCsv.value = '';
      el.inputImportCsv.click();
    });

    el.inputImportCsv.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        const products = parseProductsFromCsv(text);
        if (products.length === 0) {
          window.alert('No se encontraron productos válidos en el archivo CSV.');
          return;
        }
        openImportModeModal(products, 'CSV');
      } catch (_err) {
        window.alert('No se pudo leer el archivo CSV.');
      } finally {
        el.inputImportCsv.value = '';
      }
    });

    // Table delegation: live cell editing
    el.productsTbody.addEventListener('input', (e) => {
      const input = e.target.closest('input.cell-input');
      if (!input) return;

      const tr = input.closest('tr');
      const index = Number(tr.dataset.index);
      const field = input.dataset.field;
      if (state.products[index] && field) {
        state.products[index][field] = input.value;
        schedulePreviewRender();
        scheduleSave();
      }
    });

    // Table delegation: delete row
    el.productsTbody.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-action="delete-row"]');
      if (!btn) return;
      const tr = btn.closest('tr');
      deleteRow(Number(tr.dataset.index));
    });

    // Table delegation: bulk paste from Excel
    el.productsTbody.addEventListener('paste', handleTablePaste);

    // Keyboard helper: Enter in last row adds a new row
    el.productsTbody.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      const input = e.target.closest('input.cell-input');
      if (!input) return;

      const tr = input.closest('tr');
      const index = Number(tr.dataset.index);
      if (index === state.products.length - 1) {
        e.preventDefault();
        addEmptyRow(true);
      }
    });

    // Modal events (PEGAR PRODUCTOS)
    el.btnClosePaste.addEventListener('click', closePasteModal);
    el.btnCancelPaste.addEventListener('click', closePasteModal);
    el.btnConfirmPaste.addEventListener('click', confirmPasteModal);

    el.pasteModal.addEventListener('click', (e) => {
      if (e.target === el.pasteModal) {
        closePasteModal();
      }
    });

    // Modal events (Import Mode: Replace vs Append)
    el.btnCloseImportMode.addEventListener('click', closeImportModeModal);
    el.btnImportCancel.addEventListener('click', closeImportModeModal);
    el.btnImportAppend.addEventListener('click', () => applyPendingImport('append'));
    el.btnImportReplace.addEventListener('click', () => applyPendingImport('replace'));

    el.importModeModal.addEventListener('click', (e) => {
      if (e.target === el.importModeModal) {
        closeImportModeModal();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!el.pasteModal.hidden) closePasteModal();
        if (!el.importModeModal.hidden) closeImportModeModal();
      }
    });

    // Keep A4 preview scaled proportionally on resize
    if (typeof ResizeObserver !== 'undefined') {
      const resizeObserver = new ResizeObserver(() => updatePreviewScale());
      resizeObserver.observe(el.previewViewport);
    } else {
      window.addEventListener('resize', updatePreviewScale);
    }
  }

  async function init() {
    bindEvents();
    await loadPersistedState();
    syncFormFromState();
    renderTable();
    renderPreview();
    isInitialized = true;
    setSaveStatus('Cambios guardados');
  }

  init();
})();

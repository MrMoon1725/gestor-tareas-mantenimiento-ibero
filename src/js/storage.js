(function (root) {
  "use strict";

  const STORAGE_KEY = "techstock_items_v2";
  const LEGACY_KEY = "techstock_items_v1";

  const DEFAULT_ITEMS = [
    { id: 1, name: "Portátil Dell Latitude", category: "Hardware", qty: 5, status: "Disponible" },
    { id: 2, name: "Licencia GitHub Enterprise", category: "Software", qty: 12, status: "Disponible" },
    { id: 3, name: "Revisión de switch piso 2", category: "Redes", qty: 1, status: "En proceso" },
  ];

  function safeClone(value) {
    if (typeof structuredClone === "function") {
      return structuredClone(value);
    }
    return JSON.parse(JSON.stringify(value));
  }

  function cloneDefaults() {
    return safeClone(DEFAULT_ITEMS);
  }

  function parseStoredArray(raw) {
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : null;
    } catch (_err) {
      return null;
    }
  }

  function saveItems(items, store) {
    const target = store || (typeof localStorage !== "undefined" ? localStorage : null);
    if (!target) return;
    try {
      target.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (_err) {
      // Ignora cuotas llenas o bloqueo de almacenamiento en modo privado
    }
  }

  function loadItems(store) {
    const target = store || (typeof localStorage !== "undefined" ? localStorage : null);
    if (!target) return cloneDefaults();

    try {
      const current = parseStoredArray(target.getItem(STORAGE_KEY));
      if (current) return current;

      const legacy = parseStoredArray(target.getItem(LEGACY_KEY));
      if (legacy) {
        saveItems(legacy, target);
        return legacy;
      }
    } catch (_err) {
      // Recupera datos base si el navegador bloquea o corrompe el acceso
    }

    const defaults = cloneDefaults();
    saveItems(defaults, target);
    return defaults;
  }

  const api = {
    STORAGE_KEY,
    LEGACY_KEY,
    DEFAULT_ITEMS,
    cloneDefaults,
    parseStoredArray,
    loadItems,
    saveItems,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.TechStock = root.TechStock || {};
    root.TechStock.storage = api;
  }
})(typeof window !== "undefined" ? window : globalThis);

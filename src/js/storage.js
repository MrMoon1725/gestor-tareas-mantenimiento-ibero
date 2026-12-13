(function (root) {
  "use strict";

  const STORAGE_KEY = "techstock_items_v2";
  const LEGACY_KEY = "techstock_items_v1";

  const DEFAULT_ITEMS = [
    { id: 1, name: "Portátil Dell Latitude", category: "Hardware", qty: 5, status: "Disponible" },
    { id: 2, name: "Licencia GitHub Enterprise", category: "Software", qty: 12, status: "Disponible" },
    { id: 3, name: "Revisión de switch piso 2", category: "Redes", qty: 1, status: "En proceso" },
  ];

  function resolveStore(store) {
    if (store) return store;
    return typeof localStorage !== "undefined" ? localStorage : null;
  }

  function cloneDefaults() {
    if (typeof structuredClone === "function") {
      return structuredClone(DEFAULT_ITEMS);
    }
    return JSON.parse(JSON.stringify(DEFAULT_ITEMS));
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
    const target = resolveStore(store);
    if (!target) return;
    try {
      target.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (_err) {
      // Ignora cuotas llenas o bloqueo de almacenamiento en modo privado
    }
  }

  function readFromKey(target, key) {
    try {
      return parseStoredArray(target.getItem(key));
    } catch (_err) {
      return null;
    }
  }

  function loadItems(store) {
    const target = resolveStore(store);
    if (!target) return cloneDefaults();

    const current = readFromKey(target, STORAGE_KEY);
    if (current) return current;

    const legacy = readFromKey(target, LEGACY_KEY);
    if (legacy) {
      saveItems(legacy, target);
      return legacy;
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

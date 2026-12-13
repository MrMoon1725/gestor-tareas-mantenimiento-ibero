(function (root) {
  "use strict";

  function isValidName(name) {
    return typeof name === "string" && name.trim().length >= 3;
  }

  function isValidQty(qty) {
    const num = Number(qty);
    return Number.isInteger(num) && num >= 0;
  }

  function isDuplicateName(items, name) {
    const normalized = String(name).trim().toLowerCase();
    return items.some((item) => String(item.name).trim().toLowerCase() === normalized);
  }

  function buildNormalizedItem(input, cleanName) {
    return {
      id: Date.now(),
      name: cleanName,
      category: input.category ? input.category : "Hardware",
      qty: Number(input.qty),
      status: input.status ? input.status : "Disponible",
    };
  }

  function validateItemInput(input, existingItems = []) {
    const cleanName = String(input.name ?? "").trim();
    if (!isValidName(cleanName)) {
      return { ok: false, field: "itemName", message: "El nombre debe tener al menos 3 caracteres." };
    }
    if (!isValidQty(input.qty)) {
      return { ok: false, field: "itemQty", message: "La cantidad debe ser un número entero mayor o igual a 0." };
    }
    if (isDuplicateName(existingItems, cleanName)) {
      return { ok: false, field: "itemName", message: "Ya existe un registro con ese nombre en el inventario." };
    }
    return {
      ok: true,
      field: null,
      message: "",
      item: buildNormalizedItem(input, cleanName),
    };
  }

  function matchesQuery(item, query) {
    if (!query) return true;
    return String(item.name).toLowerCase().includes(query);
  }

  function matchesCategory(item, category) {
    if (category === "Todas") return true;
    return item.category === category;
  }

  function matchesStatus(item, status) {
    if (status === "Todos") return true;
    return item.status === status;
  }

  function filterItems(items, criteria = {}) {
    const query = String(criteria.query ?? "").trim().toLowerCase();
    const category = criteria.category ? criteria.category : "Todas";
    const status = criteria.status ? criteria.status : "Todos";
    return items.filter(
      (item) =>
        matchesQuery(item, query) &&
        matchesCategory(item, category) &&
        matchesStatus(item, status)
    );
  }

  const api = {
    isValidName,
    isValidQty,
    isDuplicateName,
    validateItemInput,
    matchesQuery,
    matchesCategory,
    matchesStatus,
    filterItems,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.TechStock = root.TechStock || {};
    root.TechStock.validator = api;
  }
})(typeof window !== "undefined" ? window : globalThis);

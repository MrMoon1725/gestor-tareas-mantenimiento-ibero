(function (root) {
  "use strict";

  const AUDIT_KEY = "techstock_audit_v1";
  const MAX_AUDIT_ENTRIES = 8;

  function resolveStore(store) {
    if (store) return store;
    return typeof localStorage !== "undefined" ? localStorage : null;
  }

  function readAuditLogs(store) {
    const target = resolveStore(store);
    if (!target) return [];
    try {
      const raw = target.getItem(AUDIT_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_err) {
      return [];
    }
  }

  function addAuditEntry(action, store) {
    const target = resolveStore(store);
    const stamp = new Date().toLocaleTimeString();
    const nextLogs = [`[${stamp}] ${action}`, ...readAuditLogs(target)].slice(0, MAX_AUDIT_ENTRIES);

    if (target) {
      try {
        target.setItem(AUDIT_KEY, JSON.stringify(nextLogs));
      } catch (_err) {
        // Ignora errores de almacenamiento restringido
      }
    }
    return nextLogs;
  }

  const api = {
    AUDIT_KEY,
    MAX_AUDIT_ENTRIES,
    readAuditLogs,
    addAuditEntry,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.TechStock = root.TechStock || {};
    root.TechStock.audit = api;
  }
})(typeof window !== "undefined" ? window : globalThis);

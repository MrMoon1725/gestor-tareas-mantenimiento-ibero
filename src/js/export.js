(function (root) {
  "use strict";

  const FORMULA_PREFIX = /^[=+\-@]/;

  function escapeCsvCell(value) {
    const raw = String(value ?? "");
    const safe = FORMULA_PREFIX.test(raw) ? `'${raw}` : raw;
    if (/[",\n\r]/.test(safe)) {
      return `"${safe.replace(/"/g, '""')}"`;
    }
    return safe;
  }

  function buildCsvContent(rows) {
    const header = "ID,Nombre,Categoria,Cantidad,Estado";
    const lines = rows.map((row) =>
      [row.id, row.name, row.category, row.qty, row.status].map(escapeCsvCell).join(",")
    );
    return [header, ...lines].join("\n");
  }

  function downloadCsv(rows, filename) {
    const content = buildCsvContent(rows);
    const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename || "techstock_registros.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  const api = {
    escapeCsvCell,
    buildCsvContent,
    downloadCsv,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.TechStock = root.TechStock || {};
    root.TechStock.exportCsv = api;
  }
})(typeof window !== "undefined" ? window : globalThis);

(function (root) {
  "use strict";

  const { storage, validator, audit, exportCsv, theme, ui } = root.TechStock;

  let items = storage.loadItems();

  function readValue(id, fallback) {
    const el = document.getElementById(id);
    return el ? el.value : fallback;
  }

  function getFilterCriteria() {
    return {
      query: readValue("searchInput", ""),
      category: readValue("filterCategory", "Todas"),
      status: readValue("filterStatus", "Todos"),
    };
  }

  function readFormInput() {
    return {
      name: readValue("itemName", ""),
      category: readValue("itemCategory", "Hardware"),
      qty: readValue("itemQty", ""),
      status: readValue("itemStatus", "Disponible"),
    };
  }

  function refreshView() {
    const visible = validator.filterItems(items, getFilterCriteria());
    ui.renderItemsTable(visible, items.length);
  }

  function handleFormSubmit(event) {
    event.preventDefault();
    ui.clearAllInvalidFields();

    const result = validator.validateItemInput(readFormInput(), items);
    if (!result.ok) {
      ui.showFeedback(result.message, "error");
      ui.setFieldInvalid(result.field, true);
      document.getElementById(result.field)?.focus();
      return;
    }

    items = [...items, result.item];
    storage.saveItems(items);
    refreshView();
    event.target.reset();
    ui.renderAuditList(audit.addAuditEntry(`Registro agregado: ${result.item.name}`));
    ui.showFeedback("Registro guardado correctamente.", "ok");
  }

  function handleTableClick(event) {
    const btn = event.target.closest('button[data-action="delete"]');
    if (!btn) return;
    const id = Number(btn.dataset.id);
    items = items.filter((item) => item.id !== id);
    storage.saveItems(items);
    ui.renderAuditList(audit.addAuditEntry(`Registro eliminado (ID ${id})`));
    refreshView();
  }

  function handleInputReset(event) {
    const targetId = event.target.id;
    if (targetId === "itemName" || targetId === "itemQty") {
      ui.setFieldInvalid(targetId, false);
      ui.showFeedback("", "");
    }
  }

  function bootstrap() {
    theme.initTheme();
    refreshView();
    ui.renderAuditList(audit.readAuditLogs());

    const form = document.getElementById("itemForm");
    if (form) {
      form.addEventListener("submit", handleFormSubmit);
      form.addEventListener("input", handleInputReset);
    }

    const tbody = document.getElementById("itemsBody");
    if (tbody) tbody.addEventListener("click", handleTableClick);

    ["searchInput", "filterCategory", "filterStatus"].forEach((id) => {
      document.getElementById(id)?.addEventListener("input", refreshView);
    });

    const exportBtn = document.getElementById("exportCsvBtn");
    if (exportBtn) {
      exportBtn.addEventListener("click", () => {
        exportCsv.downloadCsv(validator.filterItems(items, getFilterCriteria()), "techstock_registros.csv");
      });
    }
  }

  bootstrap();
})(window);

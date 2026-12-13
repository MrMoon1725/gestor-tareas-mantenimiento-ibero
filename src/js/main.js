(function (root) {
  "use strict";

  const { storage, validator, audit, exportCsv, theme, ui } = root.TechStock;

  let items = storage.loadItems();

  function getFilterCriteria() {
    return {
      query: document.getElementById("searchInput")?.value || "",
      category: document.getElementById("filterCategory")?.value || "Todas",
      status: document.getElementById("filterStatus")?.value || "Todos",
    };
  }

  function refreshView() {
    const visible = validator.filterItems(items, getFilterCriteria());
    ui.renderItemsTable(visible, items.length);
  }

  function handleFormSubmit(event) {
    event.preventDefault();
    ui.clearAllInvalidFields();

    const input = {
      name: document.getElementById("itemName")?.value || "",
      category: document.getElementById("itemCategory")?.value || "Hardware",
      qty: document.getElementById("itemQty")?.value || "",
      status: document.getElementById("itemStatus")?.value || "Disponible",
    };

    const result = validator.validateItemInput(input, items);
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
    if (event.target.id === "itemName" || event.target.id === "itemQty") {
      ui.setFieldInvalid(event.target.id, false);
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
    if (tbody) {
      tbody.addEventListener("click", handleTableClick);
    }

    ["searchInput", "filterCategory", "filterStatus"].forEach((id) => {
      document.getElementById(id)?.addEventListener("input", refreshView);
    });

    const exportBtn = document.getElementById("exportCsvBtn");
    if (exportBtn) {
      exportBtn.addEventListener("click", () => {
        const visible = validator.filterItems(items, getFilterCriteria());
        exportCsv.downloadCsv(visible, "techstock_registros.csv");
      });
    }
  }

  bootstrap();
})(window);

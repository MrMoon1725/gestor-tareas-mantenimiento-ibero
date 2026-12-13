(function (root) {
  "use strict";

  function createCell(text) {
    const td = document.createElement("td");
    td.textContent = String(text ?? "");
    return td;
  }

  function createItemRow(item) {
    const tr = document.createElement("tr");
    tr.appendChild(createCell(item.name));
    tr.appendChild(createCell(item.category));
    tr.appendChild(createCell(item.qty));
    tr.appendChild(createCell(item.status));

    const actionTd = document.createElement("td");
    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "btn-danger";
    delBtn.dataset.action = "delete";
    delBtn.dataset.id = String(item.id);
    delBtn.textContent = "Eliminar";
    actionTd.appendChild(delBtn);

    tr.appendChild(actionTd);
    return tr;
  }

  function createEmptyRow() {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 5;
    td.className = "empty-state";
    td.textContent = "No hay registros que coincidan con el filtro actual.";
    tr.appendChild(td);
    return tr;
  }

  function renderItemsTable(visibleItems, totalCount) {
    const tbody = document.getElementById("itemsBody");
    const counter = document.getElementById("totalCount");
    if (counter) {
      counter.textContent = `${visibleItems.length} / ${totalCount}`;
    }
    if (!tbody) return;

    if (!visibleItems.length) {
      tbody.replaceChildren(createEmptyRow());
      return;
    }
    const rows = visibleItems.map(createItemRow);
    tbody.replaceChildren(...rows);
  }

  function renderAuditList(logs) {
    const list = document.getElementById("auditList");
    if (!list) return;

    if (!logs.length) {
      const empty = document.createElement("li");
      empty.textContent = "Sin eventos registrados todavía.";
      list.replaceChildren(empty);
      return;
    }

    const items = logs.map((entry) => {
      const li = document.createElement("li");
      li.textContent = entry;
      return li;
    });
    list.replaceChildren(...items);
  }

  function showFeedback(message, type) {
    const box = document.getElementById("formFeedback");
    if (!box) return;
    box.textContent = message || "";
    box.className = type ? `feedback ${type}` : "feedback";
  }

  function setFieldInvalid(fieldId, isInvalid) {
    const el = fieldId ? document.getElementById(fieldId) : null;
    if (!el) return;
    if (isInvalid) {
      el.setAttribute("aria-invalid", "true");
    } else {
      el.removeAttribute("aria-invalid");
    }
  }

  function clearAllInvalidFields() {
    setFieldInvalid("itemName", false);
    setFieldInvalid("itemQty", false);
  }

  const api = {
    renderItemsTable,
    renderAuditList,
    showFeedback,
    setFieldInvalid,
    clearAllInvalidFields,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.TechStock = root.TechStock || {};
    root.TechStock.ui = api;
  }
})(typeof window !== "undefined" ? window : globalThis);

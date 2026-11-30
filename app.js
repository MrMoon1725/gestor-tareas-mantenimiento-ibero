const STORAGE_KEY = "techstock_items_v1";

const DEFAULT_ITEMS = [
  { id: 1, name: "Portátil Dell Latitude", category: "Hardware", qty: 5, status: "Disponible" },
  { id: 2, name: "Licencia GitHub Enterprise", category: "Software", qty: 12, status: "Disponible" },
  { id: 3, name: "Revisión de switch piso 2", category: "Redes", qty: 1, status: "En proceso" }
];

let items = loadItems();

const AUDIT_KEY = "techstock_audit_v1";

function addAudit(action) {
  const logs = JSON.parse(localStorage.getItem(AUDIT_KEY) || "[]");
  logs.unshift(`[${new Date().toLocaleTimeString()}] ${action}`);
  localStorage.setItem(AUDIT_KEY, JSON.stringify(logs.slice(0, 8)));
  renderAudit();
}

function renderAudit() {
  const list = document.getElementById("auditList");
  if (!list) return;
  const logs = JSON.parse(localStorage.getItem(AUDIT_KEY) || "[]");
  list.innerHTML = logs.length ? logs.map((l) => `<li>${l}</li>`).join("") : "<li>Sin eventos registrados todavía.</li>";
}

function loadItems() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_ITEMS));
      return [...DEFAULT_ITEMS];
    }
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [...DEFAULT_ITEMS];
  } catch (err) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_ITEMS));
    return [...DEFAULT_ITEMS];
  }
}

function saveItems() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function getFilteredItems() {
  const query = (document.getElementById("searchInput")?.value || "").trim().toLowerCase();
  const cat = document.getElementById("filterCategory")?.value || "Todas";
  const st = document.getElementById("filterStatus")?.value || "Todos";

  return items.filter((item) => {
    const matchText = item.name.toLowerCase().includes(query);
    const matchCat = cat === "Todas" || item.category === cat;
    const matchStatus = st === "Todos" || item.status === st;
    return matchText && matchCat && matchStatus;
  });
}

function renderItems() {
  const tbody = document.getElementById("itemsBody");
  const totalCount = document.getElementById("totalCount");
  const visible = getFilteredItems();
  totalCount.textContent = `${visible.length} / ${items.length}`;

  tbody.innerHTML = visible
    .map(
      (item) => `
      <tr>
        <td>${item.name}</td>
        <td>${item.category}</td>
        <td>${item.qty}</td>
        <td>${item.status}</td>
        <td>
          <button class="btn-danger" onclick="deleteItem(${item.id})">Eliminar</button>
        </td>
      </tr>`
    )
    .join("");
}

function deleteItem(id) {
  items = items.filter((item) => item.id !== id);
  saveItems();
  addAudit(`Registro eliminado (ID ${id})`);
  renderItems();
}

function showFeedback(message, type) {
  const box = document.getElementById("formFeedback");
  box.textContent = message;
  box.className = `feedback ${type}`;
}

document.getElementById("itemForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const name = document.getElementById("itemName").value.trim();
  const category = document.getElementById("itemCategory").value;
  const qty = Number(document.getElementById("itemQty").value);
  const status = document.getElementById("itemStatus").value;

  if (name.length < 3) {
    showFeedback("El nombre debe tener al menos 3 caracteres.", "error");
    return;
  }
  if (!Number.isInteger(qty) || qty < 0) {
    showFeedback("La cantidad debe ser un número entero mayor o igual a 0.", "error");
    return;
  }
  const duplicated = items.some((it) => it.name.toLowerCase() === name.toLowerCase());
  if (duplicated) {
    showFeedback("Ya existe un registro con ese nombre en el inventario.", "error");
    return;
  }

  items.push({ id: Date.now(), name, category, qty, status });
  saveItems();
  renderItems();
  event.target.reset();
  addAudit(`Registro agregado: ${name}`);
  showFeedback("Registro guardado correctamente.", "ok");
});

["searchInput", "filterCategory", "filterStatus"].forEach((id) => {
  document.getElementById(id)?.addEventListener("input", renderItems);
});

renderItems();

const THEME_KEY = "techstock_theme";
function applyTheme(theme) {
  document.body.classList.toggle("dark", theme === "dark");
  const btn = document.getElementById("themeToggle");
  if (btn) btn.textContent = theme === "dark" ? "Modo claro" : "Modo oscuro";
}
applyTheme(localStorage.getItem(THEME_KEY) || "light");
document.getElementById("themeToggle")?.addEventListener("click", () => {
  const next = document.body.classList.contains("dark") ? "light" : "dark";
  localStorage.setItem(THEME_KEY, next);
  applyTheme(next);
});

function exportVisibleToCsv() {
  const rows = getFilteredItems();
  const header = "ID,Nombre,Categoria,Cantidad,Estado";
  const lines = rows.map((r) => `${r.id},"${r.name.replace(/"/g, '""')}",${r.category},${r.qty},${r.status}`);
  const blob = new Blob([[header, ...lines].join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "techstock_registros.csv";
  link.click();
  URL.revokeObjectURL(url);
}
document.getElementById("exportCsvBtn")?.addEventListener("click", exportVisibleToCsv);

renderAudit();

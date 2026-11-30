const STORAGE_KEY = "techstock_items_v1";

const DEFAULT_ITEMS = [
  { id: 1, name: "Portátil Dell Latitude", category: "Hardware", qty: 5, status: "Disponible" },
  { id: 2, name: "Licencia GitHub Enterprise", category: "Software", qty: 12, status: "Disponible" },
  { id: 3, name: "Revisión de switch piso 2", category: "Redes", qty: 1, status: "En proceso" }
];

let items = loadItems();

function loadItems() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_ITEMS));
    return [...DEFAULT_ITEMS];
  }
  return JSON.parse(saved);
}

function saveItems() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function renderItems() {
  const tbody = document.getElementById("itemsBody");
  const totalCount = document.getElementById("totalCount");
  totalCount.textContent = items.length;

  tbody.innerHTML = items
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
  renderItems();
}

document.getElementById("itemForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const name = document.getElementById("itemName").value.trim();
  const category = document.getElementById("itemCategory").value;
  const qty = Number(document.getElementById("itemQty").value);
  const status = document.getElementById("itemStatus").value;

  items.push({
    id: Date.now(),
    name,
    category,
    qty,
    status
  });

  saveItems();
  renderItems();
  event.target.reset();
});

renderItems();

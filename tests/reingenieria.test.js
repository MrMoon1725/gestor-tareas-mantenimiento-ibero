const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const repoRoot = path.resolve(__dirname, "..");
const storage = require("../src/js/storage.js");
const validator = require("../src/js/validator.js");
const audit = require("../src/js/audit.js");
const exportCsv = require("../src/js/export.js");

function createMemoryStorage(initial = {}) {
  const data = { ...initial };
  return {
    getItem: (key) => (Object.hasOwn(data, key) ? data[key] : null),
    setItem: (key, val) => {
      data[key] = String(val);
    },
    removeItem: (key) => {
      delete data[key];
    },
  };
}

let passed = 0;
function runTest(name, fn) {
  fn();
  passed++;
  console.log(`PASS: ${name}`);
}

runTest("1. Rechaza nombres vacios o menores a 3 caracteres", () => {
  const res = validator.validateItemInput({ name: "  PC ", qty: 2 }, []);
  assert.equal(res.ok, false);
  assert.equal(res.field, "itemName");
});

runTest("2. Rechaza cantidades negativas o decimales", () => {
  const neg = validator.validateItemInput({ name: "Teclado USB", qty: -3 }, []);
  assert.equal(neg.ok, false);
  assert.equal(neg.field, "itemQty");

  const dec = validator.validateItemInput({ name: "Teclado USB", qty: 1.5 }, []);
  assert.equal(dec.ok, false);
});

runTest("3. Detecta nombres duplicados sin importar mayusculas", () => {
  const existing = [{ id: 1, name: "Portátil Dell Latitude" }];
  const res = validator.validateItemInput({ name: "portátil dell latitude", qty: 1 }, existing);
  assert.equal(res.ok, false);
  assert.equal(res.field, "itemName");
});

runTest("4. Acepta registro valido y retorna objeto normalizado", () => {
  const res = validator.validateItemInput(
    { name: "  Switch Cisco 24P  ", category: "Redes", qty: "4", status: "Disponible" },
    []
  );
  assert.equal(res.ok, true);
  assert.equal(res.item.name, "Switch Cisco 24P");
  assert.equal(res.item.qty, 4);
});

runTest("5. Filtra correctamente por texto, categoria y estado combinados", () => {
  const items = storage.cloneDefaults();
  const filtered = validator.filterItems(items, {
    query: "switch",
    category: "Redes",
    status: "En proceso",
  });
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].id, 3);
});

runTest("6. Migra datos de v1 a v2 automaticamente sin perder registros", () => {
  const v1Items = [{ id: 99, name: "Monitor LG", category: "Hardware", qty: 2, status: "Disponible" }];
  const mem = createMemoryStorage({ [storage.LEGACY_KEY]: JSON.stringify(v1Items) });
  const loaded = storage.loadItems(mem);
  assert.equal(loaded.length, 1);
  assert.equal(loaded[0].name, "Monitor LG");
  assert.ok(mem.getItem(storage.STORAGE_KEY));
});

runTest("7. Recupera datos por defecto si el JSON almacenado esta corrupto", () => {
  const mem = createMemoryStorage({ [storage.STORAGE_KEY]: "{json-roto" });
  const loaded = storage.loadItems(mem);
  assert.equal(loaded.length, storage.DEFAULT_ITEMS.length);
});

runTest("8. Escapa comillas y neutraliza inyeccion de formulas en CSV", () => {
  assert.equal(exportCsv.escapeCsvCell('Router "Pro"'), '"Router ""Pro"""');
  assert.equal(exportCsv.escapeCsvCell("=CMD()"), "'=CMD()");
  const csv = exportCsv.buildCsvContent([
    { id: 1, name: 'Cable "UTP"', category: "Redes", qty: 3, status: "Disponible" },
  ]);
  assert.ok(csv.startsWith("ID,Nombre,Categoria,Cantidad,Estado\n"));
});

runTest("9. Mantiene un maximo de 8 eventos en el historial de auditoria", () => {
  const mem = createMemoryStorage();
  for (let i = 1; i <= 12; i++) {
    audit.addAuditEntry(`Evento ${i}`, mem);
  }
  const logs = audit.readAuditLogs(mem);
  assert.equal(logs.length, 8);
  assert.ok(logs[0].includes("Evento 12"));
});

runTest("10. Verifica ausencia total de innerHTML en src/js", () => {
  const jsDir = path.join(repoRoot, "src", "js");
  const files = fs.readdirSync(jsDir).filter((f) => f.endsWith(".js"));
  for (const file of files) {
    const content = fs.readFileSync(path.join(jsDir, file), "utf8");
    assert.equal(/\.innerHTML\b/.test(content), false, `Uso prohibido de innerHTML en ${file}`);
  }
});

runTest("11. Verifica ausencia de manejadores onclick inline en HTML y JS", () => {
  const html = fs.readFileSync(path.join(repoRoot, "index.html"), "utf8");
  assert.equal(/\bonclick\s*=/i.test(html), false, "Se encontro onclick inline en index.html");

  const jsDir = path.join(repoRoot, "src", "js");
  const files = fs.readdirSync(jsDir).filter((f) => f.endsWith(".js"));
  for (const file of files) {
    const content = fs.readFileSync(path.join(jsDir, file), "utf8");
    assert.equal(/\bonclick\s*=/i.test(content), false, `Se encontro onclick inline en ${file}`);
  }
});

console.log(`\nTotal de pruebas aprobadas: ${passed}/${passed}`);

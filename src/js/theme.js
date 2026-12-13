(function (root) {
  "use strict";

  const THEME_KEY = "techstock_theme_v2";

  function getSystemScheme() {
    if (typeof window === "undefined" || !window.matchMedia) return "light";
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function readStoredScheme() {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      return saved === "dark" || saved === "light" ? saved : null;
    } catch (_err) {
      return null;
    }
  }

  function getResolvedScheme() {
    return readStoredScheme() || getSystemScheme();
  }

  function updateToggleButton(isDark) {
    const btn = document.getElementById("themeToggle");
    if (!btn) return;
    btn.textContent = isDark ? "Modo claro" : "Modo oscuro";
    btn.setAttribute("aria-pressed", String(isDark));
  }

  function applyScheme(scheme) {
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
      meta.content = scheme || "light dark";
    }
    const resolved = scheme || getSystemScheme();
    const isDark = resolved === "dark";
    document.body.classList.toggle("dark", isDark);
    updateToggleButton(isDark);
  }

  function toggleScheme() {
    const next = getResolvedScheme() === "dark" ? "light" : "dark";
    const matchesSystem = next === getSystemScheme();
    try {
      if (matchesSystem) {
        localStorage.removeItem(THEME_KEY);
      } else {
        localStorage.setItem(THEME_KEY, next);
      }
    } catch (_err) {
      // Ignora bloqueo de almacenamiento
    }
    applyScheme(matchesSystem ? null : next);
  }

  function initTheme() {
    applyScheme(readStoredScheme());
    const btn = document.getElementById("themeToggle");
    if (btn) btn.addEventListener("click", toggleScheme);

    window.addEventListener("storage", (event) => {
      if (event.key === THEME_KEY) {
        applyScheme(readStoredScheme());
      }
    });
  }

  const api = {
    THEME_KEY,
    getSystemScheme,
    readStoredScheme,
    getResolvedScheme,
    applyScheme,
    toggleScheme,
    initTheme,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.TechStock = root.TechStock || {};
    root.TechStock.theme = api;
  }
})(typeof window !== "undefined" ? window : globalThis);

(function (root) {
  "use strict";

  const THEME_KEY = "techstock_theme_v2";

  function getSystemScheme() {
    if (typeof window !== "undefined" && window.matchMedia) {
      return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    return "light";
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

  function applyScheme(scheme) {
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
      meta.content = scheme || "light dark";
    }
    const resolved = scheme === "dark" || scheme === "light" ? scheme : getSystemScheme();
    document.body.classList.toggle("dark", resolved === "dark");

    const btn = document.getElementById("themeToggle");
    if (btn) {
      btn.textContent = resolved === "dark" ? "Modo claro" : "Modo oscuro";
      btn.setAttribute("aria-pressed", String(resolved === "dark"));
    }
  }

  function toggleScheme() {
    const current = getResolvedScheme();
    const next = current === "dark" ? "light" : "dark";
    const system = getSystemScheme();

    try {
      if (next === system) {
        localStorage.removeItem(THEME_KEY);
        applyScheme(null);
      } else {
        localStorage.setItem(THEME_KEY, next);
        applyScheme(next);
      }
    } catch (_err) {
      applyScheme(next);
    }
  }

  function initTheme() {
    applyScheme(readStoredScheme());
    const btn = document.getElementById("themeToggle");
    if (btn) {
      btn.addEventListener("click", toggleScheme);
    }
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

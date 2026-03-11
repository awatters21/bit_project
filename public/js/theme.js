(function () {
  const STORAGE_KEY = "exploreni-theme";

  function preferredTheme() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function applyTheme(theme) {
    const isDark = theme === "dark";
    if (document.body) {
      document.body.classList.toggle("dark-mode", isDark);
    }
  }

  function setTheme(theme) {
    const normalized = theme === "dark" ? "dark" : "light";
    localStorage.setItem(STORAGE_KEY, normalized);
    applyTheme(normalized);
    window.dispatchEvent(new CustomEvent("theme-changed", { detail: { theme: normalized } }));
  }

  function getTheme() {
    return preferredTheme();
  }

  window.setTheme = setTheme;
  window.getTheme = getTheme;

  if (document.body) {
    applyTheme(preferredTheme());
  } else {
    document.addEventListener("DOMContentLoaded", () => applyTheme(preferredTheme()));
  }
})();

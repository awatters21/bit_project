(function () {
  // localStorage key used for persisted theme preference
  const STORAGE_KEY = "exploreni-theme";

  // get saved theme or fall back to system preference
  function preferredTheme() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  // apply dark-mode class to body
  function applyTheme(theme) {
    const isDark = theme === "dark";
    if (document.body) {
      document.body.classList.toggle("dark-mode", isDark);
    }
  }

  // normalize, persist, apply, and broadcast theme updates
  function setTheme(theme) {
    const normalized = theme === "dark" ? "dark" : "light";
    localStorage.setItem(STORAGE_KEY, normalized);
    applyTheme(normalized);
    window.dispatchEvent(new CustomEvent("theme-changed", { detail: { theme: normalized } }));
  }

  // public getter for current preferred theme
  function getTheme() {
    return preferredTheme();
  }

  // expose theme helpers globally for other scripts
  window.setTheme = setTheme;
  window.getTheme = getTheme;

  // apply theme immediately or once DOM is ready
  if (document.body) {
    applyTheme(preferredTheme());
  } else {
    document.addEventListener("DOMContentLoaded", () => applyTheme(preferredTheme()));
  }
})();

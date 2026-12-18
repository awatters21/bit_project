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

  function setupMobileNavigation() {
    const nav = document.querySelector(".navbar.tm-top-bar");
    const navList = nav ? nav.querySelector(".navbar-nav") : null;
    if (!nav || !navList || nav.querySelector(".mobile-menu-toggle")) return;

    const menuButton = document.createElement("button");
    menuButton.className = "mobile-menu-toggle";
    menuButton.type = "button";
    menuButton.setAttribute("aria-label", "Open navigation menu");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-controls", "primary-navigation");
    navList.id = navList.id || "primary-navigation";
    menuButton.innerHTML = "<span></span><span></span><span></span>";

    const backdrop = document.createElement("button");
    backdrop.className = "mobile-nav-backdrop";
    backdrop.type = "button";
    backdrop.setAttribute("aria-label", "Close navigation menu");

    nav.insertBefore(menuButton, navList);
    document.body.appendChild(backdrop);

    const closeMenu = () => {
      document.body.classList.remove("mobile-nav-open");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Open navigation menu");
    };

    menuButton.addEventListener("click", () => {
      const isOpen = document.body.classList.toggle("mobile-nav-open");
      menuButton.setAttribute("aria-expanded", String(isOpen));
      menuButton.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
      if (isOpen) navList.querySelector("a")?.focus();
    });

    backdrop.addEventListener("click", closeMenu);
    navList.addEventListener("click", (event) => {
      if (event.target.closest("a")) closeMenu();
    });

    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && document.body.classList.contains("mobile-nav-open")) {
        closeMenu();
        menuButton.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.matchMedia("(min-width: 701px)").matches) closeMenu();
    });
  }

  function setupInstallableApp() {
    if (!document.querySelector('link[rel="manifest"]')) {
      const manifestLink = document.createElement("link");
      manifestLink.rel = "manifest";
      manifestLink.href = "/manifest.json";
      document.head.appendChild(manifestLink);
    }

    if ("serviceWorker" in navigator && window.location.protocol !== "file:") {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("/service-worker.js").catch(() => {});
      });
    }
  }

  // apply theme immediately or once DOM is ready
  if (document.body) {
    applyTheme(preferredTheme());
    setupMobileNavigation();
    setupInstallableApp();
  } else {
    document.addEventListener("DOMContentLoaded", () => {
      applyTheme(preferredTheme());
      setupMobileNavigation();
      setupInstallableApp();
    });
  }
})();

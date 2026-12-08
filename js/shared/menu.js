document.querySelectorAll(".site-header").forEach((header) => {
  const nav = header.querySelector(".site-nav");
  if (!nav) {
    return;
  }

  const themeToggle = document.createElement("button");
  themeToggle.className = "theme-toggle";
  themeToggle.type = "button";
  nav.appendChild(themeToggle);

  const setTheme = (isLight) => {
    document.body.classList.toggle("light-theme", isLight);
    themeToggle.setAttribute("aria-pressed", String(isLight));
    themeToggle.setAttribute(
      "aria-label",
      isLight ? "Activer le thème sombre" : "Activer le thème clair"
    );
    themeToggle.textContent = isLight ? "Mode sombre" : "Mode clair";
    localStorage.setItem("nolan-verse-theme", isLight ? "light" : "dark");
    document.dispatchEvent(new CustomEvent("site-theme-change", {
      detail: { isLight }
    }));
  };

  const savedTheme = localStorage.getItem("nolan-verse-theme");
  document.body.classList.toggle("light-theme", savedTheme === "light");
  themeToggle.setAttribute("aria-pressed", String(savedTheme === "light"));
  themeToggle.setAttribute(
    "aria-label",
    savedTheme === "light" ? "Activer le thème sombre" : "Activer le thème clair"
  );
  themeToggle.textContent = savedTheme === "light" ? "Mode sombre" : "Mode clair";
  themeToggle.addEventListener("click", () => {
    setTheme(!document.body.classList.contains("light-theme"));
  });

  const button = document.createElement("button");
  button.className = "menu-toggle";
  button.type = "button";
  button.setAttribute("aria-expanded", "false");
  button.setAttribute("aria-label", "Ouvrir le menu");

  const icon = document.createElement("span");
  icon.className = "menu-toggle-icon";
  icon.setAttribute("aria-hidden", "true");
  button.appendChild(icon);
  header.insertBefore(button, nav);

  const setOpen = (open) => {
    header.classList.toggle("menu-open", open);
    button.setAttribute("aria-expanded", String(open));
    button.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
  };

  button.addEventListener("click", () => {
    setOpen(!header.classList.contains("menu-open"));
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });

  document.addEventListener("click", (event) => {
    if (!header.contains(event.target)) {
      setOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setOpen(false);
      button.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 700) {
      setOpen(false);
    }
  });
});

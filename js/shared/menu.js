// Adapte l'en-tête, la navigation et le thème sur chaque partie du site.
document.querySelectorAll(".site-header").forEach((header) => {
  const nav = header.querySelector(".site-nav");
  if (!nav) {
    return;
  }

  // Normalise les chemins afin que l'accueil soit reconnu comme sa page index.
  const normalizePath = path => path.endsWith("/") ? `${path}index.html` : path;
  const currentPath = normalizePath(window.location.pathname);

  // Marque le lien correspondant à la page actuellement consultée.
  header.querySelectorAll("a[href]").forEach(link => {
    const isCurrentPage = normalizePath(new URL(link.href).pathname) === currentPath;
    link.classList.toggle("active", isCurrentPage);

    if (isCurrentPage) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  // Ajoute le bouton qui permet de basculer entre les thèmes clair et sombre.
  const themeToggle = document.createElement("button");
  themeToggle.className = "theme-toggle";
  themeToggle.type = "button";
  nav.appendChild(themeToggle);

  // Met à jour les classes, les textes accessibles et le bouton du thème.
  const renderTheme = isLight => {
    document.body.classList.toggle("light-theme", isLight);
    themeToggle.setAttribute("aria-pressed", String(isLight));
    themeToggle.setAttribute(
      "aria-label",
      isLight ? "Activer le thème sombre" : "Activer le thème clair"
    );
    themeToggle.textContent = isLight ? "Mode sombre" : "Mode clair";
  };

  // Applique le thème choisi et enregistre la préférence pour les visites suivantes.
  const setTheme = isLight => {
    renderTheme(isLight);
    localStorage.setItem("nolan-verse-theme", isLight ? "light" : "dark");
    document.dispatchEvent(new CustomEvent("site-theme-change", {
      detail: { isLight }
    }));
  };

  // Restaure uniquement les préférences explicites enregistrées par l'utilisateur.
  const savedTheme = localStorage.getItem("nolan-verse-theme");
  renderTheme(savedTheme === "light");
  themeToggle.addEventListener("click", () => {
    setTheme(!document.body.classList.contains("light-theme"));
  });

  // Crée le bouton mobile séparé du conteneur de navigation.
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

  // Synchronise l'ouverture du menu avec ses attributs d'accessibilité.
  const setOpen = (open) => {
    header.classList.toggle("menu-open", open);
    button.setAttribute("aria-expanded", String(open));
    button.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
  };

  button.addEventListener("click", () => {
    setOpen(!header.classList.contains("menu-open"));
  });

  // Ferme le menu après la sélection d'une destination.
  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });

  // Un clic extérieur referme le menu sur les petits écrans.
  document.addEventListener("click", (event) => {
    if (!header.contains(event.target)) {
      setOpen(false);
    }
  });

  // Échap permet aussi de refermer le menu depuis le clavier.
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setOpen(false);
      button.focus();
    }
  });

  // Évite qu'un menu mobile reste ouvert après passage sur ordinateur.
  window.addEventListener("resize", () => {
    if (window.innerWidth > 700) {
      setOpen(false);
    }
  });
});

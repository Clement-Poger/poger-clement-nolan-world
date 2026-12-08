document.querySelectorAll(".site-header").forEach((header) => {
  const nav = header.querySelector(".site-nav");
  if (!nav) {
    return;
  }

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

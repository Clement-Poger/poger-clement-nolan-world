import {
  getMoviePageUrl,
  loadMoviesData,
  getActorPageUrl,
  loadActorsData,
  resolveSiteAsset
} from "./shared/site.js";

async function fillMoviesSelector() {
  const moviesSelector = document.querySelector(".movies");
  if (!moviesSelector) {
    throw new Error("NV by Clement POGER: Unable to find the movie selector section.");
  }

  // Charge les données puis transforme l'objet JSON en liste de cartes.
  const moviesData = await loadMoviesData();
  const movies = Object.values(moviesData);
  const viewport = document.createElement("div");
  viewport.classList.add("movies-viewport");
  viewport.setAttribute("role", "region");
  viewport.setAttribute("aria-label", "Films de Christopher Nolan");
  viewport.setAttribute("tabindex", "0");
  const track = document.createElement("div");
  track.classList.add("movies-track");
  track.setAttribute("role", "group");
  const controls = document.createElement("div");
  controls.classList.add("movies-controls");
  controls.setAttribute("aria-label", "Navigation du carrousel");
  const previousButton = document.createElement("button");
  previousButton.classList.add("movies-arrow");
  previousButton.type = "button";
  previousButton.setAttribute("aria-label", "Films précédents");
  previousButton.innerHTML = `<svg fill="currentColor" viewBox="0 0 24 24" class="movie-btn-icon">
        <path
        clip-rule="evenodd"
        d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zm-4.28 10.28a.75.75 0 000-1.06l3-3a.75.75 0 111.06 1.06l-1.72 1.72h5.69a.75.75 0 010 1.5h-5.69l1.72 1.72a.75.75 0 11-1.06 1.06l-3-3z"
        fill-rule="evenodd">
        </path>
      </svg>`;
  const dots = document.createElement("div");
  dots.classList.add("movies-dots");
  dots.setAttribute("role", "group");
  dots.setAttribute("aria-label", "Choisir un film");
  const nextButton = document.createElement("button");
  nextButton.classList.add("movies-arrow");
  nextButton.type = "button";
  nextButton.setAttribute("aria-label", "Films suivants");
  nextButton.innerHTML = `<svg fill="currentColor" viewBox="0 0 24 24" class="movie-btn-icon">
        <path
        clip-rule="evenodd"
        d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zm4.28 10.28a.75.75 0 000-1.06l-3-3a.75.75 0 10-1.06 1.06l1.72 1.72H8.25a.75.75 0 000 1.5h5.69l-1.72 1.72a.75.75 0 101.06 1.06l3-3z"
        fill-rule="evenodd">
        </path>
      </svg>`;
  // L'état du carrousel suit la position active et les défilements programmés.
  let currentIndex = 0;
  let isProgrammaticScroll = false;
  let programmaticScrollTimeout;

  // Chaque point permet d'accéder directement à un film.
  movies.forEach((movie, index) => {
    const dot = document.createElement("button");
    dot.classList.add("movies-dot");
    dot.type = "button";
    dot.setAttribute("aria-label", `Afficher à partir de ${movie.name}`);
    dot.addEventListener("click", () => scrollToMovie(index));
    dots.appendChild(dot);
  });

  // Synchronise les indicateurs visuels avec la carte actuellement affichée.
  const updateActiveDot = pageIndex => {
    Array.from(dots.children).forEach((dot, index) => {
      if (index === pageIndex) {
        dot.setAttribute("aria-current", "true");
      } else {
        dot.removeAttribute("aria-current");
      }
    });
  };

  // Construit une carte complète avec ses couleurs, son visuel et son lien.
  function createMovieCard(movie) {
    const movieCard = document.createElement("section");
    movieCard.classList.add("movie-box");
    movieCard.style.setProperty("--movie-primary-color", movie.movie_colors.primary_color.join(", "));
    movieCard.style.setProperty("--movie-secondary-color", movie.movie_colors.secondary_color.join(", "));
    movieCard.style.setProperty("--movie-poster", `url("${resolveSiteAsset(movie.poster)}")`);

    const movieTitle = document.createElement("section");
    movieTitle.classList.add("movie-title");
    const movieLogo = document.createElement("img");
    movieLogo.src = resolveSiteAsset(movie.logo);
    movieLogo.alt = `Logo du Film ${movie.name} par Christopher Nolan`;
    const movieLogoFrame = document.createElement("div");
    movieLogoFrame.classList.add("movie-logo-frame");
    movieLogoFrame.appendChild(movieLogo);
    const movieButton = document.createElement("button");
    movieButton.type = "button";
    movieButton.classList.add("movie-btn");
    movieButton.innerHTML = `<span class="movie-btn-label">En savoir plus</span>
      <span class="movie-btn-label-short">Voir</span>
      <svg fill="currentColor" viewBox="0 0 24 24" class="movie-btn-icon">
        <path
        clip-rule="evenodd"
        d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zm4.28 10.28a.75.75 0 000-1.06l-3-3a.75.75 0 10-1.06 1.06l1.72 1.72H8.25a.75.75 0 000 1.5h5.69l-1.72 1.72a.75.75 0 101.06 1.06l3-3z"
        fill-rule="evenodd">
        </path>
      </svg>
    `;

    movieButton.addEventListener("click", () => {
      window.location.href = getMoviePageUrl(movie.id).href;
    });

    movieTitle.appendChild(movieLogoFrame);
    movieTitle.appendChild(movieButton);
    movieCard.appendChild(movieTitle);
    return movieCard;
  }

  const movieCards = movies.map(createMovieCard);
  const getViewportPadding = () => {
    const styles = window.getComputedStyle(viewport);
    return {
      left: Number.parseFloat(styles.paddingLeft) || 0,
      right: Number.parseFloat(styles.paddingRight) || 0
    };
  };
  // Calcule une largeur adaptée en conservant un film central sur ordinateur.
  const updateCarouselSpacing = () => {
    if (!movieCards.length) {
      return;
    }

    const padding = getViewportPadding();
    const contentWidth = viewport.clientWidth - padding.left - padding.right;
    const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 0;
    const isMobile = window.matchMedia("(max-width: 600px)").matches;
    const cardWidth = isMobile ? contentWidth : (contentWidth - gap) / 2;
    const centeredGutter = (contentWidth - cardWidth) / 2;
    track.style.width = "max-content";
    track.style.paddingLeft = `${centeredGutter}px`;
    movieCards.forEach(card => {
      card.style.flex = `0 0 ${cardWidth}px`;
    });
    const endGutter = Math.max(24, centeredGutter);
    track.style.setProperty("--movies-end-gutter", `${Math.max(0, endGutter - gap)}px`);
  };
  // Détermine la carte la plus proche du centre visible.
  const getCurrentMovieIndex = () => {
    if (!movieCards.length) {
      return 0;
    }

    const viewportRect = viewport.getBoundingClientRect();
    const padding = getViewportPadding();
    const viewportCenter = viewportRect.left + padding.left
      + (viewport.clientWidth - padding.left - padding.right) / 2;
    return movieCards.reduce((closestIndex, card, index) => {
      const currentRect = card.getBoundingClientRect();
      const closestRect = movieCards[closestIndex].getBoundingClientRect();
      const currentDistance = Math.abs(currentRect.left + currentRect.width / 2 - viewportCenter);
      const closestDistance = Math.abs(closestRect.left + closestRect.width / 2 - viewportCenter);
      return currentDistance < closestDistance ? index : closestIndex;
    }, 0);
  };

  // Centre la carte demandée tout en respectant la préférence de mouvement réduit.
  const scrollToMovie = movieIndex => {
    if (!movies.length) {
      return;
    }

    const nextIndex = (movieIndex + movies.length) % movies.length;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    currentIndex = nextIndex;
    updateActiveDot(currentIndex);
    isProgrammaticScroll = true;
    window.clearTimeout(programmaticScrollTimeout);
    const card = movieCards[nextIndex];
    const viewportRect = viewport.getBoundingClientRect();
    const padding = getViewportPadding();
    const contentWidth = viewport.clientWidth - padding.left - padding.right;
    const centeredOffset = (contentWidth - card.getBoundingClientRect().width) / 2;
    const left = card.getBoundingClientRect().left
      - viewportRect.left
      + viewport.scrollLeft
      - padding.left
      - centeredOffset;
    viewport.scrollTo({ left, behavior: reduceMotion ? "auto" : "smooth" });
    programmaticScrollTimeout = window.setTimeout(() => {
      isProgrammaticScroll = false;
    }, reduceMotion ? 0 : 600);
  };

  viewport.appendChild(track);
  track.append(...movieCards);
  controls.append(previousButton, dots, nextButton);
  moviesSelector.append(viewport, controls);
  updateCarouselSpacing();
  updateActiveDot(currentIndex);
  window.addEventListener("resize", updateCarouselSpacing);
  previousButton.addEventListener("click", () => scrollToMovie(currentIndex - 1));
  nextButton.addEventListener("click", () => scrollToMovie(currentIndex + 1));
  // Ramène la navigation au premier ou dernier film aux limites du carrousel.
  viewport.addEventListener("wheel", event => {
    const atStart = viewport.scrollLeft <= 1;
    const atEnd = viewport.scrollLeft + viewport.clientWidth >= viewport.scrollWidth - 1;
    if ((event.deltaX < 0 && atStart) || (event.deltaX > 0 && atEnd)) {
      event.preventDefault();
      scrollToMovie(event.deltaX > 0 ? 0 : movies.length - 1);
    }
  }, { passive: false });
  // Attend la fin du défilement avant de recalculer la carte active.
  let scrollEndTimeout;
  viewport.addEventListener("scroll", () => {
    window.clearTimeout(scrollEndTimeout);
    scrollEndTimeout = window.setTimeout(() => {
      if (!isProgrammaticScroll) {
        currentIndex = getCurrentMovieIndex();
        updateActiveDot(currentIndex);
      }
    }, 100);
  }, { passive: true });
  // Les gestes de bord permettent de boucler entre les extrémités du carrousel.
  let touchStartX = 0;
  let touchStartedAtStart = false;
  let touchStartedAtEnd = false;
  viewport.addEventListener("touchstart", event => {
    touchStartX = event.changedTouches[0].clientX;
    touchStartedAtStart = viewport.scrollLeft <= 1;
    touchStartedAtEnd = viewport.scrollLeft + viewport.clientWidth >= viewport.scrollWidth - 1;
  }, { passive: true });
  viewport.addEventListener("touchend", event => {
    const swipe = touchStartX - event.changedTouches[0].clientX;
    if (swipe > 40 && touchStartedAtEnd) {
      scrollToMovie(0);
    } else if (swipe < -40 && touchStartedAtStart) {
      scrollToMovie(movies.length - 1);
    }
  }, { passive: true });
  // Rend le carrousel navigable avec les touches fléchées.
  viewport.addEventListener("keydown", event => {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      const direction = event.key === "ArrowRight" ? 1 : -1;
      scrollToMovie(currentIndex + direction);
    }
  });
}

fillMoviesSelector().catch(error => {
  console.error(error);
});

async function fillActorsSelector() {
  const castList = document.querySelector("[data-actors-list]");
  const emptyMessage = document.querySelector("[data-cast-empty]");
  const castForm = document.querySelector("[data-cast-form]");
  const searchInput = document.querySelector("[data-cast-search]");
  const previousButton = document.querySelector("[data-actors-previous]");
  const nextButton = document.querySelector("[data-actors-next]");

  if (!castList || !emptyMessage || !castForm || !searchInput || !previousButton || !nextButton) {
    throw new Error("NV by Clement POGER: The movie page cast section is incomplete.");
  }

  const actorsData = await loadActorsData();
  // La liste visible peut être filtrée sans recharger les données complètes.
  const actors = actorsData;
  let actorsPerPage = 20;
  let currentPage = 0;
  let visibleActors = actors;

  // Découpe les artistes en pages puis met à jour les commandes de navigation.
  const renderActors = () => {
    const pageCount = Math.ceil(visibleActors.length / actorsPerPage);
    currentPage = Math.min(currentPage, Math.max(pageCount - 1, 0));
    const firstActor = currentPage * actorsPerPage;
    castList.replaceChildren();

    visibleActors.slice(firstActor, firstActor + actorsPerPage).forEach(actor => {
      const actorName = actor.name || "Acteur";
      const card = document.createElement("a");
      card.classList.add("cast-card");
      card.href = getActorPageUrl(actor["actor-id"]).href;
      card.setAttribute("aria-label", `Allez voir la page de ${actorName}`);
      const portrait = document.createElement("img");
      portrait.classList.add("cast-portrait");
      portrait.src = resolveSiteAsset(
        actor.genre === "woman"
          ? "./img/actors/defaut-femme.svg"
          : "./img/actors/defaut-homme.svg"
      );
      portrait.alt = "";
      portrait.loading = "lazy";
      const info = document.createElement("div");
      info.classList.add("cast-info");

      card.dataset.search = `${actorName}`.toLocaleLowerCase("fr");
      const roleElement = document.createElement("p");
      roleElement.classList.add("cast-role");
      roleElement.textContent = "En savoir plus";
      const nameElement = document.createElement("h3");
      nameElement.classList.add("cast-name");
      nameElement.textContent = actorName;
      info.appendChild(nameElement);
      info.appendChild(roleElement);
      card.appendChild(portrait);
      card.appendChild(info);
      castList.appendChild(card);
    });

    emptyMessage.hidden = visibleActors.length > 0;
    previousButton.disabled = currentPage === 0;
    nextButton.disabled = currentPage >= pageCount - 1;
  };

  // Filtre les noms en tenant compte des caractères accentués français.
  const filterCast = () => {
    const query = searchInput.value.trim().toLocaleLowerCase("fr");
    visibleActors = actors.filter(actor => {
      const actorName = actor.name || "Acteur"; 
      return `${actorName}`.toLocaleLowerCase("fr").includes(query);
    });
    currentPage = 0;
    renderActors();
  };

  // Ajuste le nombre d'artistes affichés selon la grille responsive.
  const updateActorsPerPage = () => {
    const columnCount = getComputedStyle(castList).gridTemplateColumns.split(/\s+/).length;
    const nextActorsPerPage = Math.max(columnCount, 1) * 2;
    if (nextActorsPerPage === actorsPerPage) {
      return;
    }

    const firstVisibleActor = currentPage * actorsPerPage;
    actorsPerPage = nextActorsPerPage;
    currentPage = Math.floor(firstVisibleActor / actorsPerPage);
    renderActors();
  };

  previousButton.addEventListener("click", () => {
    if (currentPage > 0) {
      currentPage -= 1;
      renderActors();
    }
  });
  nextButton.addEventListener("click", () => {
    if ((currentPage + 1) * actorsPerPage < visibleActors.length) {
      currentPage += 1;
      renderActors();
    }
  });
  searchInput.addEventListener("input", filterCast);
  window.addEventListener("resize", updateActorsPerPage);
  castForm.addEventListener("submit", event => {
    event.preventDefault();
    filterCast();
  });
  updateActorsPerPage();
  renderActors();
}

fillActorsSelector().catch(error => {
  console.error(error);
});

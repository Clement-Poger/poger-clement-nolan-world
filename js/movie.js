import {
  createElement,
  getActorPageUrl,
  loadActorsData,
  loadMoviesData,
  resolveSiteAsset,
  showPageStatus
} from "./shared/site.js";

// Remplit la liste des acteurs présents dans ce film.
function fillCast(movie, actorsData) {
  const castList = document.querySelector("[data-cast-list]");
  const emptyMessage = document.querySelector("[data-cast-empty]");
  const castForm = document.querySelector("[data-cast-form]");
  const searchInput = document.querySelector("[data-cast-search]");

  if (!castList || !emptyMessage || !castForm || !searchInput) {
    throw new Error("NV by Clement POGER: The movie page cast section is incomplete.");
  }

  // Limite l'affichage aux douze premières participations pour garder la page compacte.
  const movieActors = Array.isArray(movie.actors) ? movie.actors.slice(0, 12) : [];
  movieActors.forEach(movieActor => {
    const actorRecord = actorsData.find(actor => actor["actor-id"] === movieActor.actor_id);
    if (!actorRecord) {
      throw new Error(`NV by Clement POGER: Actor ${movieActor.actor_id} is missing from actors-data.json.`);
    }

    const actorName = actorRecord.name;
    const role = movieActor.role || "";
    const card = createElement("a", "cast-card");
    card.href = getActorPageUrl(movieActor.actor_id).href;
    card.setAttribute("aria-label", `${actorName} : ${role}`);
    const portrait = createElement("img", "cast-portrait");
    portrait.src = resolveSiteAsset(
      actorRecord.genre === "woman"
        ? "./img/actors/defaut-femme.svg"
        : "./img/actors/defaut-homme.svg"
    );
    portrait.alt = "";
    portrait.loading = "lazy";
    const info = createElement("div", "cast-info");

    card.dataset.search = `${actorName} ${role}`.toLocaleLowerCase("fr");
    info.appendChild(createElement("h3", "cast-name", actorName));
    info.appendChild(createElement("p", "cast-role", role));
    card.appendChild(portrait);
    card.appendChild(info);
    castList.appendChild(card);
  });

  // Filtre localement les cartes selon le nom ou le rôle recherché.
  const filterCast = () => {
    const query = searchInput.value.trim().toLocaleLowerCase("fr");
    let visibleCount = 0;

    castList.querySelectorAll(".cast-card").forEach(card => {
      const matches = card.dataset.search.includes(query);
      card.hidden = !matches;
      if (matches) {
        visibleCount += 1;
      }
    });

    emptyMessage.hidden = visibleCount > 0;
  };

  searchInput.addEventListener("input", filterCast);
  castForm.addEventListener("submit", event => {
    event.preventDefault();
    filterCast();
  });
}

function fillWatchPlatforms(movie) {
  const platformsContainer = document.querySelector("[data-watch-platforms]");
  const emptyMessage = document.querySelector("[data-watch-empty]");

  if (!platformsContainer || !emptyMessage) {
    throw new Error("NV by Clement POGER: The movie page watch section is incomplete.");
  }

  // Ignore les liens incomplets afin d'éviter des boutons inutilisables.
  const platforms = Array.isArray(movie.where_watch)
    ? movie.where_watch.filter(platform => platform["platform-name"] && platform.link)
    : [];

  platforms.forEach(platform => {
    const stream = platform["platform-name"].toLocaleLowerCase().replace(" ", "-").replace("+", "plus");
    const link = createElement("a", `watch-platform ${stream}`, platform["platform-name"]);
    link.href = platform.link;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.appendChild(createElement("span", "", "↗"));
    platformsContainer.appendChild(link);
  });

  emptyMessage.hidden = platforms.length > 0;
}

async function fillMoviePage() {
  const moviePage = document.querySelector("[data-movie-page]");
  if (!moviePage) {
    throw new Error("NV by Clement POGER: Unable to find the movie detail page.");
  }

  // Retrouve le film demandé grâce au paramètre d'URL.
  const movieId = new URLSearchParams(window.location.search).get("id");
  if (!movieId) {
    showPageStatus("Aucun film n’a été sélectionné.");
    return;
  }

  // Charge les films et les artistes simultanément pour préparer le casting.
  const [moviesData, actorsData] = await Promise.all([
    loadMoviesData(),
    loadActorsData()
  ]);
  const movie = moviesData[movieId];

  if (!movie) {
    showPageStatus("Ce film est introuvable.");
    return;
  }

  const poster = document.querySelector("[data-movie-poster]");
  const title = document.querySelector("[data-movie-name]");
  const year = document.querySelector("[data-movie-year]");
  const director = document.querySelector("[data-movie-director]");
  const synopsis = document.querySelector("[data-movie-synopsis]");
  const whyWatch = document.querySelector("[data-movie-why-watch]");
  const trailerLink = document.querySelector("[data-movie-trailer]");
  const movieHero = document.querySelector("[data-movie-hero]");

  if (!poster || !title || !year || !director || !synopsis || !whyWatch || !trailerLink || !movieHero) {
    throw new Error("NV by Clement POGER: The movie page template is incomplete.");
  }

  // Les couleurs du film servent à personnaliser tout le thème de la page.
  const primaryColor = movie.movie_colors.primary_color;
  const secondaryColor = movie.movie_colors.secondary_color;

  poster.src = resolveSiteAsset(movie.poster);
  poster.alt = "";
  title.textContent = movie.name;
  year.textContent = movie.year;
  director.textContent = movie.director;
  document.title = `${movie.name} — Nolan Verse`;

  // Calcule la luminosité relative afin de choisir une couleur de texte lisible.
  // Basé sur l'article Wikipedia "Luminance" (plus d'infos dans le README.md)
  const linearizeColor = value => {
    const channel = value / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  };

  const getInkColor = color => {
    const luminance = color
      .map(linearizeColor)
      .reduce((total, channel, index) => total + channel * [0.2126, 0.7152, 0.0722][index], 0);
    return luminance > 0.183 ? "#191916" : "#fff";
  };
  document.body.style.setProperty("--movie-accent-dark", `rgb(${primaryColor.join(" ")})`);
  document.body.style.setProperty("--movie-accent-dark-ink", getInkColor(primaryColor));
  document.body.style.setProperty("--movie-accent-light", `rgb(${secondaryColor.join(" ")})`);
  document.body.style.setProperty("--movie-accent-light-ink", getInkColor(secondaryColor));

  // Adapte le fond du film lorsque l'utilisateur change de thème global.
  const applyMovieTheme = isLight => {
    if (isLight) {
      document.body.style.removeProperty("background");
      return;
    }

    const movieAccent = `rgb(${primaryColor.join(" ")})`;
    document.body.style.background = `linear-gradient(90deg, rgba(${primaryColor.join(", ")}, 0.08) 1px, transparent 1px), linear-gradient(rgba(${primaryColor.join(", ")}, 0.08) 1px, transparent 1px), linear-gradient(180deg, #191916, #22221f 58%, ${movieAccent})`;
  };
  applyMovieTheme(document.body.classList.contains("light-theme"));
  document.addEventListener("site-theme-change", event => {
    applyMovieTheme(event.detail.isLight);
  });

  const synopsisText = movie.synopsis?.trim() && movie.synopsis !== "Quick Synopsis"
    ? movie.synopsis
    : "Le synopsis de ce film sera bientôt disponible.";
  synopsis.textContent = synopsisText;
  whyWatch.textContent = movie.why_watch?.trim() || "Informations à venir.";

  // Privilégie la bande-annonce française, puis la version américaine.
  const trailerUrl = movie.trailers_link?.fr || movie.trailers_link?.us;
  if (trailerUrl) {
    trailerLink.href = trailerUrl;
  } else {
    trailerLink.hidden = true;
  }

  fillCast(movie, actorsData);
  fillWatchPlatforms(movie);

  // Sélectionne une citation aléatoire parmi celles associées au film.
  const quote = Array.isArray(movie.citations) && movie.citations.length
    ? movie.citations[Math.floor(Math.random() * movie.citations.length)]
    : null;
  const quoteFigure = document.querySelector("[data-movie-quote]");
  if (quote && quoteFigure) {
    const quoteText = document.querySelector("[data-quote-text]");
    const quoteAuthor = document.querySelector("[data-quote-author]");
    if (quoteText && quoteAuthor) {
      quoteText.textContent = `« ${quote.text} »`;
      quoteAuthor.textContent = quote.author;
      quoteFigure.hidden = false;
    }
  }

  moviePage.hidden = false;
}

fillMoviePage().catch(error => {
  console.error(error);
  showPageStatus("Impossible de charger les informations du film.");
});

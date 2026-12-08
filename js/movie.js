import {
  createElement,
  getActorPageUrl,
  loadActorsData,
  loadMoviesData,
  resolveSiteAsset,
  showPageStatus
} from "./shared/site.js";

function fillCast(movie, actorsData) {
  const castList = document.querySelector("[data-cast-list]");
  const emptyMessage = document.querySelector("[data-cast-empty]");
  const castForm = document.querySelector("[data-cast-form]");
  const searchInput = document.querySelector("[data-cast-search]");

  if (!castList || !emptyMessage || !castForm || !searchInput) {
    throw new Error("NV by Clement POGER: The movie page cast section is incomplete.");
  }

  const movieActors = Array.isArray(movie.actors) ? movie.actors.slice(0, 12) : [];
  movieActors.forEach(movieActor => {
    const actorRecord = actorsData.find(actor => actor["actor-id"] === movieActor.actor_id);
    const movieCredit = actorRecord?.movies?.find(credit => credit["movie-id"] === movie.id);
    const actorName = actorRecord?.name || movieActor.name || "Acteur";
    const role = movieCredit?.role || movieActor.role || "";
    const card = createElement("a", "cast-card");
    card.href = getActorPageUrl(movieActor.actor_id).href;
    card.setAttribute("aria-label", `${actorName} : ${role}`);
    const portrait = createElement("img", "cast-portrait");
    const actorGenre = movieActor.genre || actorRecord?.genre;
    portrait.src = resolveSiteAsset(
      actorGenre === "woman"
        ? "./img/actors/defaut-femme.svg"
        : "./img/actors/defaut-homme.svg"
    );
    portrait.alt = "";
    portrait.loading = "lazy";
    const info = createElement("div", "cast-info");

    card.dataset.search = `${actorName} ${role}`.toLocaleLowerCase("fr");
    info.appendChild(createElement("p", "cast-role", role));
    info.appendChild(createElement("h3", "cast-name", actorName));
    card.appendChild(portrait);
    card.appendChild(info);
    castList.appendChild(card);
  });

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

  const platforms = Array.isArray(movie.where_watch)
    ? movie.where_watch.filter(platform => platform["platform-name"] && platform.link)
    : [];

  platforms.forEach(platform => {
    const link = createElement("a", "watch-platform", platform["platform-name"]);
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

  const movieId = new URLSearchParams(window.location.search).get("id");
  if (!movieId) {
    showPageStatus("Aucun film n’a été sélectionné.");
    return;
  }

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

  const primaryColor = movie.movie_colors.primary_color;
  const secondaryColor = movie.movie_colors.secondary_color;

  poster.src = resolveSiteAsset(movie.poster);
  poster.alt = "";
  title.textContent = movie.name;
  year.textContent = movie.year;
  director.textContent = movie.director;
  document.title = `${movie.name} — Nolan Verse`;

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

  const synopsisText = movie.synopsis && movie.synopsis !== "Quick Synopsis"
    ? movie.synopsis
    : movie.description && movie.description !== "Quick Description"
      ? movie.description
      : "Le synopsis de ce film sera bientôt disponible.";
  synopsis.textContent = synopsisText;
  whyWatch.textContent = movie.why_watch?.trim() || "Informations à venir.";

  const trailerUrl = movie.trailers_link?.fr || movie.trailers_link?.us;
  if (trailerUrl) {
    trailerLink.href = trailerUrl;
  } else {
    trailerLink.hidden = true;
  }

  fillCast(movie, actorsData);
  fillWatchPlatforms(movie);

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

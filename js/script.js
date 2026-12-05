const siteRoot = new URL("../", document.currentScript.src);
const moviesDataFile = new URL("data/movies-data.json", siteRoot);
const actorsDataFile = new URL("data/actors-data.json", siteRoot);

// Open Data File : Get the data from a JSON file locally and return it as a JavaScript object
async function OpenDataFile(filePath) {
  const response = await fetch(filePath);

  if (!response.ok) {
    throw new Error(`NV by Clement POGER: Unable to load ${filePath}: ${response.status}`);
  }

  return response.json();
}

const moviesDataPromise = OpenDataFile(moviesDataFile);
const actorsDataPromise = OpenDataFile(actorsDataFile);

function ResolveSiteAsset(filePath) {
  return new URL(filePath.replace(/^\.\//, ""), siteRoot).href;
}

// Load the movies data and display them in the home selector
async function FillMoviesSelector() {
  const moviesSelector = document.querySelector(".movies");
  if (!moviesSelector) {
    throw new Error("NV by Clement POGER: Unable to find the movie selector section.");
  }

  const moviesData = await moviesDataPromise;

  Object.values(moviesData).forEach(movie => {
    const movie_card = document.createElement("section");
    movie_card.classList.add("movie-box");
    movie_card.style.backgroundImage = `linear-gradient(to bottom, rgba(${movie.movie_colors.primary_color[0]},${movie.movie_colors.primary_color[1]},${movie.movie_colors.primary_color[2]}, 0.4), rgba(${movie.movie_colors.secondary_color[0]},${movie.movie_colors.secondary_color[1]},${movie.movie_colors.secondary_color[2]}, 0.7)), url("${ResolveSiteAsset(movie.poster)}")`;

    movie_card.addEventListener("mouseenter", () => {
      movie_card.style.boxShadow = `0 0 20px rgba(${movie.movie_colors.primary_color[0]},${movie.movie_colors.primary_color[1]},${movie.movie_colors.primary_color[2]}, 0.8)`;
    });

    movie_card.addEventListener("mouseleave", () => {
      movie_card.style.boxShadow = "";
    });

    const movie_title = document.createElement("div");
    movie_title.classList.add("movie-title");
    const movie_logo = document.createElement("img");
    movie_logo.src = ResolveSiteAsset(movie.logo);
    movie_logo.alt = `Logo du Film ${movie.name} par Christopher Nolan`;
    const movie_logo_frame = document.createElement("div");
    movie_logo_frame.classList.add("movie-logo-frame");
    movie_logo_frame.appendChild(movie_logo);
    const movie_btn = document.createElement("button");
    movie_btn.type = "button";
    movie_btn.classList.add("movie-btn");
    movie_btn.innerHTML = `<span class="movie-btn-label">En savoir plus</span>
      <span class="movie-btn-label-short">Voir</span>
      <svg fill="currentColor" viewBox="0 0 24 24" class="movie-btn-icon">
        <path
        clip-rule="evenodd"
        d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zm4.28 10.28a.75.75 0 000-1.06l-3-3a.75.75 0 10-1.06 1.06l1.72 1.72H8.25a.75.75 0 000 1.5h5.69l-1.72 1.72a.75.75 0 101.06 1.06l3-3z"
        fill-rule="evenodd">
        </path>
      </svg>
    `;
    
    movie_btn.addEventListener("click", () => {
      OpenMoviePage(movie.id);
    });

    movie_title.appendChild(movie_logo_frame);
    movie_title.appendChild(movie_btn);
    movie_card.appendChild(movie_title);
    moviesSelector.appendChild(movie_card);
  });
}

function OpenMoviePage(movieId) {
  const moviePageUrl = new URL("pages/movie.html", siteRoot);
  moviePageUrl.searchParams.set("id", movieId);
  window.location.href = moviePageUrl.href;
}

function ShowMoviePageStatus(message) {
  const status = document.querySelector("[data-page-status]");
  const messageElement = document.querySelector("[data-page-message]");

  if (!status || !messageElement) {
    return;
  }

  messageElement.textContent = message;
  status.hidden = false;
}

function CreateElement(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) {
    element.className = className;
  }
  if (text) {
    element.textContent = text;
  }
  return element;
}

function FillCast(movie, actorsData) {
  const castList = document.querySelector("[data-cast-list]");
  const emptyMessage = document.querySelector("[data-cast-empty]");
  const castForm = document.querySelector("[data-cast-form]");
  const searchInput = document.querySelector("[data-cast-search]");

  if (!castList || !emptyMessage || !castForm || !searchInput) {
    throw new Error("NV by Clement POGER: The movie page cast section is incomplete.");
  }

  const movieActors = Array.isArray(movie.actors) ? movie.actors.slice(0, 8) : [];
  movieActors.forEach(movieActor => {
    const actorRecord = actorsData.find(actor => actor["actor-id"] === movieActor.actor_id);
    const movieCredit = actorRecord?.movies?.find(credit => credit["movie-id"] === movie.id);
    const actorName = actorRecord?.name || movieActor.name || "Acteur";
    const role = movieCredit?.role || movieActor.role || "";
    const card = CreateElement("article", "cast-card");
    const initials = actorName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(namePart => namePart[0])
      .join("")
      .toUpperCase();

    card.dataset.search = `${actorName} ${role}`.toLocaleLowerCase("fr");
    card.appendChild(CreateElement("span", "cast-avatar", initials));
    card.appendChild(CreateElement("h3", "", actorName));
    card.appendChild(CreateElement("p", "", role));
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

function FillWatchPlatforms(movie) {
  const platformsContainer = document.querySelector("[data-watch-platforms]");
  const emptyMessage = document.querySelector("[data-watch-empty]");

  if (!platformsContainer || !emptyMessage) {
    throw new Error("NV by Clement POGER: The movie page watch section is incomplete.");
  }

  const platforms = Array.isArray(movie.where_watch)
    ? movie.where_watch.filter(platform => platform["platform-name"] && platform.link)
    : [];

  platforms.forEach(platform => {
    const link = CreateElement("a", "watch-platform", platform["platform-name"]);
    link.href = platform.link;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.appendChild(CreateElement("span", "", "↗"));
    platformsContainer.appendChild(link);
  });

  emptyMessage.hidden = platforms.length > 0;
}

async function FillMoviePage() {
  const moviePage = document.querySelector("[data-movie-page]");
  if (!moviePage) {
    throw new Error("NV by Clement POGER: Unable to find the movie detail page.");
  }

  const movieId = new URLSearchParams(window.location.search).get("id");
  if (!movieId) {
    ShowMoviePageStatus("Aucun film n’a été sélectionné.");
    return;
  }

  const [moviesData, actorsData] = await Promise.all([
    moviesDataPromise,
    actorsDataPromise
  ]);
  const movie = moviesData[movieId];

  if (!movie) {
    ShowMoviePageStatus("Ce film est introuvable.");
    return;
  }
  const poster = document.querySelector("[data-movie-poster]");
  const title = document.querySelector("[data-movie-name]");
  const year = document.querySelector("[data-movie-year]");
  const synopsis = document.querySelector("[data-movie-synopsis]");
  const whyWatch = document.querySelector("[data-movie-why-watch]");
  const trailerLink = document.querySelector("[data-movie-trailer]");
  const movieHero = document.querySelector("[data-movie-hero]");

  if (!poster || !title || !year || !synopsis || !whyWatch || !trailerLink || !movieHero) {
    throw new Error("NV by Clement POGER: The movie page template is incomplete.");
  }

  const primaryColor = movie.movie_colors.primary_color;
  const movieAccent = `rgb(${primaryColor.join(" ")})`;
  document.body.style.background = `linear-gradient(90deg, rgba(${primaryColor.join(", ")}, 0.08) 1px, transparent 1px), linear-gradient(rgba(${primaryColor.join(", ")}, 0.08) 1px, transparent 1px), linear-gradient(180deg, #191916, #22221f 58%, ${movieAccent})`;

  poster.src = ResolveSiteAsset(movie.poster);
  poster.alt = "";
  title.textContent = movie.name;
  year.textContent = movie.year;
  document.title = `${movie.name} — Nolan Verse`;
  const linearizeColor = value => {
    const channel = value / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  };
  const luminance = primaryColor
    .map(linearizeColor)
    .reduce((total, channel, index) => total + channel * [0.2126, 0.7152, 0.0722][index], 0);
  document.body.style.setProperty("--movie-accent", movieAccent);
  document.body.style.setProperty("--movie-accent-ink", luminance > 0.183 ? "#191916" : "#fff");
  moviePage.style.setProperty("--movie-accent", movieAccent);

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

  FillCast(movie, actorsData);
  FillWatchPlatforms(movie);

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

async function init() {
  if (document.querySelector(".movies")) {
    await FillMoviesSelector();
  } else if (document.querySelector("[data-movie-page]")) {
    await FillMoviePage();
  }
}

init().catch(error => {
  console.error(error);
  ShowMoviePageStatus("Impossible de charger les informations du film.");
});
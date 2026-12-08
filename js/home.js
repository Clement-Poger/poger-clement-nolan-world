import { 
  getMoviePageUrl, 
  loadMoviesData, 
  getActorPageUrl, 
  loadActorsData, 
  resolveSiteAsset } from "./shared/site.js";

async function fillMoviesSelector() {
  const moviesSelector = document.querySelector(".movies");
  if (!moviesSelector) {
    throw new Error("NV by Clement POGER: Unable to find the movie selector section.");
  }

  const moviesData = await loadMoviesData();

  Object.values(moviesData).forEach(movie => {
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
    moviesSelector.appendChild(movieCard);
  });
}

fillMoviesSelector(0, 20).catch(error => {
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
  const actors = Array.isArray(actorsData) ? actorsData : Object.values(actorsData);
  const actorsPerPage = 20;
  let currentPage = 0;
  let visibleActors = actors;

  const renderActors = () => {
    const pageCount = Math.ceil(visibleActors.length / actorsPerPage);
    currentPage = Math.min(currentPage, Math.max(pageCount - 1, 0));
    const firstActor = currentPage * actorsPerPage;
    castList.replaceChildren();

    visibleActors.slice(firstActor, firstActor + actorsPerPage).forEach(actor => {
      const actorName = actor.name || "Acteur";
      const role = actor.genre === "woman" ? "Actrice" : "Acteur";
      const card = document.createElement("a");
      card.classList.add("cast-card");
      card.href = getActorPageUrl(actor["actor-id"]).href;
      card.setAttribute("aria-label", `${actorName} : ${role}`);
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

      card.dataset.search = `${actorName} ${role}`.toLocaleLowerCase("fr");
      const roleElement = document.createElement("p");
      roleElement.classList.add("cast-role");
      roleElement.textContent = role;
      const nameElement = document.createElement("h3");
      nameElement.classList.add("cast-name");
      nameElement.textContent = actorName;
      info.appendChild(roleElement);
      info.appendChild(nameElement);
      card.appendChild(portrait);
      card.appendChild(info);
      castList.appendChild(card);
    });

    emptyMessage.hidden = visibleActors.length > 0;
    previousButton.disabled = currentPage === 0;
    nextButton.disabled = currentPage >= pageCount - 1;
  };

  const filterCast = () => {
    const query = searchInput.value.trim().toLocaleLowerCase("fr");
    visibleActors = actors.filter(actor => {
      const actorName = actor.name || "Acteur";
      const role = actor.genre === "woman" ? "Actrice" : "Acteur";
      return `${actorName} ${role}`.toLocaleLowerCase("fr").includes(query);
    });
    currentPage = 0;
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
  castForm.addEventListener("submit", event => {
    event.preventDefault();
    filterCast();
  });
  renderActors();
}

fillActorsSelector().catch(error => {
  console.error(error);
});
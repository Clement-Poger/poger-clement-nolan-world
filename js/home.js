import { getMoviePageUrl, loadMoviesData, resolveSiteAsset } from "./shared/site.js";

async function fillMoviesSelector() {
  const moviesSelector = document.querySelector(".movies");
  if (!moviesSelector) {
    throw new Error("NV by Clement POGER: Unable to find the movie selector section.");
  }

  const moviesData = await loadMoviesData();

  Object.values(moviesData).forEach(movie => {
    const movieCard = document.createElement("section");
    movieCard.classList.add("movie-box");
    movieCard.style.backgroundImage = `linear-gradient(to bottom, rgba(${movie.movie_colors.primary_color[0]},${movie.movie_colors.primary_color[1]},${movie.movie_colors.primary_color[2]}, 0.4), rgba(${movie.movie_colors.secondary_color[0]},${movie.movie_colors.secondary_color[1]},${movie.movie_colors.secondary_color[2]}, 0.7)), url("${resolveSiteAsset(movie.poster)}")`;

    movieCard.addEventListener("mouseenter", () => {
      movieCard.style.boxShadow = `0 0 20px rgba(${movie.movie_colors.primary_color[0]},${movie.movie_colors.primary_color[1]},${movie.movie_colors.primary_color[2]}, 0.8)`;
    });

    movieCard.addEventListener("mouseleave", () => {
      movieCard.style.boxShadow = "";
    });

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

fillMoviesSelector().catch(error => {
  console.error(error);
});

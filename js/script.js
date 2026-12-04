const moviesDataFile = "../data/movies-data.json";
const actorsDataFile = "../data/actors-data.json";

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
    movie_card.style.backgroundImage = `linear-gradient(to bottom, rgba(${movie.movie_colors.primary_color[0]},${movie.movie_colors.primary_color[1]},${movie.movie_colors.primary_color[2]}, 0.4), rgba(${movie.movie_colors.secondary_color[0]},${movie.movie_colors.secondary_color[1]},${movie.movie_colors.secondary_color[2]}, 0.7)), url("${movie.poster}")`;

    const movie_title = document.createElement("div");
    movie_title.classList.add("movie-title");
    const movie_logo = document.createElement("img");
    movie_logo.src = movie.logo;
    movie_logo.alt = `${movie.name} logo`;
    const movie_btn = document.createElement("button");
    movie_btn.type = "button";
    movie_btn.classList.add("movie-btn");
    movie_btn.style.backgroundColor = `rgba(${movie.movie_colors.primary_color[0]},${movie.movie_colors.primary_color[1]},${movie.movie_colors.primary_color[2]}, 0.8)`;
    movie_btn.innerHTML = `En savoir plus
      <svg fill="#fff" viewBox="0 0 24 24" class="movie-btn-icon">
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

    movie_title.appendChild(movie_logo);
    movie_title.appendChild(movie_btn);
    movie_card.appendChild(movie_title);
    moviesSelector.appendChild(movie_card);
  });
}

function OpenMoviePage(movieId) {
  console.log(`NV by Clement POGER: Open movie page for movie ID: ${movieId}`);
}

async function init() {
  await FillMoviesSelector();
}

init();
const moviesDataFile = "../data/movies-data.json";
const actorsDataFile = "../data/actors-data.json";

// Open Data File : Get the data from a JSON file locally and return it as a JavaScript object
async function OpenDataFile(filePath) {
  const response = await fetch(filePath);

  if (!response.ok) {
    throw new Error(`Unable to load ${filePath}: ${response.status}`);
  }

  return response.json();
}

const moviesDataPromise = OpenDataFile(moviesDataFile);
const actorsDataPromise = OpenDataFile(actorsDataFile);

// Load the movies data and display them in the home selector
async function FillMoviesSelector() {
  const moviesSelector = document.querySelector(".movies");
  if (!moviesSelector) {
    throw new Error("Unable to find the movies selector.");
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

    movie_title.appendChild(movie_logo);
    movie_card.appendChild(movie_title);
    moviesSelector.appendChild(movie_card);
  });
}

async function init() {
  await FillMoviesSelector();
}

init();
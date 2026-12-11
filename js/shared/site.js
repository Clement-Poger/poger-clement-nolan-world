// Racine du site utilisée pour résoudre les fichiers de données et les liens internes.
const siteRoot = new URL("../../", import.meta.url);
const moviesDataFile = new URL("data/movies-data.json", siteRoot);
const actorsDataFile = new URL("data/actors-data.json", siteRoot);

// Charge et décode un fichier JSON depuis le serveur.
async function openDataFile(filePath) {
  const response = await fetch(filePath);

  if (!response.ok) {
    throw new Error(`NV by Clement POGER: Unable to load ${filePath}: ${response.status}`);
  }

  return response.json();
}

let moviesDataPromise;
let actorsDataPromise;

// Les données sont mises en cache après leur premier chargement.
export function loadMoviesData() {
  moviesDataPromise ??= openDataFile(moviesDataFile);
  return moviesDataPromise;
}

export function loadActorsData() {
  actorsDataPromise ??= openDataFile(actorsDataFile);
  return actorsDataPromise;
}

// Transforme un chemin relatif en URL utilisable depuis n'importe quelle page.
export function resolveSiteAsset(filePath) {
  return new URL(filePath.replace(/^\.\//, ""), siteRoot).href;
}

// Construit une URL vers une fiche film avec son identifiant en paramètre.
export function getMoviePageUrl(movieId) {
  const url = new URL("pages/movie.html", siteRoot);
  url.searchParams.set("id", movieId);
  return url;
}

// Construit une URL vers une fiche artiste avec son identifiant en paramètre.
export function getActorPageUrl(actorId) {
  const url = new URL("pages/actor.html", siteRoot);
  url.searchParams.set("id", actorId);
  return url;
}

// Affiche le message d'état partagé lorsqu'une page ne peut pas charger son contenu.
export function showPageStatus(message) {
  const status = document.querySelector("[data-page-status]");
  const messageElement = document.querySelector("[data-page-message]");

  if (!status || !messageElement) {
    return;
  }

  messageElement.textContent = message;
  status.hidden = false;
}

export function createElement(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) {
    element.className = className;
  }
  if (text) {
    element.textContent = text;
  }
  return element;
}

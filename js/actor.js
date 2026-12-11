import {
  createElement,
  getActorPageUrl,
  getMoviePageUrl,
  loadActorsData,
  loadMoviesData,
  resolveSiteAsset,
  showPageStatus
} from "./shared/site.js";

// Calcule l'âge à partir d'une date de naissance valide.
function getActorAge(birthDate, referenceDate = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate || "")) {
    return null;
  }

  const [year, month, day] = birthDate.split("-").map(Number);
  const parsedDate = new Date(Date.UTC(year, month - 1, day));
  if (parsedDate.getUTCFullYear() !== year || parsedDate.getUTCMonth() !== month - 1
    || parsedDate.getUTCDate() !== day) {
    return null;
  }

  let age = referenceDate.getFullYear() - year;
  if (referenceDate.getMonth() + 1 < month
    || (referenceDate.getMonth() + 1 === month && referenceDate.getDate() < day)) {
    age -= 1;
  }

  return age >= 0 ? age : null;
}

// Affiche tous les films sur une frise triée chronologiquement.
function fillActorTimeline(actor, moviesData, timeline) {
  const movies = Object.values(moviesData).sort((first, second) => Number(first.year) - Number(second.year));
  timeline.style.setProperty("--actor-timeline-count", movies.length);

  // Pour chaque film, distingue les participations de l'artiste des autres titres.
  movies.forEach(movie => {
    const credit = Array.isArray(movie.actors)
      ? movie.actors.find(movieActor => movieActor.actor_id === actor["actor-id"])
      : null;
    const item = createElement("li", "actor-timeline-item");
    const entry = credit
      ? document.createElement("a")
      : createElement("div");
    const movieYear = createElement("span", "actor-timeline-year", movie.year);
    const movieTitle = createElement("h3", "actor-timeline-title", movie.name);
    const role = credit
      ? createElement("p", "actor-timeline-role", credit.role || "Rôle non renseigné")
      : null;

    entry.className = "actor-timeline-entry";
    if (credit) {
      entry.href = getMoviePageUrl(movie.id).href;
      item.classList.add("is-participating");
      item.setAttribute("aria-label", `${movie.year} — ${movie.name} : ${credit.role || "Rôle non renseigné"}`);
    } else {
      item.setAttribute("aria-label", `${movie.year} — ${movie.name} : aucune participation répertoriée`);
    }

    entry.appendChild(movieYear);
    entry.appendChild(movieTitle);
    if (role) {
      entry.appendChild(role);
    }
    item.appendChild(entry);
    timeline.appendChild(item);
  });
}

// Charge l'artiste demandé dans l'URL puis remplit sa fiche.
async function fillActorPage() {
  const actorPage = document.querySelector("[data-actor-page]");
  if (!actorPage) {
    throw new Error("NV by Clement POGER: Unable to find the actor detail page.");
  }

  // L'identifiant est obligatoire et doit représenter un entier.
  const actorIdValue = new URLSearchParams(window.location.search).get("id");
  if (!actorIdValue) {
    showPageStatus("Aucun artiste n’a été sélectionné.");
    return;
  }

  const actorId = Number(actorIdValue);
  if (!Number.isInteger(actorId)) {
    showPageStatus("Cet artiste est introuvable.");
    return;
  }

  // Les données nécessaires à la fiche sont chargées en parallèle.
  const [actorsData, moviesData] = await Promise.all([
    loadActorsData(),
    loadMoviesData()
  ]);
  const actor = actorsData.find(item => item["actor-id"] === actorId);

  if (!actor) {
    showPageStatus("Cet artiste est introuvable.");
    return;
  }

  const portrait = document.querySelector("[data-actor-portrait]");
  const name = document.querySelector("[data-actor-name]");
  const realName = document.querySelector("[data-actor-real-name]");
  const realNameFact = realName?.parentElement;
  const age = document.querySelector("[data-actor-age]");
  const ageFact = document.querySelector("[data-actor-age-fact]");
  const nolanMovieCountElement = document.querySelector("[data-actor-nolan-count]");
  const timeline = document.querySelector("[data-actor-timeline]");

  if (!portrait || !name || !realName || !realNameFact
    || !age || !ageFact || !nolanMovieCountElement || !timeline) {
    throw new Error("NV by Clement POGER: The actor page template is incomplete.");
  }

  // Compte uniquement les films où l'artiste apparaît dans le casting.
  const nolanMovieCount = Object.values(moviesData).filter(movie =>
    Array.isArray(movie.actors)
    && movie.actors.some(movieActor => movieActor.actor_id === actor["actor-id"])
  ).length;
  const nolanMovieLabel = `${nolanMovieCount} film${nolanMovieCount === 1 ? "" : "s"}`;
  const ageReferenceDate = actor.death_date ? new Date(`${actor.death_date}T00:00:00`) : new Date();
  const actorAge = getActorAge(actor.birth_date, ageReferenceDate);

  // Utilise une silhouette selon le genre lorsque aucun portrait n'est fourni.
  portrait.src = resolveSiteAsset(
    actor.genre === "woman"
      ? "./img/actors/defaut-femme.svg"
      : "./img/actors/defaut-homme.svg"
  );
  portrait.alt = "";
  name.textContent = actor.name;
  realName.textContent = actor.real_name || "";
  realNameFact.hidden = !actor.real_name;
  age.textContent = actorAge === null
    ? ""
    : `${actorAge} ans${actor.death_date ? " (†)" : ""}`;
  ageFact.hidden = actorAge === null;
  nolanMovieCountElement.textContent = nolanMovieLabel;
  document.title = `${actor.name} — Nolan Verse`;

  // Conserve la fiche masquée jusqu'à ce que toutes les informations soient prêtes.
  fillActorTimeline(actor, moviesData, timeline);
  actorPage.hidden = false;

  const previousActor = document.querySelector("[data-actor-prev]");
  const nextActor = document.querySelector("[data-actor-next]");

  if (!previousActor || !nextActor) {
    throw new Error("NV by Clement POGER: The actor navigation is incomplete.");
  }
  const currentActorIndex = actorsData.findIndex(item => item["actor-id"] === actorId);
  // La navigation reprend depuis le début ou la fin de la liste si nécessaire.
  const navigateActor = offset => {
    const actorIndex = (currentActorIndex + offset + actorsData.length) % actorsData.length;
    window.location.href = getActorPageUrl(actorsData[actorIndex]["actor-id"]).href;
  };
  previousActor.addEventListener("click", () => navigateActor(-1));
  nextActor.addEventListener("click", () => navigateActor(1));
}

fillActorPage().catch(error => {
  console.error(error);
  showPageStatus("Impossible de charger le profil de cet artiste.");
});

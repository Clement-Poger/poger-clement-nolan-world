import {
  createElement,
  getActorPageUrl,
  getMoviePageUrl,
  loadActorsData,
  loadMoviesData,
  resolveSiteAsset,
  showPageStatus
} from "./shared/site.js";

function fillActorRoles(actor, moviesData, roleList, emptyMessage) {
  const credits = Array.isArray(actor.movies) ? actor.movies : [];

  credits.forEach(credit => {
    const linkedMovie = credit["movie-id"]
      ? moviesData[credit["movie-id"]]
      : Object.values(moviesData).find(movie => movie.name === credit["movie-name"]);
    const movieName = credit["movie-name"] || linkedMovie?.name || "Film non renseigné";
    const card = createElement("article", "actor-role-card");
    const role = createElement("h3", "actor-role-name", credit.role || "Rôle non renseigné");
    const movieTitle = linkedMovie
      ? document.createElement("a")
      : createElement("p");
    movieTitle.className = "actor-role-film";
    movieTitle.textContent = movieName;

    if (linkedMovie) {
      movieTitle.href = getMoviePageUrl(linkedMovie.id).href;
    }

    card.appendChild(role);
    card.appendChild(movieTitle);

    if (linkedMovie?.year || credit.year) {
      card.appendChild(createElement("p", "actor-role-year", linkedMovie?.year || credit.year));
    }

    roleList.appendChild(card);
  });

  emptyMessage.hidden = credits.length > 0;
}

async function fillActorPage() {
  const actorPage = document.querySelector("[data-actor-page]");
  if (!actorPage) {
    throw new Error("NV by Clement POGER: Unable to find the actor detail page.");
  }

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
  const profession = actor.genre === "woman" ? "Actrice" : actor.genre === "man" ? "Acteur" : "Artiste";
  const professionElements = document.querySelectorAll("[data-actor-profession]");
  const summary = document.querySelector("[data-actor-summary]");
  const roleCountElements = document.querySelectorAll("[data-actor-role-count]");
  const nolanMovieCountElement = document.querySelector("[data-actor-nolan-count]");
  const roleList = document.querySelector("[data-actor-roles]");
  const emptyMessage = document.querySelector("[data-actor-empty]");

  if (!portrait || !name || !professionElements.length || !summary || !roleCountElements.length
    || !nolanMovieCountElement || !roleList || !emptyMessage) {
    throw new Error("NV by Clement POGER: The actor page template is incomplete.");
  }

  const credits = Array.isArray(actor.movies) ? actor.movies : [];
  const nolanMovieCount = new Set(
    credits
      .filter(credit => credit["movie-id"] && moviesData[credit["movie-id"]])
      .map(credit => credit["movie-id"])
  ).size;
  const roleLabel = `${credits.length} rôle${credits.length === 1 ? "" : "s"} répertorié${credits.length === 1 ? "" : "s"}`;
  const nolanMovieLabel = `${nolanMovieCount} film${nolanMovieCount === 1 ? "" : "s"}`;
  const nolanSummary = nolanMovieCount === 0
    ? "Aucun film de Christopher Nolan n’y est répertorié."
    : `${nolanMovieCount} film${nolanMovieCount === 1 ? "" : "s"} de Christopher Nolan y ${nolanMovieCount === 1 ? "est" : "sont"} répertorié${nolanMovieCount === 1 ? "" : "s"}.`;

  portrait.src = resolveSiteAsset(
    actor.genre === "woman"
      ? "./img/actors/defaut-femme.svg"
      : "./img/actors/defaut-homme.svg"
  );
  portrait.alt = "";
  name.textContent = actor.name;
  professionElements.forEach(element => {
    element.textContent = profession;
  });
  summary.textContent = `Les données de Nolan Verse recensent ${credits.length} rôle${credits.length === 1 ? "" : "s"} pour ${actor.name}. ${nolanSummary}`;
  roleCountElements.forEach(element => {
    element.textContent = roleLabel;
  });
  nolanMovieCountElement.textContent = nolanMovieLabel;
  document.title = `${actor.name} — Nolan Verse`;

  fillActorRoles(actor, moviesData, roleList, emptyMessage);
  actorPage.hidden = false;
  
  const previousActor = document.querySelector("[data-actor-prev]");
  const nextActor = document.querySelector("[data-actor-next]");

  if (!previousActor || !nextActor) {
    throw new Error("NV by Clement POGER: The actor navigation is incomplete.");
  }


  const actors = await loadActorsData();
  const lastActorId =Array.isArray(actors) ? actors.length : 0;
  console.log("Last Actor ID:", lastActorId); // Debugging line to check the value of lastActorId

  previousActor.addEventListener("click", () => {
    const previousActorId = actorId === 0 ? lastActorId : actorId - 1;
    window.location.href = getActorPageUrl(previousActorId).href;
  });

  nextActor.addEventListener("click", () => {
    const nextActorId = actorId === lastActorId ? 0 : actorId + 1;
    window.location.href = getActorPageUrl(nextActorId).href;
  });

}

fillActorPage().catch(error => {
  console.error(error);
  showPageStatus("Impossible de charger le profil de cet artiste.");
});

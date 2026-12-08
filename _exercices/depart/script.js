// Écrire le JavaScript ici.
const bouton = document.querySelector("#theme");

bouton.addEventListener("click", () => {
    document.body.classList.toggle("dark");
});
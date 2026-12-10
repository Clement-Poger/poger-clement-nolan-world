// Écrire le tableau, l’index, la fonction et les événements ici.
const photo = document.querySelector("#photo");
const images = ["photo1.svg", "photo2.svg", "photo3.svg"];
const description = ["Montagne", "Mer", "Forêt"];
let index = 0;

const prevbtn = document.querySelector("#precedent");
const nextbtn = document.querySelector("#suivant");

prevbtn.addEventListener("click", () => {
    index = (index - 1) < 0 ? (images.length - 1) : index - 1;
    UpdateImage(index);
});
nextbtn.addEventListener("click", () => {
    index = (index + 1) === images.length ? 0 : index + 1;
    UpdateImage(index);
});

function UpdateImage() {
    photo.src = images[index];
    photo.alt = description[index];
}
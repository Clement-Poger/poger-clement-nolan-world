# Nolan Verse

Nolan Verse est un site statique consacré aux films de Christopher Nolan. Il permet d’explorer une sélection de neuf œuvres, d’accéder à leurs informations principales et de retrouver leur casting.

L’objectif est de réunir sur une même interface l’essentiel pour choisir un film : son univers, son synopsis, les raisons de le découvrir, sa bande-annonce, ses acteurs et les plateformes indiquées pour le visionnage. La navigation reste simple et donne envie de passer d’une œuvre à l’autre.

## Fonctionnalités

- Carrousel des films sur la page d’accueil ;
- fiches détaillées avec synopsis, année, réalisateur et affiche ;
- bande-annonce française ou américaine ;
- liste du casting limitée à douze acteurs par film ;
- recherche d’acteurs depuis l’accueil ;
- pages individuelles des acteurs et recherche de leurs rôles ;
- liens vers des plateformes de visionnage ;
- citations aléatoires issues des films ;
- modes clair et sombre ;
- interface responsive ;
- pages de présentation, FAQ et crédits.

## Le concept

Depuis la page d’accueil, on parcourt les films dans un carrousel. Chaque carte présente le titre, l’année, une courte description et une affiche. En sélectionnant un film, on accède à sa page dédiée, pensée comme une fiche de découverte complète.

Sur cette page, on retrouve notamment :

- le titre du film et une mise en scène inspirée de son univers ;
- un synopsis et une section « Pourquoi le regarder ? » ;
- un accès à la bande-annonce ;
- le casting, avec un aperçu au survol et une page dédiée pour chaque acteur ;
- des informations sur le coût et les plateformes où regarder le film, avec des liens directs ;
- une citation aléatoire pour apporter une touche éditoriale.

## Direction visuelle

Le projet cherche à créer une expérience immersive sans compliquer l’accès à l’information. Basé sur les encyclopédies IMDB et Lutterboxed pour la structure, Les cartes et leurs animations au survol s’inspirent elles d’exemples de [UIverse](https://uiverse.io). Sur une fiche film, les couleurs d’accent du film se fondent progressivement dans une palette sombre et neutre.

## Notion de Luminance
Pour choisir entre blanc et noir pour un texte sur une image dans le JavaScript, j'utilise le principe de Luminance.
Article sur la notion : [Link](https://fr.wikipedia.org/wiki/Luminance#Matriçage)

## Stack

- HTML5 ;
- CSS3 ;
- JavaScript moderne avec des modules ES ;
- JSON pour les données des films et des acteurs.

Aucune dépendance ni compilation n’est nécessaire.

## Voir le projet
### [Accéder](https://clement-poger.github.io/poger-clement-nolan-world/)
## Lancer le projet en local

Cloner le dépôt, puis ouvrir `index.html` dans un navigateur.

Pour une utilisation locale avec un serveur HTTP :

```bash
python -m http.server 8000
```

Puis ouvrir `http://localhost:8000`.

## Structure du projet

```text
.
├── index.html
├── css/
├── data/
├── img/
├── js/
│   └── shared/
├── pages/
└── README.md
```

Les informations des films et des acteurs sont stockées dans `data/movies-data.json` et `data/actors-data.json`. Les pages de détail sont générées dynamiquement avec JavaScript.

## Maquette

Cette maquette présente le parcours principal : le carrousel de la page d’accueil mène à une fiche film, puis les éléments de casting et les plateformes renvoient vers leurs pages ou leurs liens respectifs.

![Maquette du site : page d’accueil et fiche film](img/plan.png)

## Films concernés

- Batman Begins
- The Prestige
- The Dark Knight
- Inception
- The Dark Knight Rises
- Interstellar
- Tenet
- Oppenheimer
- The Odyssey

## Auteur

Projet créé par **Clément Poger**.

- GitHub : [Clement-Poger](https://github.com/Clement-Poger)
- LinkedIn : [Clément Poger](https://www.linkedin.com/in/clement-poger/)

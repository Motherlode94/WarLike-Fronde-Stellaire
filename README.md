# WarLike-Fronde-Stellaire

Jeu d'arcade original à une touche, jouable au doigt (Android, iOS) ou au clavier (Espace).

Une comète tourne autour d'une planète. Touche l'écran pour la lancer en ligne droite vers la suivante, avant que la mèche ne s'éteigne.

## Jouer

Ouvre `index.html` dans un navigateur. Aucune installation, aucune dépendance : tout le jeu tient dans ce fichier.
Pour y jouer sur téléphone, active GitHub Pages sur la branche `main` (Settings > Pages).

## Ce que contient le jeu

- **Combo** : partir en moins de trois quarts de tour fait monter le multiplicateur (jusqu'à ×10).
- **Fièvre** : à partir du combo ×5, les étoiles sont attirées vers la comète et l'ambiance s'emballe.
- **Secteurs** : toutes les 15 planètes, une nouvelle nébuleuse, une nouvelle palette et 5 étoiles offertes.
- **Planètes dorées** (points doublés), **astéroïdes** (à éviter, ou à frôler pour +2), **bouclier** (annule une mort).
- **Missions**, **rangs**, **série de jours** et **traînées** à débloquer avec les étoiles.
- **Ligne « Ton sommet »** : la hauteur de ta meilleure partie est tracée dans le décor.
- **Son** : nappe d'ambiance et notes qui montent avec le combo, générées dans le navigateur.

La progression est gardée dans le navigateur (`localStorage`, clé `fronde.v1`). Aucun achat, aucune publicité, aucune donnée envoyée.

## Vérifier

```
node tools/autopilot.js 30
```

Un pilote automatique joue 30 parties sans navigateur et échoue si la logique casse ou si le parcours n'est plus jouable.

# DriveEasy — Frontend Angular 22

Interface web destinée aux agents d'agence DriveEasy, développée avec **Angular 22** (standalone components) et connectée exclusivement à l'**API Gateway** (`http://localhost:8080/api/...`).

## Prérequis

- **Node.js 22+**
- **Angular CLI 22** (`npm install -g @angular/cli@22`)
- Le backend **DriveEasy** démarré (Eureka, Config Server, 3 microservices, API Gateway sur le port `8080`).

## Installation et Lancement

```bash
npm install
npm start
```

L'application est accessible sur : <http://localhost:4200>

## Écrans et Routes implémentés

| Écran | Route | Description |
| --- | --- | --- |
| Tableau de bord | `/dashboard` | KPIs du parc, chiffre d'affaires, graphiques, locations en cours |
| Catalogue des véhicules | `/vehicules` | Grille avec images, filtres, tri et pagination |
| Formulaire véhicule | `/vehicules/new`, `/vehicules/:id/edit` | Formulaire réactif avec validations et statut |
| Liste des clients | `/clients` | Tableau paginé, recherche, badges de fidélité, alerte permis expiré |
| Fiche client | `/clients/:id` | Détails, contrôle d'éligibilité, historique |
| Nouvelle location | `/locations/new` | Assistant en 5 étapes avec simulation tarifaire |
| Liste des locations | `/locations` | Filtres par statut/période, actions Départ / Retour / Annulation |
| Retour de véhicule | `/locations/:id/retour` | Saisie kilométrage, pénalités de retard, récapitulatif imprimable |

# IHM-Svelte-Sociale-Network

Projet universitaire réalisé dans le cadre du Master 2 IHM à l’Université Grenoble Alpes.

**Auteurs :** Fedra Hinojosa Castilla, Tasnim Zahouani, Alain Karapetian

## Présentation

Ce dépôt présente la conception puis le prototypage de **Colibry**, un réseau social destiné aux étudiants et aux entreprises. Il comprend les livrables d’analyse et de conception ainsi qu’une application interactive Svelte.

## Contenu du dépôt

- **Livrable 1/** : cahier des charges, modèles utilisateurs et scénarios de validation.
- **Livrable 2/** : maquettes basse fidélité et scénarios d’interaction.
- **Livrable 3/** : vues SVG et modèles visuels du système.
- **Livrable-4/** : application interactive Colibry et son archive ZIP.
  - `Colibry-app/` : code source.

## Application Colibry

### Technologies

- Svelte 5 et SvelteKit 3
- TypeScript
- Tailwind CSS
- Better Auth
- Drizzle ORM
- SQLite/libSQL
- Vitest

### Fonctionnalités présentes dans le prototype

- Fil d’actualités avec onglets « Abonnements » et « Découverte ».
- Publications de type note ou article.
- Éditeur d’article avec brouillon sauvegardé dans le navigateur, tags, aperçu, historique annuler/refaire et publication locale.
- Profil étudiant avec sections « À propos », « Blog » et « CV ».
- Modification du profil, personnalisation visuelle et sauvegarde locale.
- Page de notifications avec filtres, lecture individuelle et lecture globale.
- Connexion et création de comptes étudiant ou entreprise.
- Routes d’authentification basées sur Better Auth, Drizzle et SQLite.
- Pages de démonstration, détail de publication et commentaires présents dans la structure du projet.

Certaines données UI (posts, profil, notifications et commentaires) utilisent des stores locaux et `localStorage`. Elles constituent donc un prototype fonctionnel côté navigateur et ne représentent pas encore un système applicatif entièrement persistant côté serveur.

Le lien « Job Posting » est présent dans la barre de navigation, mais aucune route `/job-postings` correspondante n’est actuellement visible dans `src/routes`.

La route `comments/+page.svelte` existe mais est actuellement vide.

## Lancer l’application

À partir de la racine du dépôt :

```bash
cd Livrable-4/Colibry-app
npm install
npm run db:push
npm run dev
```

L’application est ensuite disponible à l’adresse indiquée par Vite, généralement `http://localhost:5173`.

## Variables d’environnement

L’application attend notamment :

- `DATABASE_URL`
- `ORIGIN`
- `BETTER_AUTH_SECRET`

Exemple à adapter selon l’environnement local :

```env
DATABASE_URL=file:local.db
ORIGIN=http://localhost:5173
BETTER_AUTH_SECRET=<secret-d-au-moins-32-caracteres>
```

## Commandes utiles

```bash
npm run dev       # serveur de développement
npm run check     # vérifications Svelte/TypeScript
npm run test      # tests unitaires
npm run build     # build de production
npm run lint      # vérifications Prettier et ESLint
npm run db:push   # synchroniser le schéma SQLite
npm run db:studio # ouvrir Drizzle Studio
```

## État actuel

Le Livrable 4 fournit un prototype riche de Colibry, avec plusieurs parcours interactifs et une base d’authentification persistance. Certaines fonctionnalités sont encore démonstratives ou locales au navigateur ; une intégration serveur complète des posts, commentaires, profils, notifications et offres d’emploi reste à finaliser.
# Plateforme d'archivage électronique

Application full-stack de démonstration professionnelle : React/Vite, Express (ESM), Prisma ORM 7, PostgreSQL et stockage privé sur disque.

## Prérequis Windows
- Node.js 20.19+ (ou 22.12+), npm
- PostgreSQL 15+
- Git facultatif (aucun dépôt ni commit n'est requis)

## Installation
1. Décompresser l'archive dans un dossier de travail.
2. Créer une base PostgreSQL vide, par exemple `archivage_documents`.
3. Dans `backend/`, copier `.env.example` vers `.env` et renseigner `DATABASE_URL`, `JWT_SECRET` (au moins 32 caractères aléatoires), `FRONTEND_URL` et les chemins locaux.
4. Dans un terminal :
   ```powershell
   cd backend
   npm install
   npm run prisma:generate
   npm run db:migrate
   npm run db:seed
   npm run dev
   ```
5. Dans un second terminal :
   ```powershell
   cd frontend
   Copy-Item .env.example .env
   npm install
   npm run dev
   ```
6. Ouvrir l'URL Vite affichée (par défaut http://localhost:5173).

Le seed crée une organisation et un administrateur de démonstration à partir des variables `SEED_ADMIN_EMAIL` et `SEED_ADMIN_PASSWORD`. Aucun mot de passe par défaut n'est intégré : renseigner ces variables dans `backend/.env` avant `npm run db:seed`. Le compte doit changer son mot de passe après connexion dans un déploiement réel.

Pour créer le compte superadmin, lancez facultativement `node prisma/superadmin.js` depuis `backend/` après les migrations; le script demande l'adresse e-mail et le mot de passe et ne définit aucun identifiant par défaut.

La connexion utilise PostgreSQL : sans serveur PostgreSQL démarré, base créée, migrations appliquées et comptes initialisés, aucun compte ne peut se connecter. Après le seed, connectez-vous avec les valeurs `SEED_ADMIN_EMAIL` et `SEED_ADMIN_PASSWORD`.

## Prisma 7
Le projet utilise `prisma.config.ts` pour la chaîne de connexion, le générateur `prisma-client` avec sortie dédiée, et `@prisma/adapter-pg` pour le runtime. Il ne mélange pas les anciennes configurations Prisma 6. La migration SQL initiale est dans `prisma/migrations/20261130000000_init/migration.sql`.

## Scripts backend
- `npm run dev` : serveur en développement
- `npm start` : serveur
- `npm run prisma:generate` : client Prisma
- `npm run db:migrate` : migrations locales
- `npm run db:seed` : création sécurisée du compte initial
- `npm test` : tests API de base (serveur et base doivent être configurés)

## Scripts frontend
- `npm run dev` : serveur Vite
- `npm run build` : compilation de production
- `npm run preview` : aperçu de la compilation

## Sécurité et limites à connaître
- Les documents sont enregistrés sous `backend/storage/private`, jamais dans `public`. Les téléchargements et prévisualisations passent par une route authentifiée qui contrôle l'organisation et le rôle.
- Le SHA-256 sert à détecter les doublons dans une organisation. Le QR code encode un identifiant/URL de consultation, pas le fichier lui-même.
- Les droits sont vérifiés côté API. `ADMIN_PLATEFORME` administre les organisations mais les routes documentaires lui sont interdites.
- Une classification assistée locale est fournie par règles lexicales simples basées sur le nom et le type MIME via `/documents/classify` ; ce n'est pas un modèle d'IA et la suggestion doit être validée.
- Les alertes de conservation sont calculées à la demande sur les documents. Pour des notifications automatiques récurrentes, ajouter un worker/cron et un fournisseur de messagerie.
- Les tests inclus couvrent des contrôles API ciblés. Une validation de bout en bout nécessite PostgreSQL actif et une configuration `.env` valide.
- Avant production : HTTPS, sauvegardes chiffrées, antivirus/inspection des fichiers, limitation de débit, rotation des secrets, journalisation centralisée, politique de rétention légale et audit de sécurité indépendant.

## Documentation API
Toutes les routes sont préfixées par `/api` ; sauf `/health` et `/auth/login`, elles nécessitent `Authorization: Bearer <JWT>`.

| Méthode | Route | Accès / usage |
|---|---|---|
| GET | `/health` | Santé du serveur |
| POST | `/auth/login` | Connexion `{email,password}` |
| GET | `/auth/me` | Profil connecté |
| GET | `/dashboard` | Statistiques de l'organisation |
| GET/POST | `/organizations` | ADMIN_PLATEFORME : lister (avec le nombre d'utilisateurs)/créer |
| PATCH | `/organizations/:id` | ADMIN_PLATEFORME : modifier le nom, l'identifiant URL ou l'état actif |
| POST | `/organizations/:id/code` | ADMIN_PLATEFORME : générer un nouveau code d'invitation |
| GET/POST | `/users` | Admin organisation : lister/créer |
| PATCH/DELETE | `/users/:id` | Admin organisation : modifier/désactiver |
| GET/POST | `/categories` | Lire/créer les catégories |
| PATCH/DELETE | `/categories/:id` | Gérer une catégorie |
| GET/POST | `/documents` | Lister/rechercher/déposer (`multipart/form-data`, champ `file`) |
| POST | `/documents/classify` | Suggérer une catégorie à partir du nom et du type MIME (`{fileName,mimeType}`) |
| GET | `/documents/:id/file` | Prévisualiser/télécharger via `?download=1` |
| PATCH | `/documents/:id/archive` | Archiver |
| PATCH | `/documents/:id/restore` | Restaurer |
| DELETE | `/documents/:id` | Suppression logique |
| GET | `/documents/:id/qr` | QR code PNG |
| GET | `/history` | Historique organisation |
| GET | `/notifications` | Alertes de conservation |

Les listes acceptent `q`, `categoryId`, `status`, `page`, `limit`. Les réponses d'erreur suivent `{error, details?}`.

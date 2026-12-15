# Guide d'installation – ArchiDoc

## Prérequis
- Node.js 20.19 ou plus récent
- PostgreSQL 15 ou plus récent
- Git

## 1. Récupérer le projet
```bash
git clone https://github.com/aminsangoumfontemanje-lang/archivia_plateforme_d_archivage_de_document.git
cd archivia_plateforme_d_archivage_de_document
```

## 2. Base de données
Créer une base vide `archivage_documents` dans PostgreSQL :
```sql
CREATE DATABASE archivage_documents;
```

## 3. Backend
```bash
cd backend
cp .env.example .env        # Windows PowerShell : Copy-Item .env.example .env
```
Renseigner dans `.env` :

| Variable | Rôle |
|---|---|
| `DATABASE_URL` | Connexion PostgreSQL (utilisateur, mot de passe, base) |
| `JWT_SECRET` | Clé de signature, au moins 32 caractères aléatoires |
| `JWT_EXPIRES_IN` | Durée de vie du jeton (8h par défaut) |
| `STORAGE_DIR` | Dossier privé des fichiers (`./storage/private`) |
| `MAX_FILE_SIZE_MB` | Taille maximale d'un fichier (50 par défaut) |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | Compte administrateur créé par le seed |

Ne jamais versionner le fichier `.env`.

```bash
npm install
npm run prisma:generate
npm run db:migrate
npm run db:seed
npm test
npm run dev                  # API sur http://localhost:5000
```

## 4. Frontend
```bash
cd ../frontend
cp .env.example .env
npm install
npm run dev                  # http://localhost:5173
```

## 5. Vérification
- `http://localhost:5000/api/health` répond `{"status":"ok"}`.
- Connexion sur `http://localhost:5173` avec le compte du seed.

## Dépannage
| Problème | Solution |
|---|---|
| `prisma generate` échoue | Vérifier l'accès réseau puis relancer la commande |
| Erreur de connexion à la base | Contrôler `DATABASE_URL` et que PostgreSQL est démarré |
| 401 sur toutes les routes | Se reconnecter : le jeton a expiré |
| CORS bloqué | `FRONTEND_URL` doit correspondre à l'adresse du frontend |

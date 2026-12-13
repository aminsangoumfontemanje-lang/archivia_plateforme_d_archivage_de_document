# Guide de tests – ArchiDoc

## Lancer les tests (backend)

```bash
cd backend
npm install
npm run prisma:generate
npm test
```

`npm test` exécute `node --test` sur le dossier `backend/tests`.

| Fichier | Type | Ce qui est vérifié | Base de données |
|---|---|---|---|
| `integrity.test.js` | Unitaire | SHA-256 correct ; fichier intact (`OK`), modifié (`ALTERED`), absent (`MISSING`) ; doublons par empreinte | Non |
| `upload.test.js` | Unitaire | Types autorisés (PDF, Word, Excel, images) et refusés (exécutables, HTML, zip) ; taille max 50 Mo ; noms de fichiers aléatoires, sans traversée de chemin | Non |
| `access.test.js` | Unitaire | Règle `visibleTo` : isolation par organisation, documents supprimés exclus, droits lecteur / archiviste | Non |
| `security.test.js` | Intégration (HTTP) | Routes protégées → 401 sans jeton ou avec jeton invalide ; aucun fichier servi en accès public | Non (requiert `prisma generate`) |
| `health.test.js` | Intégration | `/api/health` et route inconnue (404) | Non |

## Scénarios manuels (Postman)

Importer `docs/postman/ArchiDoc.postman_collection.json`, renseigner les variables `baseUrl`, `token` et `documentId`.

1. **Connexion** : `POST /auth/login`, copier le jeton dans `token`.
2. **Dépôt** : `POST /documents` avec un PDF → 201.
3. **Doublon** : redéposer le même fichier → 409.
4. **Intégrité OK** : `GET /documents/{id}/integrity` → `status: OK`.
5. **Altération** : modifier le fichier dans `backend/storage/private`, relancer l'intégrité → `ALTERED`.
6. **Fichier absent** : supprimer le fichier, relancer → `MISSING`.
7. **Accès non autorisé** : appeler `/documents/{id}/file` sans jeton → 401 ; avec le compte d'une autre organisation → 404.
8. **Type refusé** : déposer un `.exe` → 415 ; fichier trop gros → 413.

## Objectifs de la stratégie de tests

Couverture d'au moins 70 % des services ; un cas de succès et un cas d'erreur par endpoint ; 0 accès non autorisé lors des tests de sécurité.

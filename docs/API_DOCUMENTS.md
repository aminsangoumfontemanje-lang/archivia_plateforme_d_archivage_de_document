# API Documents – ArchiDoc

Toutes les routes sont préfixées par `/api` et exigent `Authorization: Bearer <JWT>` ainsi qu'un compte rattaché à une organisation. Le filtre d'organisation est toujours appliqué côté serveur.

| Méthode | Route | Rôles | Description | Codes |
|---|---|---|---|---|
| GET | `/documents` | tous (selon visibilité) | Liste et recherche (`q`, `status`, `visibility`, `categoryId`, `mine`, `page`, `limit`) | 200, 400, 401 |
| POST | `/documents` | LECTEUR, ARCHIVISTE | Dépôt `multipart/form-data` (champ `file`, + `categoryId`, `description`, `retentionUntil`, `versionOf`) | 201, 400, 401, 404, 409, 413, 415 |
| POST | `/documents/classify` | tous | Suggestion de catégorie (à valider) | 200, 400 |
| GET | `/documents/:id/versions` | tous | Historique des versions | 200, 404 |
| GET | `/documents/:id/file` | tous (selon visibilité) | Aperçu ; `?download=1` pour télécharger | 200, 403, 404 |
| **GET** | **`/documents/:id/integrity`** | **ARCHIVISTE, ADMIN_ORGANISATION** | **Recalcule le SHA-256 du fichier stocké et le compare à l'empreinte du dépôt** | **200, 401, 403, 404** |
| PATCH | `/documents/:id/submit` | LECTEUR, ARCHIVISTE | Soumettre un document privé | 200, 404 |
| PATCH | `/documents/:id/publish` | ARCHIVISTE | Publier un document soumis | 200, 404 |
| PATCH | `/documents/:id/category` | LECTEUR, ARCHIVISTE | Classer | 200, 400, 403 |
| PATCH | `/documents/:id/archive` | ARCHIVISTE | Archiver | 200, 404 |
| PATCH | `/documents/:id/restore` | ARCHIVISTE | Restaurer | 200, 404 |
| DELETE | `/documents/:id` | LECTEUR, ARCHIVISTE | Suppression logique, refusée avant la fin de conservation | 204, 403, 404, 409 |
| GET | `/documents/:id/qr` | tous | QR code PNG vers la fiche | 200, 404 |

## Contrôle d'intégrité (F-25)

`GET /api/documents/:id/integrity`

```json
{
  "documentId": "…",
  "originalName": "rapport.pdf",
  "status": "OK",
  "ok": true,
  "expected": "<sha256 enregistré au dépôt>",
  "actual": "<sha256 recalculé>",
  "checkedAt": "2026-12-09T10:00:00.000Z"
}
```

| `status` | Signification |
|---|---|
| `OK` | Le fichier est identique à celui déposé |
| `ALTERED` | Le contenu a été modifié depuis le dépôt |
| `MISSING` | Le fichier n'existe plus dans le stockage privé |

Chaque vérification est journalisée (opération `VERIFY_INTEGRITY`). Pensez à appliquer la migration `20261209000000_verify_integrity` (`npm run db:migrate`).

## Doublons (F-26)

Au dépôt, le SHA-256 est calculé en flux. Si un document **visible par l'utilisateur** dans la même organisation a la même empreinte, l'API répond `409 Ce document existe déjà (même empreinte SHA-256).` et supprime le fichier téléversé.

## Contrôle des fichiers (F-12)

Liste blanche de types : PDF, Word (.doc, .docx), Excel (.xls, .xlsx), images PNG et JPEG, texte. Taille maximale : **50 Mo** par défaut, modifiable avec `MAX_FILE_SIZE_MB`. Un type refusé renvoie `415`, un fichier trop volumineux `413`.

## Stockage privé (F-27)

Les fichiers sont écrits sous `STORAGE_DIR` (hors de toute diffusion publique) avec un nom aléatoire (`horodatage-UUID.extension`). Ils ne sont accessibles que par `/documents/:id/file`, après authentification, contrôle d'organisation et de visibilité, avec protection contre la traversée de chemin.

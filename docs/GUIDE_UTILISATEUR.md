# Guide utilisateur – ArchiDoc

ArchiDoc permet à chaque organisation de déposer, classer, rechercher, archiver et conserver ses documents dans un espace isolé et protégé. Chaque opération importante est enregistrée dans l'historique.

## Se connecter
1. Ouvrir la plateforme et saisir l'e-mail et le mot de passe.
2. Un compte désactivé ou des identifiants invalides affichent un message d'erreur.
3. Le menu affiché dépend du rôle ; une page non autorisée est refusée.

## Rôles
| Rôle | Peut faire |
|---|---|
| Administrateur de la plateforme | Gérer les organisations (créer, modifier, activer, désactiver). Aucun accès à leurs documents |
| Administrateur d'organisation | Gérer les utilisateurs, les catégories et durées de conservation ; consulter l'historique ; vérifier l'intégrité des fichiers |
| Archiviste | Déposer, classer, publier, archiver, restaurer ; vérifier l'intégrité ; suivre les alertes |
| Lecteur | Déposer et consulter ses documents, rechercher et télécharger les documents publiés |

## Déposer un document
1. Ouvrir **Déposer un document**.
2. Choisir le fichier (PDF, Word, Excel, image ; 50 Mo maximum).
3. Choisir la catégorie et ajouter une description ; la date limite de conservation se calcule d'après la durée de la catégorie.
4. Valider. Si le même fichier existe déjà dans l'organisation, un message de doublon est affiché et le dépôt est refusé.

Le document est créé en version 1. Pour une nouvelle version, redéposer le fichier en indiquant le document d'origine : toutes les versions restent téléchargeables.

## Soumettre et publier
Un document déposé est **privé**. Le déposant le **soumet** ; l'archiviste le **publie** pour le rendre visible aux autres utilisateurs de l'organisation.

## Rechercher et consulter
Dans **Documents**, rechercher par nom ou description et filtrer par catégorie. Ouvrir un document pour l'aperçu (PDF, images) ou le télécharger. Chaque consultation et téléchargement est journalisé.

## Archiver et restaurer
L'archiviste archive un document dans **Archives** ; la date d'archivage est enregistrée. Un document archivé se restaure à tout moment et redevient « Actif ».

## Conservation et alertes
La page **Alertes** liste les documents proches de la fin de conservation ou dont la durée est dépassée. Un document ne peut pas être supprimé avant sa date de fin de conservation.

## Vérifier l'intégrité (archiviste, admin d'organisation)
Sur un document, lancer la vérification : la plateforme recalcule l'empreinte SHA-256 et la compare à celle du dépôt.
- **OK** : fichier intact.
- **ALTERED** : fichier modifié depuis le dépôt.
- **MISSING** : fichier introuvable.

## Historique
L'administrateur d'organisation consulte le journal (connexions, dépôts, consultations, téléchargements, archivages, restaurations) avec l'utilisateur, la date, le type, le résultat et l'adresse IP.

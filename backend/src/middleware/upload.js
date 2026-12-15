import multer from 'multer';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';

// Dépôt privé : jamais exposé comme dossier public, accessible uniquement via l'API.
const dir = path.resolve(process.env.STORAGE_DIR || './storage/private');
fs.mkdirSync(dir, { recursive: true });

/** Types autorisés (liste blanche) : PDF, Word, Excel, images, texte. */
export const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/png',
  'image/jpeg',
  'text/plain',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
]);

/** Taille maximale en octets : 50 Mo par défaut (cahier des charges), modifiable via MAX_FILE_SIZE_MB. */
export const maxFileBytes = (env = process.env) => Number(env.MAX_FILE_SIZE_MB || 50) * 1024 * 1024;

/** Nom de fichier aléatoire : horodatage + UUID + extension d'origine en minuscules. */
export const storedFileName = (originalName) =>
  `${Date.now()}-${randomUUID()}${path.extname(originalName).toLowerCase()}`;

export const isAllowedType = (mimetype) => ALLOWED_MIME_TYPES.has(mimetype);

export const upload = multer({
  storage: multer.diskStorage({
    destination: dir,
    filename: (req, file, cb) => cb(null, storedFileName(file.originalname)),
  }),
  limits: { fileSize: maxFileBytes() },
  fileFilter: (req, file, cb) =>
    isAllowedType(file.mimetype) ? cb(null, true) : cb(new Error('Type de fichier non autorisé.'), false),
});

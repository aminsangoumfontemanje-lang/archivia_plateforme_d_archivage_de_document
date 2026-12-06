import multer from 'multer';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
const dir = path.resolve(process.env.STORAGE_DIR || './storage/private');
fs.mkdirSync(dir,{recursive:true});
const allowed = new Set(['application/pdf','image/png','image/jpeg','text/plain','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/msword','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet']);
export const upload = multer({ storage:multer.diskStorage({ destination:dir, filename:(req,file,cb)=>cb(null,`${Date.now()}-${randomUUID()}${path.extname(file.originalname).toLowerCase()}`) }), limits:{fileSize:Number(process.env.MAX_FILE_SIZE_MB||20)*1024*1024}, fileFilter:(req,file,cb)=>cb(allowed.has(file.mimetype)?null:new Error('Type de fichier non autorisé.'),allowed.has(file.mimetype)) });

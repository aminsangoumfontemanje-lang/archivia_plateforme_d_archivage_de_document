import crypto from 'node:crypto';
import fs from 'node:fs';
import fsp from 'node:fs/promises';

/** Calcule l'empreinte SHA-256 d'un fichier en flux (sans le charger entièrement en mémoire). */
export function sha256File(filePath) {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha256');
    const stream = fs.createReadStream(filePath);
    stream.on('error', reject);
    stream.on('data', (chunk) => hash.update(chunk));
    stream.on('end', () => resolve(hash.digest('hex')));
  });
}

/**
 * Compare l'empreinte d'un fichier stocké avec l'empreinte enregistrée au dépôt.
 * @returns {{status:'OK'|'ALTERED'|'MISSING', ok:boolean, expected:string, actual:string|null}}
 */
export async function verifyFile(filePath, expectedSha256) {
  const expected = String(expectedSha256).toLowerCase();
  try {
    await fsp.access(filePath);
  } catch {
    return { status: 'MISSING', ok: false, expected, actual: null };
  }
  const actual = await sha256File(filePath);
  const ok = actual === expected;
  return { status: ok ? 'OK' : 'ALTERED', ok, expected, actual };
}

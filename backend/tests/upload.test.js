import test from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
process.env.STORAGE_DIR = path.join(os.tmpdir(), 'archidoc-upload-test');
const { isAllowedType, maxFileBytes, storedFileName, ALLOWED_MIME_TYPES } = await import('../src/middleware/upload.js');

test('types autorisés : PDF, Word, Excel, images', () => {
  for (const t of ['application/pdf', 'image/png', 'image/jpeg', 'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet']) {
    assert.equal(isAllowedType(t), true, t);
  }
});

test('types refusés : exécutables, scripts, archives, HTML', () => {
  for (const t of ['application/x-msdownload', 'application/x-sh', 'text/html', 'application/zip', 'application/javascript', '']) {
    assert.equal(isAllowedType(t), false, t);
  }
  assert.ok(ALLOWED_MIME_TYPES.size >= 7);
});

test('taille maximale : 50 Mo par défaut, configurable', () => {
  assert.equal(maxFileBytes({}), 50 * 1024 * 1024);
  assert.equal(maxFileBytes({ MAX_FILE_SIZE_MB: '10' }), 10 * 1024 * 1024);
});

test('nom stocké : aléatoire, sans le nom d\'origine, extension conservée', () => {
  const a = storedFileName('Contrat Confidentiel.PDF');
  const b = storedFileName('Contrat Confidentiel.PDF');
  assert.match(a, /^\d+-[0-9a-f-]{36}\.pdf$/);
  assert.notEqual(a, b);
  assert.ok(!a.includes('Contrat'));
});

test('nom stocké : un nom avec traversée de chemin ne sort pas du dossier', () => {
  const n = storedFileName('../../etc/passwd.pdf');
  assert.ok(!n.includes('/') && !n.includes('..'));
});

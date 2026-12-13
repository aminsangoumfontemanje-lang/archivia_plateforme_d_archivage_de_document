import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { sha256File, verifyFile } from '../src/services/integrity.js';

const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const tmp = async (content) => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'archidoc-'));
  const file = path.join(dir, 'doc.txt');
  await fs.writeFile(file, content);
  return { dir, file };
};

test('sha256File calcule la bonne empreinte', async () => {
  const { dir, file } = await tmp('contenu de test');
  assert.equal(await sha256File(file), sha('contenu de test'));
  await fs.rm(dir, { recursive: true });
});

test('verifyFile : fichier intact -> OK', async () => {
  const { dir, file } = await tmp('intact');
  const r = await verifyFile(file, sha('intact'));
  assert.equal(r.status, 'OK');
  assert.equal(r.ok, true);
  await fs.rm(dir, { recursive: true });
});

test('verifyFile : fichier modifié -> ALTERED', async () => {
  const { dir, file } = await tmp('original');
  const expected = sha('original');
  await fs.writeFile(file, 'falsifié');
  const r = await verifyFile(file, expected);
  assert.equal(r.status, 'ALTERED');
  assert.equal(r.ok, false);
  assert.notEqual(r.actual, r.expected);
  await fs.rm(dir, { recursive: true });
});

test('verifyFile : fichier absent -> MISSING', async () => {
  const r = await verifyFile(path.join(os.tmpdir(), 'inexistant-archidoc.bin'), sha('x'));
  assert.equal(r.status, 'MISSING');
  assert.equal(r.actual, null);
});

test('verifyFile accepte une empreinte en majuscules', async () => {
  const { dir, file } = await tmp('casse');
  const r = await verifyFile(file, sha('casse').toUpperCase());
  assert.equal(r.status, 'OK');
  await fs.rm(dir, { recursive: true });
});

test('deux fichiers identiques ont la même empreinte (doublons), deux différents non', async () => {
  const a = await tmp('même contenu');
  const b = await tmp('même contenu');
  const c = await tmp('autre contenu');
  assert.equal(await sha256File(a.file), await sha256File(b.file));
  assert.notEqual(await sha256File(a.file), await sha256File(c.file));
  for (const x of [a, b, c]) await fs.rm(x.dir, { recursive: true });
});

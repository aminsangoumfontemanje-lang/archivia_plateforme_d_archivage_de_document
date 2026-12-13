import test from 'node:test';
import assert from 'node:assert/strict';
import { visibleTo } from '../src/services/access.js';

const user = (role) => ({ id: 'u1', role, organizationId: 'org1' });
const rules = (role) => visibleTo(user(role)).AND[0].OR;

test('visibleTo filtre toujours sur l\'organisation de l\'utilisateur (isolation)', () => {
  assert.equal(visibleTo(user('LECTEUR')).organizationId, 'org1');
  assert.equal(visibleTo(user('ARCHIVISTE')).organizationId, 'org1');
});

test('visibleTo exclut les documents supprimés', () => {
  assert.deepEqual(visibleTo(user('LECTEUR')).status, { not: 'DELETED' });
});

test('un lecteur voit ses documents et les documents publics actifs', () => {
  const r = rules('LECTEUR');
  assert.equal(r.length, 2);
  assert.ok(r.some((x) => x.uploaderId === 'u1'));
  assert.ok(r.some((x) => x.visibility === 'PUBLIC' && x.status === 'ACTIVE'));
});

test('un archiviste voit en plus les documents soumis (PENDING)', () => {
  const r = rules('ARCHIVISTE');
  assert.equal(r.length, 3);
  assert.deepEqual(r[2].visibility.in, ['PENDING', 'PUBLIC']);
});

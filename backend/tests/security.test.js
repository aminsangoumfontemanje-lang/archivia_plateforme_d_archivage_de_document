import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../src/app.js';

const withServer = async (fn) => {
  const server = http.createServer(app);
  await new Promise((r) => server.listen(0, r));
  try {
    await fn(`http://127.0.0.1:${server.address().port}`);
  } finally {
    await new Promise((r) => server.close(r));
  }
};

const ID = '00000000-0000-4000-8000-000000000000';
const protectedRoutes = [
  ['GET', '/api/documents'],
  ['POST', '/api/documents'],
  ['GET', `/api/documents/${ID}/file`],
  ['GET', `/api/documents/${ID}/integrity`],
  ['GET', `/api/documents/${ID}/versions`],
  ['PATCH', `/api/documents/${ID}/archive`],
  ['GET', '/api/history'],
  ['GET', '/api/dashboard'],
];

for (const [method, route] of protectedRoutes) {
  test(`${method} ${route.replace(ID, ':id')} sans jeton -> 401`, async () => {
    await withServer(async (base) => {
      const res = await fetch(base + route, { method });
      assert.equal(res.status, 401);
    });
  });
}

test('jeton invalide -> 401', async () => {
  await withServer(async (base) => {
    const res = await fetch(`${base}/api/documents`, { headers: { Authorization: 'Bearer pas.un.jeton' } });
    assert.equal(res.status, 401);
  });
});

test('les fichiers ne sont pas servis comme ressource publique', async () => {
  await withServer(async (base) => {
    for (const p of ['/storage/private/test.pdf', '/uploads/test.pdf', '/public/test.pdf']) {
      const res = await fetch(base + p);
      assert.equal(res.status, 404);
    }
  });
});

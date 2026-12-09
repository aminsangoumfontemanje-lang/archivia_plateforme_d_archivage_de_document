// Crée le super admin, puis (si vous voulez) une organisation avec son code.
import 'dotenv/config';
import readline from 'node:readline';
import { randomBytes } from 'node:crypto';
import bcrypt from 'bcrypt';
import { prisma } from '../src/config/db.js';

const rl = readline.createInterface({ input: process.stdin });
const lines = rl[Symbol.asyncIterator]();
const ask = async (q) => { process.stdout.write(q); return ((await lines.next()).value || '').trim(); };

async function main() {
  const email = (await ask('E-mail du super admin : ')).toLowerCase();
  const password = await ask('Mot de passe (12 caractères minimum) : ');
  if (!email.includes('@') || password.length < 12) return console.log('E-mail invalide ou mot de passe trop court.');
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing && existing.role !== 'ADMIN_PLATEFORME') return console.log('Cet e-mail appartient à un autre compte.');
  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.user.upsert({
    where: { email },
    update: { passwordHash, isActive: true, registrationStatus: 'APPROVED' },
    create: { email, passwordHash, firstName: 'Super', lastName: 'Admin', role: 'ADMIN_PLATEFORME' },
  });
  console.log('Super admin prêt.');

  const name = await ask('Nom de l’organisation (Entrée pour terminer) : ');
  if (!name) return;
  const slug = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  let org = await prisma.organization.findUnique({ where: { slug } });
  const invitationCode = org?.invitationCode || randomBytes(6).toString('hex').toUpperCase();
  org = await prisma.organization.upsert({
    where: { slug },
    update: { invitationCode },
    create: { name, slug, invitationCode },
  });
  await prisma.category.createMany({
    data: ['Roman', 'TP', 'TD', 'Cours', 'Informatique', 'Chimie'].map((n) => ({ name: n, retentionDays: 365, organizationId: org.id })),
    skipDuplicates: true,
  });
  console.log('Code de ' + org.name + ' : ' + invitationCode);
}

await main();
rl.close();
await prisma.$disconnect();
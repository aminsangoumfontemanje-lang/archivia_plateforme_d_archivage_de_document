// Ajoute le gestionnaire et les catégories manquantes. Ne supprime et n'écrase rien.
import 'dotenv/config';
import bcrypt from 'bcrypt';
import { prisma } from '../src/config/db.js';
import { DEFAULT_CATEGORIES } from '../src/services/access.js';

for (const org of await prisma.organization.findMany())
  await prisma.category.createMany({ data: DEFAULT_CATEGORIES.map((c) => ({ ...c, organizationId: org.id })), skipDuplicates: true });

const email = process.env.GESTIONNAIRE_EMAIL?.toLowerCase();
const password = process.env.GESTIONNAIRE_PASSWORD;
if (!email || !password || password.length < 12) console.log('Ajoutez GESTIONNAIRE_EMAIL et GESTIONNAIRE_PASSWORD (12 caractères min.) dans .env.');
else if (await prisma.user.findUnique({ where: { email } })) console.log('Cet e-mail existe déjà : rien modifié.');
else {
  await prisma.user.create({ data: { email, passwordHash: await bcrypt.hash(password, 12), firstName: 'Gestionnaire', lastName: 'Plateforme', role: 'ADMIN_PLATEFORME' } });
  console.log('Gestionnaire créé.');
}
await prisma.$disconnect();

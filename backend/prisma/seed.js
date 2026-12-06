import 'dotenv/config';
import bcrypt from 'bcrypt';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.ts';

const url = process.env.DATABASE_URL;
const email = process.env.SEED_ADMIN_EMAIL;
const password = process.env.SEED_ADMIN_PASSWORD;

if (
  !url ||
  !email ||
  !password ||
  password.length < 12 ||
  password.includes('CHANGE_THIS')
) {
  console.error(
    'Configure DATABASE_URL, SEED_ADMIN_EMAIL et un SEED_ADMIN_PASSWORD de 12 caractères minimum dans .env.'
  );
  process.exit(1);
}

const adapter = new PrismaPg({ connectionString: url });
const prisma = new PrismaClient({ adapter });

try {
  const org = await prisma.organization.upsert({
    where: { slug: 'organisation-demo' },
    update: {},
    create: {
      name: 'Organisation Démo',
      slug: 'organisation-demo'
    }
  });

  const hash = await bcrypt.hash(password, 12);

  await prisma.user.upsert({
    where: { email: email.toLowerCase() },
    update: {
      passwordHash: hash,
      organizationId: org.id,
      role: 'ADMIN_ORGANISATION',
      isActive: true
    },
    create: {
      email: email.toLowerCase(),
      passwordHash: hash,
      firstName: 'Admin',
      lastName: 'Démo',
      role: 'ADMIN_ORGANISATION',
      organizationId: org.id
    }
  });

  await prisma.category.upsert({
    where: {
      organizationId_name: {
        organizationId: org.id,
        name: 'Administratif'
      }
    },
    update: {},
    create: {
      organizationId: org.id,
      name: 'Administratif',
      description: 'Documents administratifs',
      retentionDays: 3650
    }
  });

  console.log('Compte initial prêt : ${email}. Le mot de passe provient uniquement de .env.');
} finally {
  await prisma.$disconnect();
}
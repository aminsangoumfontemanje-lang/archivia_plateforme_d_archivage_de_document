import { Router } from 'express';
import { randomBytes } from 'node:crypto';
import { z } from 'zod';
import bcrypt from 'bcrypt';
import { DEFAULT_CATEGORIES } from '../services/access.js';
import { prisma } from '../config/db.js';
import { authenticate, allow } from '../middleware/auth.js';
import { asyncHandler } from '../utils/errors.js';
import { audit } from '../services/audit.js';

const r = Router();

r.use(authenticate, allow('ADMIN_PLATEFORME'));

// Lister les organisations
r.get('/', asyncHandler(async (req, res) => {
  const organizations = await prisma.organization.findMany({
    include: { _count: { select: { users: true } } },
    orderBy: { createdAt: 'desc' },
  });

  res.json(organizations);
}));

// Créer une organisation avec un code d'invitation
r.post('/', asyncHandler(async (req, res) => {
  const data = z.object({
    name: z.string().min(2),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    admin: z.object({ firstName: z.string().min(1), lastName: z.string().min(1), email: z.email(), password: z.string().min(12) }),
  }).parse(req.body);
  const { admin, ...fields } = data;
  const { password, ...profile } = admin;
  const passwordHash = await bcrypt.hash(password, 12);

  const invitationCode = randomBytes(6).toString('hex').toUpperCase();

  const organization = await prisma.organization.create({
    data: {
      ...fields,
      invitationCode,
      categories: { create: DEFAULT_CATEGORIES },
      users: { create: { ...profile, email: profile.email.toLowerCase(), passwordHash, role: 'ADMIN_ORGANISATION' } },
    },
  });

  await audit(
    req,
    'CREATE_ORGANIZATION',
    'Organization',
    organization.id
  );

  res.status(201).json(organization);
}));

// Attribuer un nouveau code
r.post('/:id/code', asyncHandler(async (req, res) => {
  const organization = await prisma.organization.update({
    where: { id: req.params.id },
    data: { invitationCode: randomBytes(6).toString('hex').toUpperCase() },
  });
  await audit(req, 'UPDATE_ORGANIZATION', 'Organization', organization.id);
  res.json(organization);
}));

// Modifier une organisation
r.patch('/:id', asyncHandler(async (req, res) => {
  const data = z.object({
    name: z.string().trim().min(2).optional(),
    slug: z.string().regex(/^[a-z0-9-]+$/).optional(),
    isActive: z.boolean().optional(),
  }).refine((fields) => Object.keys(fields).length > 0, {
    message: 'Au moins un champ doit être fourni.',
  }).parse(req.body);

  const organization = await prisma.organization.update({
    where: { id: req.params.id },
    data,
  });

  await audit(req, 'UPDATE_ORGANIZATION', 'Organization', organization.id);
  res.json(organization);
}));

export default r;




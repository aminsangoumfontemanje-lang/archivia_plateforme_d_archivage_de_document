import { Router } from 'express';
import { randomBytes } from 'node:crypto';
import { z } from 'zod';
import { prisma } from '../config/db.js';
import { authenticate, allow } from '../middleware/auth.js';
import { asyncHandler } from '../utils/errors.js';
import { audit } from '../services/audit.js';

const r = Router();

r.use(authenticate, allow('ADMIN_PLATEFORME'));

// Lister les organisations
r.get('/', asyncHandler(async (req, res) => {
  const organizations = await prisma.organization.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      _count: {
        select: {
          users: true,
          documents: true,
        },
      },
    },
  });

  res.json(organizations);
}));

// Créer une organisation avec un code d'invitation
r.post('/', asyncHandler(async (req, res) => {
  const data = z.object({
    name: z.string().min(2),
    slug: z.string().regex(/^[a-z0-9-]+$/),
  }).parse(req.body);

  const invitationCode = randomBytes(6).toString('hex').toUpperCase();

  const organization = await prisma.organization.create({
    data: {
      ...data,
      invitationCode,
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

// Activer ou désactiver une organisation
r.patch('/:id', asyncHandler(async (req, res) => {
  const data = z.object({
    isActive: z.boolean(),
  }).parse(req.body);

  const organization = await prisma.organization.update({
    where: { id: req.params.id },
    data,
  });

  res.json(organization);
}));

export default r;




import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../config/db.js';
import { AppError } from '../utils/errors.js';
import { audit } from '../services/audit.js';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const registerSchema = z.object({
  firstName: z.string().trim().min(2),
  lastName: z.string().trim().min(2),
  email: z.string().trim().email(),
  password: z.string().min(8),
  invitationCode: z.string().trim().min(1),
});

// CONNEXION
export async function login(req, res) {
  const data = loginSchema.parse(req.body);
  const email = data.email.toLowerCase();

  const user = await prisma.user.findUnique({
    where: { email },
    include: { organization: true },
  });

  if (
    !user ||
    !user.isActive ||
    user.registrationStatus !== 'APPROVED' ||
    (user.organizationId && !user.organization?.isActive) ||
    !(await bcrypt.compare(data.password, user.passwordHash))
  ) {
    throw new AppError(
      401,
      'Adresse e-mail ou mot de passe incorrect, ou compte en attente de validation.'
    );
  }

  const token = jwt.sign(
    { sub: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );

  req.user = {
    id: user.id,
    organizationId: user.organizationId,
  };

  await audit(req, 'LOGIN', 'User', user.id);

  res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      organizationId: user.organizationId,
      organization: user.organization?.name ?? null,
    },
  });
}

// INSCRIPTION
export async function register(req, res) {
  const data = registerSchema.parse(req.body);

  const email = data.email.toLowerCase();
  const invitationCode = data.invitationCode.toUpperCase();

  const organization = await prisma.organization.findUnique({
    where: { invitationCode },
  });

  if (!organization || !organization.isActive) {
    throw new AppError(400, 'Code d’invitation invalide.');
  }

  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    throw new AppError(409, 'Cette adresse e-mail possède déjà un compte.');
  }

  const member = await prisma.organizationMember.findUnique({
    where: {
      organizationId_email: {
        organizationId: organization.id,
        email,
      },
    },
  });

  const passwordHash = await bcrypt.hash(data.password, 12);

  const user = await prisma.user.create({
    data: {
      organizationId: organization.id,
      email,
      passwordHash,
      firstName: data.firstName,
      lastName: data.lastName,
      role: 'LECTEUR',
      registrationStatus: member ? 'APPROVED' : 'PENDING',
      isActive: Boolean(member),
    },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true,
      registrationStatus: true,
      isActive: true,
      organizationId: true,
    },
  });

  await audit(
    req,
    'CREATE_USER',
    'User',
    user.id
  );

  res.status(201).json({
    message: member
      ? 'Compte créé et activé avec succès.'
      : 'Demande envoyée. Votre compte attend la validation de l’administrateur.',
    user,
  });
}

// PROFIL
export async function me(req, res) {
  const u = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true,
      organizationId: true,
      organization: {
        select: { name: true },
      },
    },
  });

  res.json({
    user: {
      ...u,
      organization: u.organization?.name ?? null,
    },
  });
}
import jwt from 'jsonwebtoken';
import { prisma } from '../config/db.js';
import { AppError } from '../utils/errors.js';

export async function authenticate(req, res, next) {
  try {
    const token = req.headers.authorization?.startsWith('Bearer ')
      ? req.headers.authorization.slice(7)
      : null;

    if (!token) {
      throw new AppError(401, 'Authentification requise.');
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      include: { organization: true },
    });

    if (
      !user ||
      !user.isActive ||
      user.registrationStatus !== 'APPROVED' ||
      (user.organizationId && !user.organization?.isActive)
    ) {
      throw new AppError(401, 'Compte inactif ou en attente de validation.');
    }

    req.user = {
      id: user.id,
      email: user.email,
      role: user.role,
      organizationId: user.organizationId,
      firstName: user.firstName,
      lastName: user.lastName,
    };

    next();
  } catch (e) {
    next(
      e instanceof AppError
        ? e
        : new AppError(401, 'Jeton invalide ou expiré.')
    );
  }
}

export const allow = (...roles) => (req, res, next) =>
  roles.includes(req.user.role)
    ? next()
    : next(new AppError(403, 'Permission insuffisante.'));

export const requireOrg = (req, res, next) =>
  req.user.organizationId
    ? next()
    : next(new AppError(403, 'Cette action nécessite un compte rattaché à une organisation.'));
import { Router } from 'express';
import {
  login,
  me,
  register,
} from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/auth.js';
import { asyncHandler } from '../utils/errors.js';

const r = Router();

// Inscription
r.post('/register', asyncHandler(register));

// Connexion
r.post('/login', asyncHandler(login));

// Profil de l'utilisateur connecté
r.get('/me', authenticate, asyncHandler(me));

export default r;
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

import authRoutes from './routes/auth.routes.js';
import orgRoutes from './routes/organizations.routes.js';
import userRoutes from './routes/users.routes.js';
import categoryRoutes from './routes/categories.routes.js';
import documentRoutes from './routes/documents.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import historyRoutes from './routes/history.routes.js';
import notificationRoutes from './routes/notifications.routes.js';

const app = express();
app.set('trust proxy', 1);

// Sécurité HTTP
app.use(helmet());

// Configuration CORS
const allowedOrigins = [
    'http://localhost:5173',
    'https://archivia-plateforme-d-archivage-de-one.vercel.app'
];

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin) || origin === process.env.FRONTEND_URL) {
            callback(null, true);
        } else {
            callback(new Error('Origine non autorisée par CORS.'));
        }
    }
}));

// Lecture des données JSON
app.use(express.json({ limit: '1mb' }));

// Limitation des tentatives de connexion
app.use('/api/auth/login', rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: true,
    legacyHeaders: false
}));

// Vérification de l'état de l'API
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        service: 'archivage-api'
    });
});

// Routes de l'application
app.use('/api/auth', authRoutes);
app.use('/api/organizations', orgRoutes);
app.use('/api/users', userRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/notifications', notificationRoutes);

// Route introuvable
app.use((req, res) => {
    res.status(404).json({
        error: 'Route introuvable.'
    });
});

// Gestion globale des erreurs
app.use((err, req, res, next) => {
    const status =
        err.status ||
        (err.name === 'ZodError' ? 400 :
        err.code === 'P2002' ? 409 :
        err.code === 'LIMIT_FILE_SIZE' ? 413 :
        err.name === 'MulterError' ? 400 :
        err.message === 'Type de fichier non autorisé.' ? 415 :
        500);

    if (status >= 500) {
        console.error(err);
    }

    res.status(status).json({
        error: status === 500
            ? 'Erreur interne du serveur.'
            : err.message,
        details: err.name === 'ZodError'
            ? err.issues
            : undefined
    });
});

export default app;
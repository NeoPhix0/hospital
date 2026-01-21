import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { requestLogger } from './middlewares/requestLogger.middleware';
import { errorHandler } from './middlewares/errorHandler.middleware';

// Import routes
import authRoutes from './routes/auth.routes';
import adminRoutes from './routes/admin.routes';
import adminStatsRoutes from './routes/admin.stats.routes';
import studentRoutes from './routes/student.routes';
import doctorRoutes from './routes/doctor.routes';
import hospitalRoutes from './routes/hospital.routes';
import hospitalServiceRoutes from './routes/hospitalService.routes';
import internshipPublicRoutes from './routes/internship.public.routes';
import exportRoutes from './routes/export.routes';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Logger les requêtes
app.use(requestLogger);

// Servir les fichiers uploadés comme fichiers statiques
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'OK' });
});

// Routes API
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/admin/stats', adminStatsRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/doctor', doctorRoutes);
app.use('/api/hospital', hospitalRoutes);
app.use('/api/hospital/services', hospitalServiceRoutes);
app.use('/api/internships', internshipPublicRoutes);
app.use('/api/export', exportRoutes);

// Middleware de gestion d'erreurs DOIT être le dernier
app.use(errorHandler);

export default app;
import 'reflect-metadata';
import dotenv from 'dotenv';

dotenv.config();

import app from './app';
import { AppDataSource } from './config/data-source';
import authRoutes from './routes/auth.routes';
import adminStatsRoutes from './routes/admin.stats.routes';
import adminRoutes from './routes/admin.routes';
import studentRoutes from './routes/student.routes';
import hospitalRoutes from './routes/hospital.routes';
import hospitalServiceRoutes from './routes/hospitalService.routes';
import doctorRoutes from './routes/doctor.routes';
import internshipPublicRoutes from './routes/internship.public.routes';
import exportRoutes from './routes/export.routes';



const PORT = process.env.PORT;

// Auth routes
app.use('/api/auth', authRoutes);

// Admin routes
app.use('/api/admin/stats', adminStatsRoutes);
app.use('/api/admin', adminRoutes);

// Student routes
app.use('/api/student', studentRoutes);

// Hospital routes
app.use('/api/hospital', hospitalRoutes);
app.use('/api/hospital', hospitalServiceRoutes);

// Doctor routes
app.use('/api/doctor', doctorRoutes);

// Public routes (no authentication required)
app.use('/api', internshipPublicRoutes);

// Export routes
app.use('/api/export', exportRoutes);

AppDataSource.initialize()
  .then(() => {
    console.log('Data Source has been initialized!');

    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Error during Data Source initialization:', err);
    });
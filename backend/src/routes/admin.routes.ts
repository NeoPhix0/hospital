import { Router } from 'express';
import * as AdminController from '../controllers/admin.controller';
import { authenticateToken } from '../middlewares/authenticateToken';
import { requireRole } from '../middlewares/requireRole';
import { validate } from '../middlewares/validate.middleware';
import { UserRole } from '../enums/userRole.enum';
import { CreateStudentDTO, CreateDoctorDTO, CreateHospitalDTO, UpdateUserEmailDTO, ResetPasswordDTO } from '../dtos/validation.dto';

const router = Router();

// Middleware: authentifier et vérifier que c'est un admin
router.use(authenticateToken);
router.use(requireRole([UserRole.ADMIN]));

// Gestion des comptes
router.post('/users/student', validate(CreateStudentDTO), AdminController.createStudent);
router.post('/users/doctor', validate(CreateDoctorDTO), AdminController.createDoctor);
router.post('/users/hospital', validate(CreateHospitalDTO), AdminController.createHospital);

// Assignation des médecins aux hôpitaux
router.post('/doctors/:doctorId/assign-hospital/:hospitalId', AdminController.assignDoctorToHospital);

// Gestion des utilisateurs
router.get('/users', AdminController.getAllUsers);
router.get('/users/:userId', AdminController.getUserById);
router.post('/users/:userId/deactivate', AdminController.deactivateUser);
router.post('/users/:userId/reactivate', AdminController.reactivateUser);
router.put('/users/:userId/email', validate(UpdateUserEmailDTO), AdminController.updateUserEmail);
router.post('/users/:userId/reset-password', validate(ResetPasswordDTO), AdminController.resetUserPassword);

// Gestion des services des médecins
router.post('/doctors/:doctorId/services', AdminController.assignDoctorToServices);
router.get('/doctors/:doctorId/services', AdminController.getDoctorServices);
router.delete('/doctors/:doctorId/services/:serviceId', AdminController.removeDoctorFromService);

// Tableau de bord
router.get('/dashboard', AdminController.getDashboard);
router.get('/stats', AdminController.getGlobalStats);

// Établissements
router.get('/establishments', AdminController.getHospitalWithServices);

// Statistiques mensuelles
router.get('/monthly-stats', AdminController.getMonthlyStats);

export default router;

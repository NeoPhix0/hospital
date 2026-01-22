import { Router } from 'express';
import * as DoctorController from '../controllers/doctor.controller';
import { authenticateToken } from '../middlewares/authenticateToken';
import { requireRole } from '../middlewares/requireRole';
import { validate } from '../middlewares/validate.middleware';
import { UserRole } from '../enums/userRole.enum';
import { UpdateDoctorProfileDTO, CreateEvaluationDTO, UpdateEvaluationDTO } from '../dtos/validation.dto';

const router = Router();

// Middleware: authentifier et vérifier que c'est un médecin
router.use(authenticateToken);
router.use(requireRole([UserRole.DOCTOR]));

// Profil
router.get('/profile', DoctorController.getProfile);
router.put('/profile', validate(UpdateDoctorProfileDTO), DoctorController.updateProfile);

// Dashboard
router.get('/dashboard', DoctorController.getDashboard);

// Candidatures
router.get('/applications', DoctorController.getApplications);
router.post('/applications/:applicationId/accept', DoctorController.acceptApplication);
router.post('/applications/:applicationId/reject', DoctorController.rejectApplication);

// Évaluations
router.post('/evaluations', validate(CreateEvaluationDTO), DoctorController.createEvaluation);
router.get('/evaluations', DoctorController.getEvaluations);
router.put('/evaluations/:evaluationId', validate(UpdateEvaluationDTO), DoctorController.updateEvaluation);

export default router;

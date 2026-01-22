import { Router } from 'express';
import * as StudentController from '../controllers/student.controller';
import { StudentDashboardController } from '../controllers/student.dashboard.controller';
import { authenticateToken } from '../middlewares/authenticateToken';
import { requireRole } from '../middlewares/requireRole';
import { validate } from '../middlewares/validate.middleware';
import { UserRole } from '../enums/userRole.enum';
import { uploadMultiple, uploadSingle } from '../middlewares/upload.middleware';
import { UpdateStudentProfileDTO } from '../dtos/validation.dto';
import { simpleUpload } from '../controllers/simple-upload.controller';

const router = Router();
const dashboardController = new StudentDashboardController();

// Middleware: authentifier et vérifier que c'est un étudiant
router.use(authenticateToken);
router.use(requireRole([UserRole.STUDENT]));

// Dashboard
router.get('/dashboard', (req, res, next) => dashboardController.getDashboard(req, res, next));
router.get('/profile', StudentController.getProfile);
router.put('/profile', validate(UpdateStudentProfileDTO), StudentController.updateProfile);

// Documents - Upload multiple ou single
router.post('/documents', uploadMultiple, StudentController.uploadDocuments);
router.post('/documents/simple', simpleUpload);
router.post('/document', uploadSingle, StudentController.uploadSingleDocument);

// Documents - Get et Delete
router.get('/documents', StudentController.getDocuments);
router.delete('/documents/:documentPath', StudentController.deleteDocument);

// Candidatures
router.get('/applications', StudentController.getApplications);
router.post('/applications', StudentController.applyToInternship);

// Évaluations
router.get('/evaluations', StudentController.getEvaluations);

export default router;

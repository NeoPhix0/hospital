import { Router } from 'express';
import * as HospitalController from '../controllers/hospital.controller';
import { authenticateToken } from '../middlewares/authenticateToken';
import { requireRole } from '../middlewares/requireRole';
import { validate } from '../middlewares/validate.middleware';
import { UserRole } from '../enums/userRole.enum';
import { CreateInternshipDTO, UpdateInternshipDTO, UpdateHospitalProfileDTO } from '../dtos/validation.dto';

const router = Router();

// Middleware: authentifier et vérifier que c'est un hôpital
router.use(authenticateToken);
router.use(requireRole([UserRole.HOSPITAL]));

// Profil
router.get('/profile', HospitalController.getProfile);
router.put('/profile', validate(UpdateHospitalProfileDTO), HospitalController.updateProfile);

// Annonces de stages
router.post('/internships', validate(CreateInternshipDTO), HospitalController.createInternshipAnnouncement);
router.get('/internships', HospitalController.getInternshipAnnouncements);
router.put('/internships/:internshipId', validate(UpdateInternshipDTO), HospitalController.updateInternshipAnnouncement);

// Candidatures
router.get('/applications', HospitalController.getApplications);
router.post('/applications/:applicationId/accept', HospitalController.acceptApplication);
router.post('/applications/:applicationId/reject', HospitalController.rejectApplication);

// Tableau de bord
router.get('/dashboard', HospitalController.getDashboard);

// Services - Rediriger vers la route avec hospitalId
router.get('/services', HospitalController.getHospitalServices);
router.post('/services', HospitalController.createHospitalService);
router.delete('/services/:serviceId', HospitalController.deleteHospitalService);

export default router;

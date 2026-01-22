import { Router } from 'express';
import { ExportController } from '../controllers/export.controller';
import { authenticateToken } from '../middlewares/authenticateToken';
import { requireRole } from '../middlewares/requireRole';
import { UserRole } from '../enums/userRole.enum';

const router = Router();
const controller = new ExportController();

/**
 * Student export routes
 */
router.get(
  '/student/profile/pdf',
  authenticateToken,
  requireRole([UserRole.STUDENT]),
  (req, res, next) => controller.exportStudentProfilePDF(req, res, next)
);

router.get(
  '/student/applications/pdf',
  authenticateToken,
  requireRole([UserRole.STUDENT]),
  (req, res, next) => controller.exportApplicationsPDF(req, res, next)
);

router.get(
  '/student/evaluations/pdf',
  authenticateToken,
  requireRole([UserRole.STUDENT]),
  (req, res, next) => controller.exportEvaluationsPDF(req, res, next)
);

/**
 * Admin export routes
 */
router.get(
  '/students/excel',
  authenticateToken,
  requireRole([UserRole.ADMIN]),
  (req, res, next) => controller.exportStudentsExcel(req, res, next)
);

router.get(
  '/applications/excel',
  authenticateToken,
  requireRole([UserRole.ADMIN, UserRole.HOSPITAL]),
  (req, res, next) => controller.exportApplicationsExcel(req, res, next)
);

/**
 * Additional admin export routes
 */
router.get(
  '/hospitals/excel',
  authenticateToken,
  requireRole([UserRole.ADMIN]),
  (req, res, next) => controller.exportHospitalsExcel(req, res, next)
);

router.get(
  '/doctors/excel',
  authenticateToken,
  requireRole([UserRole.ADMIN]),
  (req, res, next) => controller.exportDoctorsExcel(req, res, next)
);

router.get(
  '/global-stats/pdf',
  authenticateToken,
  requireRole([UserRole.ADMIN]),
  (req, res, next) => controller.exportGlobalStatsPDF(req, res, next)
);

export default router;

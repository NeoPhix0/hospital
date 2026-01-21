import { Router } from 'express';
import { HospitalServiceController } from '../controllers/hospitalService.controller';
import { authenticateToken } from '../middlewares/authenticateToken';
import { requireRole } from '../middlewares/requireRole';
import { validate } from '../middlewares/validate.middleware';
import { CreateServiceDTO, UpdateServiceDTO } from '../dtos/validation.dto';
import { UserRole } from '../enums/userRole.enum';

const router = Router();
const controller = new HospitalServiceController();

/**
 * Admin routes - Manage all services
 */
router.get('/all', authenticateToken, requireRole([UserRole.ADMIN]), (req, res, next) => controller.getAllServices(req, res, next));

/**
 * Hospital routes - Manage services for their hospital
 */
router.post(
  '/:hospitalId/services',
  authenticateToken,
  requireRole([UserRole.HOSPITAL]),
  validate(CreateServiceDTO),
  (req, res, next) => controller.createService(req, res, next)
);

router.get(
  '/:hospitalId/services',
  authenticateToken,
  requireRole([UserRole.HOSPITAL, UserRole.ADMIN]),
  (req, res, next) => controller.getServicesByHospital(req, res, next)
);

router.get(
  '/services/:serviceId',
  authenticateToken,
  (req, res, next) => controller.getServiceById(req, res, next)
);

router.put(
  '/:hospitalId/services/:serviceId',
  authenticateToken,
  requireRole([UserRole.HOSPITAL]),
  validate(UpdateServiceDTO),
  (req, res, next) => controller.updateService(req, res, next)
);

router.delete(
  '/:hospitalId/services/:serviceId',
  authenticateToken,
  requireRole([UserRole.HOSPITAL]),
  (req, res, next) => controller.deleteService(req, res, next)
);

export default router;

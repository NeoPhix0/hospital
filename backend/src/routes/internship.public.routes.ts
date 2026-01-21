import { Router } from 'express';
import { InternshipPublicController } from '../controllers/internship.public.controller';

const router = Router();
const controller = new InternshipPublicController();

/**
 * Public internship routes (no authentication required)
 */

router.get('/internships', (req, res, next) => controller.getAvailableInternships(req, res, next));

router.get('/internships/:internshipId', (req, res, next) => controller.getInternshipDetails(req, res, next));

router.get('/services', (req, res, next) => controller.getAllServices(req, res, next));

export default router;

import { Router } from 'express';
import { authenticateToken } from '../middlewares/authenticateToken';
import { requireRole } from '../middlewares/requireRole';
import { getGlobalStats } from '../controllers/admin.stats.controller';
import { UserRole } from '../enums/userRole.enum';

const router = Router();

router.use(authenticateToken, requireRole([UserRole.ADMIN]));

router.get('/global', getGlobalStats);

export default router;
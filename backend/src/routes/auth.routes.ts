import { Router } from 'express';
import { login, register } from '../controllers/auth.controller';
import { validate } from '../middlewares/validate.middleware';
// import { LoginDTO, RegisterDTO } from '../dtos/validation.dto';

const router = Router();

router.post('/login', login);
router.post('/register', register);

export default router;
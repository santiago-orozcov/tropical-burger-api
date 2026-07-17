import { Router } from 'express';
import { obtenerPerfil, actualizarPerfil } from '../controllers/perfil.controller.js';
import { requireAuth } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/', requireAuth, obtenerPerfil);
router.put('/', requireAuth, actualizarPerfil);

export default router;

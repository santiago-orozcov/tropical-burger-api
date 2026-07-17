import { Router } from 'express';
import {
  listarPromociones,
  crearPromocion,
  actualizarPromocion,
  desactivarPromocion,
} from '../controllers/promociones.controller.js';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/role.middleware.js';

const router = Router();

router.get('/', listarPromociones);

const soloPromos = [requireAuth, requireRole(['admin', 'marketing'])];

router.post('/', ...soloPromos, crearPromocion);
router.put('/:id', ...soloPromos, actualizarPromocion);
router.delete('/:id', ...soloPromos, desactivarPromocion);

export default router;

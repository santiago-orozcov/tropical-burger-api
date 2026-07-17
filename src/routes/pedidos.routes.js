import { Router } from 'express';
import {
  crearPedido,
  misPedidos,
  listarTodosPedidos,
  obtenerPedido,
} from '../controllers/pedidos.controller.js';
import { descargarFactura } from '../controllers/factura.controller.js';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/role.middleware.js';

const router = Router();

router.use(requireAuth); // TODAS las rutas de pedidos requieren estar logueado

// IMPORTANTE: rutas literales ("/mios") van ANTES que las rutas con parámetro ("/:id")
router.get('/mios', misPedidos);
router.get('/', requireRole(['admin', 'relaciones']), listarTodosPedidos);
router.post('/', crearPedido);
router.get('/:id', obtenerPedido);
router.get('/:id/factura', descargarFactura);

export default router;

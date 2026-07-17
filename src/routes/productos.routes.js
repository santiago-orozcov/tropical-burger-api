import { Router } from 'express';
import {
  listarProductos,
  obtenerProducto,
  crearProducto,
  actualizarProducto,
  desactivarProducto,
} from '../controllers/productos.controller.js';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/role.middleware.js';

const router = Router();

// Lectura: pública, sin login
router.get('/', listarProductos);
router.get('/:id', obtenerProducto);

// Escritura: solo admin o implementacion
const soloCatalogo = [requireAuth, requireRole(['admin', 'implementacion'])];

router.post('/', ...soloCatalogo, crearProducto);
router.put('/:id', ...soloCatalogo, actualizarProducto);
router.delete('/:id', ...soloCatalogo, desactivarProducto);

export default router;

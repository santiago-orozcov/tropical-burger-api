import { Router } from 'express';
import productosRoutes from './productos.routes.js';
import categoriasRoutes from './categorias.routes.js';
import authRoutes from './auth.routes.js';
import perfilRoutes from './perfil.routes.js';
import promocionesRoutes from './promociones.routes.js';
import horariosRoutes from './horarios.routes.js';
import pedidosRoutes from './pedidos.routes.js';

const router = Router();

router.use('/productos', productosRoutes);
router.use('/categorias', categoriasRoutes);
router.use('/auth', authRoutes);
router.use('/perfil', perfilRoutes);
router.use('/promociones', promocionesRoutes);
router.use('/horarios', horariosRoutes);
router.use('/pedidos', pedidosRoutes);

export default router;

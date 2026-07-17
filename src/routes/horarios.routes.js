import { Router } from 'express';
import { listarHorarios } from '../controllers/horarios.controller.js';

const router = Router();

router.get('/', listarHorarios);

export default router;

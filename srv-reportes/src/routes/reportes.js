import {Router} from 'express';
import {auth} from '../middleware/auth.js';
import {reporte} from '../controllers/reportes.js';

const router=Router();
router.use(auth);
router.get('/factura/:facturaId',reporte('factura','facturaId'));
router.get('/consumos/:clienteId',reporte('consumos','clienteId'));
router.get('/pqrs',reporte('pqrs'));

export default router;

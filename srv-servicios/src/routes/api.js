import {Router} from 'express';
import {
  actualizarClienteHandler, actualizarConsumoHandler, actualizarPqrsHandler, actualizarServicioHandler,
  crearClienteHandler, crearConsumoHandler, crearFacturaHandler, crearPqrsHandler,
  crearServicioHandler, eliminarClienteHandler, eliminarConsumoHandler, eliminarServicioHandler,
  listarClientesHandler, listarConsumosHandler, listarFacturasHandler, listarPqrsHandler,
  listarServiciosHandler, obtenerClienteHandler, obtenerFacturaHandler, obtenerPqrsHandler,
  pagarFacturaHandler, responderPqrsHandler
} from '../controllers/servicios.js';

const router=Router();

router.get('/clientes',listarClientesHandler);
router.post('/clientes',crearClienteHandler);
router.get('/clientes/:id',obtenerClienteHandler);
router.put('/clientes/:id',actualizarClienteHandler);
router.delete('/clientes/:id',eliminarClienteHandler);

router.get('/servicios',listarServiciosHandler);
router.post('/servicios',crearServicioHandler);
router.put('/servicios/:id',actualizarServicioHandler);
router.delete('/servicios/:id',eliminarServicioHandler);

router.get('/consumos/servicio/:id',listarConsumosHandler);
router.post('/consumos',crearConsumoHandler);
router.put('/consumos/:id',actualizarConsumoHandler);
router.delete('/consumos/:id',eliminarConsumoHandler);

router.get('/facturas/cliente/:id',listarFacturasHandler);
router.get('/facturas/:id',obtenerFacturaHandler);
router.post('/facturas',crearFacturaHandler);
router.put('/facturas/:id/pagar',pagarFacturaHandler);

router.get('/pqrs',listarPqrsHandler);
router.get('/pqrs/:id',obtenerPqrsHandler);
router.post('/pqrs',crearPqrsHandler);
router.put('/pqrs/:id',actualizarPqrsHandler);
router.put('/pqrs/:id/responder',responderPqrsHandler);

export default router;

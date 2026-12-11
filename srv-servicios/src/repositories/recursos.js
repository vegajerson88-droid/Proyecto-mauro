import {sql} from '../config/db.js';

// Las consultas usan plantillas parametrizadas de postgres para no concatenar datos del usuario al SQL.

export const listarClientes=cuentaId=>sql`SELECT * FROM servicios_publicos.cliente WHERE cuenta_id=${cuentaId} AND estado=1 ORDER BY id`;
export const crearCliente=(cuentaId,datos)=>sql`INSERT INTO servicios_publicos.cliente(cuenta_id,nombre,documento,direccion,ciudad) VALUES(${cuentaId},${datos.nombre},${datos.documento},${datos.direccion},${datos.ciudad}) RETURNING *`;
export const buscarCliente=(id,cuentaId)=>sql`SELECT * FROM servicios_publicos.cliente WHERE id=${id} AND cuenta_id=${cuentaId} AND estado=1`;
export const listarServiciosCliente=id=>sql`SELECT * FROM servicios_publicos.servicio_contratado WHERE cliente_id=${id}`;
export const actualizarCliente=(id,cuentaId,datos)=>sql`UPDATE servicios_publicos.cliente SET nombre=COALESCE(${datos.nombre},nombre),documento=COALESCE(${datos.documento},documento),direccion=COALESCE(${datos.direccion},direccion),ciudad=COALESCE(${datos.ciudad},ciudad) WHERE id=${id} AND cuenta_id=${cuentaId} AND estado=1 RETURNING *`;
export const desactivarCliente=(id,cuentaId)=>sql`UPDATE servicios_publicos.cliente SET estado=0 WHERE id=${id} AND cuenta_id=${cuentaId} AND estado=1 RETURNING id`;

export const listarServicios=cuentaId=>sql`SELECT s.* FROM servicios_publicos.servicio_contratado s JOIN servicios_publicos.cliente c ON c.id=s.cliente_id WHERE c.cuenta_id=${cuentaId} ORDER BY s.id`;
export const buscarClienteActivo=(id,cuentaId)=>sql`SELECT id FROM servicios_publicos.cliente WHERE id=${id} AND cuenta_id=${cuentaId} AND estado=1`;
export const crearServicio=(clienteId,tipo)=>sql`INSERT INTO servicios_publicos.servicio_contratado(cliente_id,tipo) VALUES(${clienteId},${tipo}) RETURNING *`;
export const actualizarServicio=(id,cuentaId,tipo,estado)=>sql`UPDATE servicios_publicos.servicio_contratado s SET tipo=COALESCE(${tipo},s.tipo),estado=COALESCE(${estado},s.estado) FROM servicios_publicos.cliente c WHERE s.cliente_id=c.id AND s.id=${id} AND c.cuenta_id=${cuentaId} RETURNING s.*`;
export const servicioConFacturas=(id,cuentaId)=>sql`SELECT 1 FROM servicios_publicos.consumo co JOIN servicios_publicos.factura f ON f.consumo_id=co.id JOIN servicios_publicos.servicio_contratado s ON s.id=co.servicio_id JOIN servicios_publicos.cliente c ON c.id=s.cliente_id WHERE s.id=${id} AND c.cuenta_id=${cuentaId} LIMIT 1`;
export const servicioConConsumos=(id,cuentaId)=>sql`SELECT 1 FROM servicios_publicos.consumo co JOIN servicios_publicos.servicio_contratado s ON s.id=co.servicio_id JOIN servicios_publicos.cliente c ON c.id=s.cliente_id WHERE s.id=${id} AND c.cuenta_id=${cuentaId} LIMIT 1`;
export const desactivarServicio=(id,cuentaId)=>sql`UPDATE servicios_publicos.servicio_contratado s SET estado=0 FROM servicios_publicos.cliente c WHERE s.cliente_id=c.id AND s.id=${id} AND c.cuenta_id=${cuentaId} RETURNING s.id`;

export const listarConsumosServicio=(id,cuentaId)=>sql`SELECT co.* FROM servicios_publicos.consumo co JOIN servicios_publicos.servicio_contratado s ON s.id=co.servicio_id JOIN servicios_publicos.cliente c ON c.id=s.cliente_id WHERE s.id=${id} AND c.cuenta_id=${cuentaId} ORDER BY co.periodo`;
export const buscarServicioConsumo=(id,cuentaId)=>sql`SELECT s.id,c.ciudad FROM servicios_publicos.servicio_contratado s JOIN servicios_publicos.cliente c ON c.id=s.cliente_id WHERE s.id=${id} AND c.cuenta_id=${cuentaId} AND s.estado=1`;
export const crearConsumo=(datos,clima)=>sql`INSERT INTO servicios_publicos.consumo(servicio_id,periodo,fecha_lectura,cantidad,temperatura_prom,precipitacion_prom) VALUES(${datos.servicio_id},${datos.periodo},${datos.fecha_lectura},${datos.cantidad},${clima.temperatura_prom},${clima.precipitacion_prom}) RETURNING *`;
export const actualizarConsumo=(id,cuentaId,datos)=>sql`UPDATE servicios_publicos.consumo co SET cantidad=COALESCE(${datos.cantidad},co.cantidad),fecha_lectura=COALESCE(${datos.fecha_lectura},co.fecha_lectura) FROM servicios_publicos.servicio_contratado s JOIN servicios_publicos.cliente c ON c.id=s.cliente_id WHERE co.servicio_id=s.id AND co.id=${id} AND c.cuenta_id=${cuentaId} RETURNING co.*`;
export const eliminarConsumo=(id,cuentaId)=>sql`DELETE FROM servicios_publicos.consumo co USING servicios_publicos.servicio_contratado s,servicios_publicos.cliente c WHERE co.servicio_id=s.id AND s.cliente_id=c.id AND co.id=${id} AND c.cuenta_id=${cuentaId} AND NOT EXISTS(SELECT 1 FROM servicios_publicos.factura WHERE consumo_id=co.id) RETURNING co.id`;
export const buscarConsumoFacturable=(id,cuentaId)=>sql`SELECT co.id consumo_id,s.id servicio_id,s.tipo,c.id cliente_id,co.cantidad FROM servicios_publicos.consumo co JOIN servicios_publicos.servicio_contratado s ON s.id=co.servicio_id JOIN servicios_publicos.cliente c ON c.id=s.cliente_id WHERE co.id=${id} AND c.cuenta_id=${cuentaId}`;

export const listarFacturasCliente=(id,cuentaId)=>sql`SELECT f.* FROM servicios_publicos.factura f JOIN servicios_publicos.cliente c ON c.id=f.cliente_id WHERE c.id=${id} AND c.cuenta_id=${cuentaId} ORDER BY f.id DESC`;
export const buscarFactura=(id,cuentaId)=>sql`SELECT f.* FROM servicios_publicos.factura f JOIN servicios_publicos.cliente c ON c.id=f.cliente_id WHERE f.id=${id} AND c.cuenta_id=${cuentaId}`;
export const crearFactura=(datos,tarifa)=>sql`INSERT INTO servicios_publicos.factura(cliente_id,servicio_id,consumo_id,tarifa,valor_total) VALUES(${datos.cliente_id},${datos.servicio_id},${datos.consumo_id},${tarifa},${tarifa*datos.cantidad}) RETURNING *`;
export const pagarFactura=(id,cuentaId)=>sql`UPDATE servicios_publicos.factura f SET estado_pago='pagada' FROM servicios_publicos.cliente c WHERE f.cliente_id=c.id AND f.id=${id} AND c.cuenta_id=${cuentaId} RETURNING f.*`;

export const listarPqrs=cuentaId=>sql`SELECT p.* FROM servicios_publicos.pqrs p JOIN servicios_publicos.cliente c ON c.id=p.cliente_id WHERE c.cuenta_id=${cuentaId} ORDER BY p.id DESC`;
export const buscarPqrs=(id,cuentaId)=>sql`SELECT p.* FROM servicios_publicos.pqrs p JOIN servicios_publicos.cliente c ON c.id=p.cliente_id WHERE p.id=${id} AND c.cuenta_id=${cuentaId}`;
export const crearPqrs=(datos,cuentaId)=>sql`INSERT INTO servicios_publicos.pqrs(cliente_id,tipo,descripcion) SELECT id,${datos.tipo},${datos.descripcion} FROM servicios_publicos.cliente WHERE id=${datos.cliente_id} AND cuenta_id=${cuentaId} AND estado=1 RETURNING *`;
export const actualizarPqrs=(id,cuentaId,datos)=>sql`UPDATE servicios_publicos.pqrs p SET tipo=COALESCE(${datos.tipo},p.tipo),descripcion=COALESCE(${datos.descripcion},p.descripcion) FROM servicios_publicos.cliente c WHERE p.cliente_id=c.id AND p.id=${id} AND c.cuenta_id=${cuentaId} AND p.estado='abierta' RETURNING p.*`;
export const responderPqrs=(id,cuentaId,respuesta)=>sql`UPDATE servicios_publicos.pqrs p SET estado='respondida',respuesta=${respuesta} FROM servicios_publicos.cliente c WHERE p.cliente_id=c.id AND p.id=${id} AND c.cuenta_id=${cuentaId} RETURNING p.*`;

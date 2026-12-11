import {
  actualizarCliente, actualizarConsumo, actualizarPqrs, actualizarServicio, buscarCliente, buscarClienteActivo,
  buscarConsumoFacturable, buscarFactura, buscarPqrs, buscarServicioConsumo, crearCliente,
  crearConsumo, crearFactura, crearPqrs, crearServicio, desactivarCliente, desactivarServicio,
  eliminarConsumo, listarClientes, listarConsumosServicio, listarFacturasCliente, listarPqrs,
  listarServiciosCliente,
  listarServicios, pagarFactura, responderPqrs, servicioConConsumos, servicioConFacturas
} from '../repositories/recursos.js';
import {obtenerClima} from '../services/clima.js';
import {tarifaPorTipo} from '../services/tarifas.js';
import {Cliente} from '../models/Cliente.js';

// El id del JWT limita cada consulta a los datos de la cuenta autenticada.
const account=req=>Number(req.user.id);
const validId=value=>/^\d+$/.test(String(value))&&Number(value)>0;
const validDate=value=>{
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
  const parsed=new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.valueOf())&&parsed.toISOString().slice(0,10)===value;
};
const route=handler=>(req,res,next)=>Promise.resolve(handler(req,res)).catch(next);
const notFound=(res,message)=>res.status(404).json({error:message});

export const listarClientesHandler=route(async(req,res)=>res.json(await listarClientes(account(req))));
export const crearClienteHandler=route(async(req,res)=>{
  // El controlador valida la entrada HTTP; el repositorio ejecuta la escritura SQL.
  const {nombre,documento,direccion,ciudad}=req.body;
  if(![nombre,documento,direccion,ciudad].every(v=>typeof v==='string'&&v.trim()))return res.status(400).json({error:'Nombre, documento, dirección y ciudad son obligatorios'});
  if(nombre.trim().length>120||documento.trim().length>40||direccion.trim().length>200||ciudad.trim().length>100)return res.status(400).json({error:'Nombre, documento, dirección o ciudad supera su longitud máxima'});
  const model=new Cliente({nombre,documento,direccion,ciudad});
  const [cliente]=await crearCliente(account(req),{nombre:model.nombre,documento:model.documento,direccion:model.direccion,ciudad:model.ciudad});
  res.status(201).json(cliente);
});
export const obtenerClienteHandler=route(async(req,res)=>{
  if(!validId(req.params.id))return res.status(400).json({error:'Id inválido'});
  const [cliente]=await buscarCliente(req.params.id,account(req));
  if(!cliente)return notFound(res,'Cliente no encontrado');
  cliente.servicios=await listarServiciosCliente(cliente.id);
  res.json(cliente);
});
export const actualizarClienteHandler=route(async(req,res)=>{
  if(!validId(req.params.id))return res.status(400).json({error:'Id inválido'});
  const {nombre,documento,direccion,ciudad}=req.body;
  const updates={nombre,documento,direccion,ciudad};
  if(!Object.values(updates).some(value=>value!==undefined))return res.status(400).json({error:'Indica al menos un campo para actualizar'});
  if(Object.values(updates).some(value=>value!==undefined&&(typeof value!=='string'||!value.trim())))return res.status(400).json({error:'Los campos deben ser texto no vacío'});
  const limits={nombre:120,documento:40,direccion:200,ciudad:100};
  if(Object.entries(updates).some(([key,value])=>value!==undefined&&value.trim().length>limits[key]))return res.status(400).json({error:'Nombre, documento, dirección o ciudad supera su longitud máxima'});
  const [current]=await buscarCliente(req.params.id,account(req));
  if(!current)return notFound(res,'Cliente no encontrado');
  const model=new Cliente({...current,...updates});
  const [cliente]=await actualizarCliente(req.params.id,account(req),Object.fromEntries(Object.entries({nombre:model.nombre,documento:model.documento,direccion:model.direccion,ciudad:model.ciudad}).map(([key,value])=>[key,updates[key]===undefined?undefined:value])));
  if(!cliente)return notFound(res,'Cliente no encontrado');
  res.json(cliente);
});
export const eliminarClienteHandler=route(async(req,res)=>{
  if(!validId(req.params.id))return res.status(400).json({error:'Id inválido'});
  const [cliente]=await desactivarCliente(req.params.id,account(req));
  if(!cliente)return notFound(res,'Cliente no encontrado');
  res.status(204).end();
});

export const listarServiciosHandler=route(async(req,res)=>res.json(await listarServicios(account(req))));
export const crearServicioHandler=route(async(req,res)=>{
  const {cliente_id,tipo}=req.body;
  if(!validId(cliente_id)||!['Acueducto','Energía','Gas'].includes(tipo))return res.status(400).json({error:'cliente_id o tipo inválido'});
  const [cliente]=await buscarClienteActivo(cliente_id,account(req));
  if(!cliente)return notFound(res,'Cliente no encontrado');
  const [servicio]=await crearServicio(cliente_id,tipo);
  res.status(201).json(servicio);
});
export const actualizarServicioHandler=route(async(req,res)=>{
  if(!validId(req.params.id))return res.status(400).json({error:'Id inválido'});
  const {tipo,estado}=req.body;
  if(tipo!==undefined&&!['Acueducto','Energía','Gas'].includes(tipo))return res.status(400).json({error:'Tipo inválido'});
  if(estado!==undefined&&![0,1].includes(Number(estado)))return res.status(400).json({error:'Estado inválido'});
  if(tipo===undefined&&estado===undefined)return res.status(400).json({error:'Indica tipo o estado para actualizar'});
  const [servicio]=await actualizarServicio(req.params.id,account(req),tipo,estado===undefined?undefined:Number(estado));
  if(!servicio)return notFound(res,'Servicio no encontrado');
  res.json(servicio);
});
export const eliminarServicioHandler=route(async(req,res)=>{
  if(!validId(req.params.id))return res.status(400).json({error:'Id inválido'});
  if((await servicioConFacturas(req.params.id,account(req))).length)return res.status(409).json({error:'El servicio tiene facturas asociadas'});
  if((await servicioConConsumos(req.params.id,account(req))).length)return res.status(409).json({error:'El servicio tiene consumos asociados'});
  const [servicio]=await desactivarServicio(req.params.id,account(req));
  if(!servicio)return notFound(res,'Servicio no encontrado');
  res.status(204).end();
});

export const listarConsumosHandler=route(async(req,res)=>{
  if(!validId(req.params.id))return res.status(400).json({error:'Id inválido'});
  res.json(await listarConsumosServicio(req.params.id,account(req)));
});
export const crearConsumoHandler=route(async(req,res)=>{
  const {servicio_id,periodo,fecha_lectura,cantidad}=req.body;
  if(!validId(servicio_id)||!validDate(periodo)||Date.parse(`${periodo}T00:00:00Z`)>Date.now()||!validDate(fecha_lectura)||!Number.isFinite(Number(cantidad))||Number(cantidad)<=0||Date.parse(`${fecha_lectura}T00:00:00Z`)>Date.now())return res.status(400).json({error:'Datos de consumo inválidos'});
  const [servicio]=await buscarServicioConsumo(servicio_id,account(req));
  if(!servicio)return notFound(res,'Servicio no encontrado');
  const clima=await obtenerClima(servicio.ciudad,periodo);
  const [consumo]=await crearConsumo({servicio_id,periodo,fecha_lectura,cantidad},clima);
  res.status(201).json(consumo);
});
export const actualizarConsumoHandler=route(async(req,res)=>{
  if(!validId(req.params.id))return res.status(400).json({error:'Id inválido'});
  const {cantidad,fecha_lectura}=req.body;
  if(cantidad===undefined&&fecha_lectura===undefined)return res.status(400).json({error:'Indica cantidad o fecha de lectura para actualizar'});
  if(cantidad!==undefined&&(!Number.isFinite(Number(cantidad))||Number(cantidad)<=0))return res.status(400).json({error:'Cantidad inválida'});
  if(fecha_lectura!==undefined&&(!validDate(fecha_lectura)||Date.parse(`${fecha_lectura}T00:00:00Z`)>Date.now()))return res.status(400).json({error:'Fecha de lectura inválida'});
  const [consumo]=await actualizarConsumo(req.params.id,account(req),{cantidad,fecha_lectura});
  if(!consumo)return notFound(res,'Consumo no encontrado');
  res.json(consumo);
});
export const eliminarConsumoHandler=route(async(req,res)=>{
  if(!validId(req.params.id))return res.status(400).json({error:'Id inválido'});
  const [consumo]=await eliminarConsumo(req.params.id,account(req));
  if(!consumo)return res.status(409).json({error:'Consumo inexistente o asociado a factura'});
  res.status(204).end();
});

export const listarFacturasHandler=route(async(req,res)=>{
  if(!validId(req.params.id))return res.status(400).json({error:'Id inválido'});
  res.json(await listarFacturasCliente(req.params.id,account(req)));
});
export const obtenerFacturaHandler=route(async(req,res)=>{
  if(!validId(req.params.id))return res.status(400).json({error:'Id inválido'});
  const [factura]=await buscarFactura(req.params.id,account(req));
  if(!factura)return notFound(res,'Factura no encontrada');
  res.json(factura);
});
export const crearFacturaHandler=route(async(req,res)=>{
  const {consumo_id}=req.body;
  if(!validId(consumo_id))return res.status(400).json({error:'consumo_id inválido'});
  const [consumo]=await buscarConsumoFacturable(consumo_id,account(req));
  if(!consumo)return notFound(res,'Consumo no encontrado');
  const tarifa=tarifaPorTipo(consumo.tipo);
  const [factura]=await crearFactura(consumo,tarifa);
  res.status(201).json(factura);
});
export const pagarFacturaHandler=route(async(req,res)=>{
  if(!validId(req.params.id))return res.status(400).json({error:'Id inválido'});
  const [factura]=await pagarFactura(req.params.id,account(req));
  if(!factura)return notFound(res,'Factura no encontrada');
  res.json(factura);
});

export const listarPqrsHandler=route(async(req,res)=>res.json(await listarPqrs(account(req))));
export const obtenerPqrsHandler=route(async(req,res)=>{
  if(!validId(req.params.id))return res.status(400).json({error:'Id inválido'});
  const [pqrs]=await buscarPqrs(req.params.id,account(req));
  if(!pqrs)return notFound(res,'PQRS no encontrada');
  res.json(pqrs);
});
export const crearPqrsHandler=route(async(req,res)=>{
  const {cliente_id,tipo,descripcion}=req.body;
  if(!validId(cliente_id)||!['peticion','queja','reclamo','sugerencia'].includes(tipo)||typeof descripcion!=='string'||!descripcion.trim()||descripcion.length>2000)return res.status(400).json({error:'Datos PQRS inválidos'});
  const [pqrs]=await crearPqrs({cliente_id,tipo,descripcion:descripcion.trim()},account(req));
  if(!pqrs)return notFound(res,'Cliente no encontrado');
  res.status(201).json(pqrs);
});
export const actualizarPqrsHandler=route(async(req,res)=>{
  if(!validId(req.params.id))return res.status(400).json({error:'Id inválido'});
  const {tipo,descripcion}=req.body;
  if(tipo===undefined&&descripcion===undefined)return res.status(400).json({error:'Indica tipo o descripción para actualizar'});
  if(tipo!==undefined&&!['peticion','queja','reclamo','sugerencia'].includes(tipo))return res.status(400).json({error:'Tipo PQRS inválido'});
  if(descripcion!==undefined&&(typeof descripcion!=='string'||!descripcion.trim()||descripcion.length>2000))return res.status(400).json({error:'Descripción obligatoria (máximo 2000 caracteres)'});
  const [pqrs]=await actualizarPqrs(req.params.id,account(req),{tipo,descripcion:descripcion?.trim()});
  if(!pqrs)return notFound(res,'PQRS no encontrada o ya respondida');
  res.json(pqrs);
});
export const responderPqrsHandler=route(async(req,res)=>{
  if(!validId(req.params.id))return res.status(400).json({error:'Id inválido'});
  const {respuesta}=req.body;
  if(typeof respuesta!=='string'||!respuesta.trim()||respuesta.length>2000)return res.status(400).json({error:'Respuesta obligatoria (máximo 2000 caracteres)'});
  const [pqrs]=await responderPqrs(req.params.id,account(req),respuesta.trim());
  if(!pqrs)return notFound(res,'PQRS no encontrada');
  res.json(pqrs);
});

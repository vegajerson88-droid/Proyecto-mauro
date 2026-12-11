import PDFDocument from 'pdfkit';
import {sugerir} from './ia.js';
async function getData(path,token){
  let response;
  try{response=await fetch(`${process.env.SERVICIOS_API_URL||'http://localhost:3000'}${path}`,{headers:{authorization:token},signal:AbortSignal.timeout(10000)});}
  catch(error){throw Object.assign(new Error('El servicio de datos no responde'),{status:503,cause:error});}
  if(!response.ok){const error=Error(response.status===404?'Registro no encontrado':'El servicio de datos no está disponible');error.status=[400,401,404].includes(response.status)?response.status:response.status===503?503:502;throw error;}
  return response.json();
}
function makePdf(title,rows,advice,user){return new Promise((resolve,reject)=>{const doc=new PDFDocument({size:'A4',margin:48,bufferPages:true});const chunks=[];doc.on('data',c=>chunks.push(c));doc.on('end',()=>resolve(Buffer.concat(chunks)));doc.on('error',reject);doc.font('Helvetica-Bold').fontSize(20).text(title);doc.moveDown(.5);doc.font('Helvetica').fontSize(10).text(`Generado: ${new Date().toLocaleString('es-CO')}\nSolicitado por: ${user.correo||'usuario'}`);doc.moveDown();if(!rows.length)doc.text('Sin registros');else rows.forEach((row,i)=>{doc.font('Helvetica-Bold').text(`Registro ${i+1}`);doc.font('Helvetica').text(JSON.stringify(row,null,2));doc.moveDown(.5);if(doc.y>690)doc.addPage();});doc.moveDown();doc.font('Helvetica-Bold').text('Sugerido por IA – requiere revisión humana');doc.font('Helvetica').text(advice,{width:495});const range=doc.bufferedPageRange();for(let i=0;i<range.count;i++){doc.switchToPage(i);doc.fontSize(9).text(`Página ${i+1} de ${range.count}`,48,760,{width:495,align:'center'});}doc.end();});}
// Cada fábrica reúne los datos y el texto guía propios de un tipo de reporte.
const factories={
  factura:async(id,token)=>{const rows=[await getData(`/api/facturas/${encodeURIComponent(id)}`,token)];return {title:`Factura ${id}`,rows,prompt:`Resume esta factura y explica su valor sin inventar datos: ${JSON.stringify(rows)}`};},
  consumos:async(id,token)=>{const c=await getData(`/api/clientes/${encodeURIComponent(id)}`,token);const rows=(await Promise.all((c.servicios||[]).map(s=>getData(`/api/consumos/servicio/${s.id}`,token)))).flat();return {title:`Historial de consumos del cliente ${id}`,rows,prompt:`Indica tendencia de consumo y recomendación de ahorro teniendo en cuenta clima: ${JSON.stringify(rows)}`};},
  pqrs:async(_id,token)=>{const rows=(await getData('/api/pqrs',token)).filter(p=>p.estado==='abierta');return {title:'PQRS abiertas',rows,prompt:`Redacta un borrador de respuesta para revisión humana basado en estas PQRS; no cambies su estado: ${JSON.stringify(rows)}`};}
};
export function crearGenerador(tipo){const factory=factories[tipo];if(!factory)throw Object.assign(new Error('Tipo de reporte inválido'),{status:400});return factory;}
// Facade: coordina datos, recomendación de IA y documento PDF en una sola operación.
export async function generar(tipo,id,token,user){const contexto=await crearGenerador(tipo)(id,token);const advice=await sugerir(contexto.prompt);return makePdf(contexto.title,contexto.rows,advice,user);}

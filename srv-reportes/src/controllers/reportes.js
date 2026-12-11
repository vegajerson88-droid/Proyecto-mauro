import {generar} from '../services/reportes.js';

export const reporte=(tipo,idFromParams)=>async(req,res,next)=>{
  try{
    const body=await generar(tipo,idFromParams?req.params[idFromParams]:undefined,req.headers.authorization,req.user);
    const id=idFromParams?req.params[idFromParams]:'general';
    res.set({
      'Content-Type':'application/pdf',
      'Content-Disposition':`attachment; filename="reporte_${tipo}_${id}.pdf"`
    });
    res.send(body);
  }catch(error){next(error);}
};

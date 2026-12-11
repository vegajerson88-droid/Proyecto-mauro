import 'dotenv/config';
import express from 'express';
import {sql} from './config/db.js';
import {verificarToken} from './middleware/verificarToken.js';
import {errors} from './middleware/errors.js';
import api from './routes/api.js';

const app=express();
app.use((req,res,next)=>{
  const origin=process.env.APP_ORIGIN||'http://localhost:5173';
  res.setHeader('Access-Control-Allow-Origin',origin);
  res.setHeader('Vary','Origin');
  res.setHeader('Access-Control-Allow-Headers','Authorization,Content-Type');
  res.setHeader('Access-Control-Allow-Methods','GET,POST,PUT,DELETE,OPTIONS');
  if(req.method==='OPTIONS')return res.sendStatus(204);
  next();
});
app.use(express.json({limit:'64kb'}));
app.get('/',(req,res)=>res.send('servicio activo'));
app.use('/api',(req,res,next)=>sql?next():res.status(503).json({error:'Base de datos no configurada'}),verificarToken,api);
app.use((req,res)=>res.status(404).json({error:'Ruta no encontrada'}));
app.use(errors);

const port=process.env.PORT||3000;
app.listen(port,()=>console.log(`servicios listo en ${port}`));

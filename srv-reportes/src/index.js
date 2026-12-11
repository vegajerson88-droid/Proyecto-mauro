import 'dotenv/config';
import express from 'express';
import reportRoutes from './routes/reportes.js';

const app=express();
app.use((req,res,next)=>{
  const origin=process.env.APP_ORIGIN||'http://localhost:5173';
  res.setHeader('Access-Control-Allow-Origin',origin);
  res.setHeader('Vary','Origin');
  res.setHeader('Access-Control-Allow-Headers','Authorization,Content-Type');
  res.setHeader('Access-Control-Allow-Methods','GET,OPTIONS');
  if(req.method==='OPTIONS')return res.sendStatus(204);
  next();
});
app.get('/',(req,res)=>res.send('servicio activo'));
app.use('/api/reportes',reportRoutes);
app.use((error,req,res,next)=>{
  console.error(error);
  if(res.headersSent)return next(error);
  res.status(error.status||500).json({error:error.status?error.message:'Error interno'});
});

const port=process.env.PORT||3002;
// Render enruta el tráfico al puerto PORT sobre todas las interfaces de red.
app.listen(port,'0.0.0.0',()=>console.log(`reportes listo en ${port}`));

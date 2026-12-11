import jwt from 'jsonwebtoken';
export function verificarToken(req,res,next){try{const h=req.headers.authorization||'';if(!h.startsWith('Bearer '))return res.status(401).json({error:'Token requerido'});req.user=jwt.verify(h.slice(7),process.env.JWT_SECRET,{algorithms:['HS256']});next();}catch{return res.status(401).json({error:'Token inválido o vencido'});}}

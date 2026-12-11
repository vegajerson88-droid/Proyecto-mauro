import {randomBytes,randomUUID} from 'node:crypto';
import jwt from 'jsonwebtoken';
import {
  consumeOauthState, consumeOneTimeCode, createOauthState, createOneTimeCode,
  findAccount, isDatabaseConfigured, upsertAccount
} from '../repositories/auth.js';

// Adapta controladores async a Express para que los errores lleguen al middleware común.
const route=handler=>(req,res,next)=>Promise.resolve(handler(req,res)).catch(next);
const fetchGoogle=async(url,options)=>{
  try{return await fetch(url,{...options,signal:AbortSignal.timeout(10000)});}
  catch(error){throw Object.assign(new Error('No fue posible conectar con Google'),{status:502,cause:error});}
};
export const needDb=(req,res,next)=>isDatabaseConfigured()?next():res.status(503).json({error:'Base de datos no configurada'});

export const startGoogleLogin=route(async(req,res)=>{
  // El state aleatorio se guarda en la base de datos y se valida en el callback para evitar CSRF.
  const state=randomBytes(32).toString('hex');
  await createOauthState(state);
  const url=new URL('https://accounts.google.com/o/oauth2/v2/auth');
  for(const [key,value] of Object.entries({
    client_id:process.env.GOOGLE_CLIENT_ID,
    redirect_uri:process.env.GOOGLE_CALLBACK_URL,
    response_type:'code',
    scope:'openid email profile',
    state,
    prompt:'select_account'
  }))url.searchParams.set(key,value);
  res.redirect(url.toString());
});

export const googleCallback=route(async(req,res)=>{
  const {state,code,error}=req.query;
  if(error)return res.status(400).send('Inicio de sesión cancelado.');
  // Consumir el state también lo invalida: no puede reutilizarse después de este callback.
  const states=await consumeOauthState(String(state||''));
  if(!states.length)return res.status(401).send('State inválido o vencido.');
  if(!code)return res.status(400).send('Falta el código de Google.');
  const tokenResponse=await fetchGoogle('https://oauth2.googleapis.com/token',{
    method:'POST',
    headers:{'content-type':'application/x-www-form-urlencoded'},
    body:new URLSearchParams({
      code:String(code),
      client_id:process.env.GOOGLE_CLIENT_ID,
      client_secret:process.env.GOOGLE_CLIENT_SECRET,
      redirect_uri:process.env.GOOGLE_CALLBACK_URL,
      grant_type:'authorization_code'
    })
  });
  if(!tokenResponse.ok)throw Object.assign(new Error('No fue posible validar Google'),{status:502});
  const tokens=await tokenResponse.json();
  const profileResponse=await fetchGoogle('https://www.googleapis.com/oauth2/v3/userinfo',{
    headers:{authorization:`Bearer ${tokens.access_token}`}
  });
  if(!profileResponse.ok)throw Object.assign(new Error('No fue posible obtener el perfil de Google'),{status:502});
  const profile=await profileResponse.json();
  if(!profile.email||!profile.email_verified)return res.status(401).send('Google no entregó un correo verificado.');
  const [account]=await upsertAccount(profile.email,profile.name||profile.email,profile.sub);
  const oneTimeCode=randomUUID();
  await createOneTimeCode(oneTimeCode,account.id);
  const target=new URL(process.env.APP_REDIRECT_URL);
  target.searchParams.set('codigo',oneTimeCode);
  res.redirect(target.toString());
});

export const exchangeOAuthCode=route(async(req,res)=>{
  // El frontend canjea el código temporal por un JWT mediante POST; el código solo sirve una vez.
  const code=String(req.body?.codigo||'');
  const rows=await consumeOneTimeCode(code);
  if(!rows.length)return res.status(401).json({error:'Código inválido, usado o vencido'});
  const [account]=await findAccount(rows[0].cuenta_id);
  if(!account)return res.status(401).json({error:'Cuenta no encontrada'});
  res.json({
    token:jwt.sign({id:account.id,correo:account.correo},process.env.JWT_SECRET,{algorithm:'HS256',expiresIn:process.env.JWT_EXPIRES_IN||'1h'}),
    cuenta:account
  });
});

export const oauthResult=(req,res)=>res.type('text').send(`Código recibido: ${String(req.query.codigo||'')}`);
export const profile=(req,res)=>res.json({id:req.user.id,correo:req.user.correo});

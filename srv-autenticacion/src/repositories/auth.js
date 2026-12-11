import {sql} from '../config/db.js';

export const isDatabaseConfigured=()=>Boolean(sql);
export const createOauthState=async state=>{await sql`DELETE FROM authentication.oauth_state WHERE expira_en<=now()`;return sql`INSERT INTO authentication.oauth_state(state,expira_en) VALUES(${state},now()+interval '10 minutes')`;};
export const consumeOauthState=state=>sql`DELETE FROM authentication.oauth_state WHERE state=${state} AND expira_en>now() RETURNING state`;
export const upsertAccount=(email,name,googleId)=>sql`INSERT INTO authentication.cuenta(correo,nombre,google_id) VALUES(${email},${name},${googleId}) ON CONFLICT(correo) DO UPDATE SET nombre=excluded.nombre,google_id=excluded.google_id RETURNING id`;
export const createOneTimeCode=async(code,accountId)=>{await sql`DELETE FROM authentication.codigo_un_solo_uso WHERE expira_en<=now() OR usado=true`;return sql`INSERT INTO authentication.codigo_un_solo_uso(codigo,cuenta_id,expira_en) VALUES(${code},${accountId},now()+interval '5 minutes')`;};
export const consumeOneTimeCode=code=>sql`UPDATE authentication.codigo_un_solo_uso SET usado=true WHERE codigo=${code} AND usado=false AND expira_en>now() RETURNING cuenta_id`;
export const findAccount=id=>sql`SELECT id,correo,nombre FROM authentication.cuenta WHERE id=${id}`;

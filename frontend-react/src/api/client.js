// Estas direcciones son públicas; Vite permite sustituirlas con variables VITE_* por entorno.
const urls={
  auth:import.meta.env.VITE_AUTH_URL||'https://srv-autenticacion-bs24.onrender.com',
  servicios:import.meta.env.VITE_SERVICIOS_URL||'https://srv-servicios.onrender.com',
  reportes:import.meta.env.VITE_REPORTES_URL||'https://srv-reportes-8i5y.onrender.com'
};
// Centraliza llamadas HTTP y envía el JWT en Authorization, nunca en la URL.
export async function api(service,path,{token,...opts}={}){const r=await fetch(`${urls[service]}${path}`,{...opts,headers:{...(opts.body?{'content-type':'application/json'}:{}),...(token?{authorization:`Bearer ${token}`}:{}) ,...opts.headers}});if(!r.ok){let e;try{e=(await r.json()).error}catch{}throw Error(e||`Error de conexión (${r.status})`);}if(r.status===204)return null;return r;}
export {urls};

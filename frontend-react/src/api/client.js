const urls={auth:import.meta.env.VITE_AUTH_URL,servicios:import.meta.env.VITE_SERVICIOS_URL,reportes:import.meta.env.VITE_REPORTES_URL};
export async function api(service,path,{token,...opts}={}){const r=await fetch(`${urls[service]}${path}`,{...opts,headers:{...(opts.body?{'content-type':'application/json'}:{}),...(token?{authorization:`Bearer ${token}`}:{}) ,...opts.headers}});if(!r.ok){let e;try{e=(await r.json()).error}catch{}throw Error(e||`Error de conexión (${r.status})`);}if(r.status===204)return null;return r;}
export {urls};

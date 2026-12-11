let failures=0,openUntil=0;
// Decorator de reintentos con interruptor temporal para evitar insistir en una API caída.
export async function withRetry(fn,attempts=3){
  if(Date.now()<openUntil)throw Object.assign(new Error('Circuito Open-Meteo temporalmente abierto'),{status:503});
  let last;for(let i=0;i<attempts;i++){try{const value=await fn();failures=0;openUntil=0;return value;}catch(e){last=e;if(i+1<attempts)await new Promise(r=>setTimeout(r,200*2**i));}}
  failures++;if(failures>=2)openUntil=Date.now()+30_000;throw last;
}

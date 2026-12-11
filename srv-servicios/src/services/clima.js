import {withRetry} from '../utils/retry.js';
const json=async url=>withRetry(async()=>{const response=await fetch(url,{signal:AbortSignal.timeout(8000)});if(!response.ok)throw new Error(`Open-Meteo ${response.status}`);return response.json();});
const dateString=date=>date.toISOString().slice(0,10);
export async function obtenerClima(ciudad,periodo){
  try{
    // Selecciona pronóstico o archivo histórico según el mes y limita la consulta al día actual.
    const monthStart=new Date(`${periodo.slice(0,7)}-01T00:00:00Z`);
    const monthEnd=new Date(Date.UTC(monthStart.getUTCFullYear(),monthStart.getUTCMonth()+1,0));
    const today=new Date();today.setUTCHours(0,0,0,0);
    const end=monthEnd>today?today:monthEnd;
    if(monthStart>end)throw new Error('El periodo de consumo todavía no comienza');

    const geocoding=new URL(process.env.CLIMA_GEOCODING_URL||'https://geocoding-api.open-meteo.com/v1/search');
    geocoding.search=new URLSearchParams({name:ciudad,count:'1',language:'es',countryCode:'CO',format:'json'});
    const location=(await json(geocoding)).results?.[0];
    if(!location)throw new Error(`Open-Meteo no encontró la ciudad ${ciudad}`);

    const recentStart=new Date(today);recentStart.setUTCDate(today.getUTCDate()-90);
    const isRecent=monthStart>=recentStart;
    const base=isRecent
      ?(process.env.CLIMA_API_BASE_URL||'https://api.open-meteo.com/v1/forecast')
      :(process.env.CLIMA_ARCHIVE_API_URL||'https://archive-api.open-meteo.com/v1/archive');
    const u=new URL(base);
    Object.entries({latitude:location.latitude,longitude:location.longitude,daily:'temperature_2m_mean,precipitation_sum',timezone:'auto'}).forEach(([k,v])=>u.searchParams.set(k,v));
    if(isRecent){
      const daysBack=Math.ceil((today-monthStart)/86_400_000);
      u.searchParams.set('past_days',String(Math.min(92,daysBack)));
      u.searchParams.set('forecast_days','1');
    }else{
      u.searchParams.set('start_date',dateString(monthStart));
      u.searchParams.set('end_date',dateString(end));
    }
    const daily=(await json(u)).daily;
    const dates=daily?.time||[];
    const temperatures=daily?.temperature_2m_mean||[];
    const precipitation=daily?.precipitation_sum||[];
    const selected=dates.map((date,i)=>({date,temp:temperatures[i],rain:precipitation[i]}))
      .filter(row=>row.date>=dateString(monthStart)&&row.date<=dateString(end));
    const average=values=>{const present=values.filter(Number.isFinite);return present.length?present.reduce((sum,value)=>sum+value,0)/present.length:null;};
    // El adaptador entrega el mismo formato interno aunque cambie el endpoint externo usado.
    return {
      temperatura_prom:average(selected.map(row=>row.temp)),
      precipitacion_prom:average(selected.map(row=>row.rain))
    };
  }catch(error){
    console.error(`Fallo Open-Meteo para ${ciudad} (${periodo}):`,error.message);
    // El consumo sigue registrándose aunque Open-Meteo no responda; el clima queda sin dato.
    return {temperatura_prom:null,precipitacion_prom:null};
  }
}

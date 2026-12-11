import {useEffect,useState} from 'react';
import {api,urls} from '../api/client.js';
import {useAuth} from '../context/AuthContext.jsx';

const emptyClient={nombre:'',documento:'',direccion:'',ciudad:''};
const emptyService={cliente_id:'',tipo:'Acueducto'};
const emptyUsage={servicio_id:'',periodo:'',fecha_lectura:'',cantidad:''};
const emptyTicket={cliente_id:'',tipo:'peticion',descripcion:''};

export default function App(){
  const {token,exchange,logout}=useAuth();
  const [clients,setClients]=useState([]);
  const [services,setServices]=useState([]);
  const [consumptions,setConsumptions]=useState([]);
  const [pqrs,setPqrs]=useState([]);
  const [invoices,setInvoices]=useState([]);
  const [error,setError]=useState('');
  const [notice,setNotice]=useState('');
  const [editing,setEditing]=useState(null);
  const [client,setClient]=useState(emptyClient);
  const [service,setService]=useState(emptyService);
  const [usage,setUsage]=useState(emptyUsage);
  const [ticket,setTicket]=useState(emptyTicket);
  const [replies,setReplies]=useState({});

  // Google vuelve con un código temporal; el contexto lo canjea y limpia el parámetro de la URL.
  useEffect(()=>{
    const code=new URLSearchParams(location.search).get('codigo');
    if(code)exchange(code).then(()=>history.replaceState({},'',location.pathname)).catch(e=>setError(e.message));
  },[]);

  // Carga las listas principales y luego agrupa consumos y facturas para mostrarlos en pantalla.
  async function refresh(){
    const get=async path=>(await api('servicios',path,{token})).json();
    try{
      const [nextClients,nextServices,nextPqrs]=await Promise.all([
        get('/api/clientes'),get('/api/servicios'),get('/api/pqrs')
      ]);
      const [usageGroups,billGroups]=await Promise.all([
        Promise.all(nextServices.map(s=>get(`/api/consumos/servicio/${s.id}`))),
        Promise.all(nextClients.map(c=>get(`/api/facturas/cliente/${c.id}`)))
      ]);
      setClients(nextClients);
      setServices(nextServices);
      setPqrs(nextPqrs);
      setConsumptions(usageGroups.flat());
      setInvoices(billGroups.flat());
    }catch(e){setError(e.message);}
  }

  useEffect(()=>{if(token)refresh();},[token]);

  function cancelEdit(){
    setEditing(null);
    setClient(emptyClient);
    setService(emptyService);
    setUsage(emptyUsage);
    setTicket(emptyTicket);
  }

  // Comparte la lógica de alta y edición para refrescar datos y mostrar un resultado consistente.
  async function save(resource,path,data,reset){
    try{
      const isEditing=editing?.resource===resource;
      const endpoint=isEditing?`${path}/${editing.id}`:path;
      await api('servicios',endpoint,{token,method:isEditing?'PUT':'POST',body:JSON.stringify(data)});
      cancelEdit();
      reset?.();
      await refresh();
      setError('');
      setNotice(isEditing?'Cambios guardados correctamente.':'Registro guardado correctamente.');
    }catch(e){setError(e.message);}
  }

  function beginEdit(resource,row){
    setEditing({resource,id:row.id});
    if(resource==='cliente')setClient({nombre:row.nombre,documento:row.documento,direccion:row.direccion,ciudad:row.ciudad});
    if(resource==='servicio')setService({cliente_id:String(row.cliente_id),tipo:row.tipo,estado:Number(row.estado)});
    if(resource==='consumo')setUsage({servicio_id:String(row.servicio_id),periodo:row.periodo?.slice(0,10)||'',fecha_lectura:row.fecha_lectura?.slice(0,10)||'',cantidad:String(row.cantidad)});
    if(resource==='pqrs')setTicket({cliente_id:String(row.cliente_id),tipo:row.tipo,descripcion:row.descripcion});
    setError('');
    setNotice('');
  }

  async function remove(path,id){
    try{
      await api('servicios',`${path}/${id}`,{token,method:'DELETE'});
      if(editing?.id===id)cancelEdit();
      await refresh();
      setError('');
      setNotice('Registro eliminado o desactivado.');
    }catch(e){setError(e.message);}
  }

  // Solicita el PDF con el JWT y lo descarga como archivo desde el navegador.
  async function download(path){
    try{
      const response=await api('reportes',path,{token});
      const objectUrl=URL.createObjectURL(await response.blob());
      const link=document.createElement('a');
      link.href=objectUrl;
      link.download='reporte.pdf';
      link.click();
      URL.revokeObjectURL(objectUrl);
    }catch(e){setError(e.message);}
  }

  async function respond(row){
    try{
      await api('servicios',`/api/pqrs/${row.id}/responder`,{token,method:'PUT',body:JSON.stringify({respuesta:replies[row.id]||''})});
      setReplies({...replies,[row.id]:''});
      await refresh();
      setError('');
      setNotice(`PQRS #${row.id} respondida.`);
    }catch(e){setError(e.message);}
  }

  return <main>
    <header><h1>Servicios públicos</h1>{token&&<button onClick={logout}>Cerrar sesión</button>}</header>
    {error&&<p className="error" role="alert">{error}</p>}
    {notice&&<p role="status">{notice}</p>}
    {!token?<section><p>Inicia sesión con tu cuenta Google para gestionar tus clientes.</p><a className="button" href={`${urls.auth}/api/auth/google`}>Iniciar sesión con Google</a></section>:<>
      <section>
        <h2>Clientes</h2>
        <form onSubmit={e=>{e.preventDefault();save('cliente','/api/clientes',client,()=>setClient(emptyClient));}}>
          {Object.keys(client).map(key=><input key={key} placeholder={key} value={client[key]} onChange={e=>setClient({...client,[key]:e.target.value})} required/>)}
          <button>{editing?.resource==='cliente'?'Guardar cambios':'Crear cliente'}</button>
          {editing?.resource==='cliente'&&<button type="button" onClick={cancelEdit}>Cancelar</button>}
        </form>
        <ul>{clients.map(row=><li key={row.id}>{row.nombre} · {row.documento} · {row.ciudad}
          <button onClick={()=>beginEdit('cliente',row)}>Editar</button>
          <button onClick={()=>remove('/api/clientes',row.id)}>Desactivar</button>
        </li>)}</ul>
      </section>

      <section>
        <h2>Servicios contratados</h2>
        <form onSubmit={e=>{e.preventDefault();save('servicio','/api/servicios',service,()=>setService(emptyService));}}>
          <select required disabled={editing?.resource==='servicio'} value={service.cliente_id} onChange={e=>setService({...service,cliente_id:e.target.value})}>
            <option value="">Selecciona cliente</option>{clients.map(row=><option key={row.id} value={row.id}>{row.nombre}</option>)}
          </select>
          <select value={service.tipo} onChange={e=>setService({...service,tipo:e.target.value})}>
            <option>Acueducto</option><option>Energía</option><option>Gas</option>
          </select>
          {editing?.resource==='servicio'&&<select value={service.estado} onChange={e=>setService({...service,estado:Number(e.target.value)})}><option value={1}>Activo</option><option value={0}>Inactivo</option></select>}
          <button>{editing?.resource==='servicio'?'Guardar cambios':'Contratar'}</button>
          {editing?.resource==='servicio'&&<button type="button" onClick={cancelEdit}>Cancelar</button>}
        </form>
        <ul>{services.map(row=><li key={row.id}>#{row.id} · {row.tipo} · cliente {row.cliente_id} · {row.estado?'Activo':'Inactivo'}
          <button onClick={()=>beginEdit('servicio',row)}>Editar</button>
          {row.estado===1&&<button onClick={()=>remove('/api/servicios',row.id)}>Desactivar</button>}
        </li>)}</ul>
      </section>

      <section>
        <h2>Consumos</h2>
        <form onSubmit={e=>{e.preventDefault();save('consumo','/api/consumos',usage,()=>setUsage(emptyUsage));}}>
          <select required disabled={editing?.resource==='consumo'} value={usage.servicio_id} onChange={e=>setUsage({...usage,servicio_id:e.target.value})}>
            <option value="">Servicio</option>{services.filter(row=>row.estado).map(row=><option key={row.id} value={row.id}>#{row.id} {row.tipo}</option>)}
          </select>
          <input type="date" aria-label="Periodo" value={usage.periodo} onChange={e=>setUsage({...usage,periodo:e.target.value})} required disabled={editing?.resource==='consumo'}/>
          <input type="date" aria-label="Fecha de lectura" value={usage.fecha_lectura} onChange={e=>setUsage({...usage,fecha_lectura:e.target.value})} required/>
          <input type="number" min="0.001" step="any" placeholder="Cantidad" value={usage.cantidad} onChange={e=>setUsage({...usage,cantidad:e.target.value})} required/>
          <button>{editing?.resource==='consumo'?'Guardar cambios':'Guardar consumo y clima'}</button>
          {editing?.resource==='consumo'&&<button type="button" onClick={cancelEdit}>Cancelar</button>}
        </form>
        {editing?.resource!=='consumo'&&<p>La respuesta muestra temperatura y precipitación obtenidas por Open-Meteo.</p>}
        <ul>{consumptions.map(row=><li key={row.id}>Consumo #{row.id} · servicio {row.servicio_id} · {row.periodo?.slice(0,10)} · {row.cantidad}
          <button onClick={()=>beginEdit('consumo',row)}>Editar</button>
          <button onClick={()=>remove('/api/consumos',row.id)}>Eliminar</button>
        </li>)}</ul>
      </section>

      <section>
        <h2>Facturas</h2>
        <p>ID de consumo <input id="consumoId" type="number" min="1"/></p>
        <button onClick={async()=>{try{await api('servicios','/api/facturas',{token,method:'POST',body:JSON.stringify({consumo_id:document.querySelector('#consumoId').value})});setNotice('Factura creada.');await refresh();}catch(e){setError(e.message);}}}>Generar factura</button>
        <ul>{invoices.map(row=><li key={row.id}>Factura #{row.id} · ${row.valor_total} · {row.estado_pago}
          <button onClick={()=>download(`/api/reportes/factura/${row.id}`)}>PDF</button>
          {row.estado_pago!=='pagada'&&<button onClick={async()=>{try{await api('servicios',`/api/facturas/${row.id}/pagar`,{token,method:'PUT'});await refresh();setNotice(`Factura #${row.id} pagada.`);}catch(e){setError(e.message);}}}>Pagar</button>}
        </li>)}</ul>
      </section>

      <section>
        <h2>PQRS</h2>
        <form onSubmit={e=>{e.preventDefault();save('pqrs','/api/pqrs',ticket,()=>setTicket(emptyTicket));}}>
          <select required disabled={editing?.resource==='pqrs'} value={ticket.cliente_id} onChange={e=>setTicket({...ticket,cliente_id:e.target.value})}>
            <option value="">Cliente</option>{clients.map(row=><option key={row.id} value={row.id}>{row.nombre}</option>)}
          </select>
          <select value={ticket.tipo} onChange={e=>setTicket({...ticket,tipo:e.target.value})}>
            <option value="peticion">Petición</option><option value="queja">Queja</option><option value="reclamo">Reclamo</option><option value="sugerencia">Sugerencia</option>
          </select>
          <input placeholder="Descripción" value={ticket.descripcion} onChange={e=>setTicket({...ticket,descripcion:e.target.value})} required/>
          <button>{editing?.resource==='pqrs'?'Guardar cambios':'Crear PQRS'}</button>
          {editing?.resource==='pqrs'&&<button type="button" onClick={cancelEdit}>Cancelar</button>}
        </form>
        <ul>{pqrs.map(row=><li key={row.id}>#{row.id} · {row.tipo} · {row.estado} · {row.descripcion}
          {row.estado==='abierta'&&<><button onClick={()=>beginEdit('pqrs',row)}>Editar</button>
            <input aria-label={`Respuesta PQRS ${row.id}`} placeholder="Escribir respuesta" value={replies[row.id]||''} onChange={e=>setReplies({...replies,[row.id]:e.target.value})}/>
            <button onClick={()=>respond(row)}>Responder</button></>}
          {row.respuesta&&<p>Respuesta: {row.respuesta}</p>}
        </li>)}</ul>
      </section>

      <section>
        <h2>Reportes</h2>
        <label>ID cliente <input id="cid" type="number" min="1"/></label>
        <button onClick={()=>download(`/api/reportes/consumos/${document.querySelector('#cid').value}`)}>PDF de consumos</button>
        <button onClick={()=>download('/api/reportes/pqrs')}>PDF de PQRS</button>
      </section>
    </>}
  </main>;
}

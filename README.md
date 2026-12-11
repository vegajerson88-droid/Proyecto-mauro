# Plataforma de Servicios Públicos

Plataforma académica compuesta por tres API Node.js (ES Modules) y un frontend React/Vite. Autenticación y servicios públicos usan PostgreSQL/Supabase; los servicios se comunican por HTTP y comparten JWT.

## Componentes

| Componente | Carpeta / rama prevista | Puerto | Datos e integraciones |
|---|---|---:|---|
| Autenticación | `srv-autenticacion` | 3001 | esquema `authentication`, Google OAuth |
| Servicios públicos | `srv-servicios` | 3000 | esquema `servicios_publicos`, Open-Meteo |
| Reportes e IA | `srv-reportes` | 3002 | API de servicios, Gemini, pdfkit |
| Frontend | `frontend-react` | 5173 | React + Vite |

El directorio entregado no contiene un repositorio Git inicializado. La arquitectura se conserva en carpetas para que se puedan distribuir en ramas al crear el repositorio. Una cuenta Google puede gestionar varios clientes: `cliente.cuenta_id` es un identificador simple, sin FK entre servicios.

## Ejecución local

Se requiere Node.js 20.12+. En cada carpeta ejecuta `npm install` y copia `.env.example` a `.env`; completa solo tus propias credenciales. Ejecuta cada API con `npm start` y el frontend con `npm run dev`. No compartas ni subas los archivos `.env`.

Los scripts SQL de `parametrization/` deben ejecutarse manualmente en Supabase SQL Editor y en orden: `01_authentication.sql`, `02_servicios_publicos.sql`, `03_datos_ejemplo.sql`. En el último script, cambia `999999` por el ID de la cuenta autenticada para consultar los datos de ejemplo desde la API.

## Arquitectura y patrones

| Patrón | Ubicación | Uso |
|---|---|---|
| Strategy | `srv-servicios/src/services/tarifas.js` | Tarifa por tipo de servicio |
| Adapter | `srv-servicios/src/services/clima.js`, `srv-reportes/src/services/ia.js` | Normaliza Open-Meteo y Gemini |
| Decorator | `srv-servicios/src/utils/retry.js` | Reintentos acotados de llamadas externas |
| Controller / Repository | `srv-servicios/src/controllers/servicios.js`, `srv-servicios/src/repositories/recursos.js`, `srv-autenticacion/src/controllers/auth.js`, `srv-autenticacion/src/repositories/auth.js` | Separa validación y respuestas HTTP de consultas SQL parametrizadas |
| Controller / Routes | `srv-reportes/src/controllers/reportes.js`, `srv-reportes/src/routes/reportes.js` | Separa la generación/entrega HTTP de reportes de su enrutamiento |
| Factory Method / Facade | `srv-reportes/src/services/reportes.js` | Selección y composición de reportes PDF |

JWT viaja en `Authorization: Bearer <JWT>`, nunca en la URL. Google OAuth usa state persistido y códigos de canje de un solo uso.

## Rutas

Excepto `GET /`, las rutas `/api` requieren un JWT válido.

| Servicio | Rutas |
|---|---|
| Auth | `GET /api/auth/google`, `GET /api/auth/google/callback`, `POST /api/auth/oauth/token`, `GET /api/auth/oauth/resultado?codigo=…`, `GET /api/auth/perfil` |
| Clientes | `GET/POST /api/clientes`, `GET/PUT/DELETE /api/clientes/:id` (eliminación lógica) |
| Servicios | `GET/POST /api/servicios`, `PUT/DELETE /api/servicios/:id` |
| Consumos | `GET /api/consumos/servicio/:id`, `POST /api/consumos`, `PUT/DELETE /api/consumos/:id` |
| Facturas | `GET /api/facturas/cliente/:id`, `GET /api/facturas/:id`, `POST /api/facturas`, `PUT /api/facturas/:id/pagar` |
| PQRS | `GET /api/pqrs`, `GET /api/pqrs/:id`, `POST /api/pqrs`, `PUT /api/pqrs/:id` (edita si sigue abierta), `PUT /api/pqrs/:id/responder` |
| Reportes | `GET /api/reportes/factura/:facturaId`, `GET /api/reportes/consumos/:clienteId`, `GET /api/reportes/pqrs` |

El frontend permite crear y editar clientes, servicios, consumos y PQRS abiertas. Las facturas conservan el importe calculado por el servidor y permiten actualizar el estado de pago.

## Colección Postman y despliegue

La colección de `postman/Servicios-Publicos.postman_collection.json` cubre los flujos principales, errores de validación y solicitudes protegidas. Ejecuta primero las solicitudes de creación antes de las que reutilizan sus IDs. Para autenticar, completa el flujo Google, intercambia el código OAuth de un solo uso y guarda el JWT en la variable `token` de la colección.

Crear el repositorio privado y sus ramas, crear Supabase, registrar credenciales Google/Gemini/JWT, configurar variables de entorno, agregar el callback OAuth, desplegar en Render/Vercel, validar el login real y guardar los PDFs/capturas de evidencia son pasos manuales. En Render configura `npm start` y los valores del `.env.example`; en Vercel configura las variables `VITE_*`. No se incluyen credenciales en el proyecto.

# Plataforma de Servicios Públicos

Plataforma académica compuesta por tres API Node.js (ES Modules) y un frontend React/Vite. Autenticación y servicios públicos usan PostgreSQL/Supabase; los servicios se comunican por HTTP y comparten JWT.

## Componentes

| Componente | Carpeta / rama prevista | Puerto | Datos e integraciones |
|---|---|---:|---|
| Autenticación | `srv-autenticacion` | 3001 | esquema `authentication`, Google OAuth |
| Servicios públicos | `srv-servicios` | 3000 | esquema `servicios_publicos`, Open-Meteo |
| Reportes e IA | `srv-reportes` | 3002 | API de servicios, Gemini, pdfkit |
| Frontend | `frontend-react` | 5173 | React + Vite |

El proyecto está en el [repositorio privado de GitHub](https://github.com/vegajerson88-droid/Proyecto-mauro) como monorepo. Las ramas `main`, `srv-autenticacion`, `srv-servicios`, `srv-reportes` y `frontend-react` contienen el árbol completo. Una cuenta Google puede gestionar varios clientes: `cliente.cuenta_id` es un identificador simple, sin FK entre servicios.

## Ejecución local

Se requiere Node.js 20.12+. En cada carpeta ejecuta `npm ci` y copia `.env.example` a `.env`; completa solo tus propias credenciales. Ejecuta cada API con `npm start` y el frontend con `npm run dev`. Los servicios cargan `.env` con dotenv; Render puede usar variables configuradas en su panel. No compartas ni subas los archivos `.env`.

Los scripts SQL de `parametrization/` deben ejecutarse manualmente en Supabase SQL Editor y en orden: `01_authentication.sql`, `02_servicios_publicos.sql`, `03_datos_ejemplo.sql`. En el último script, cambia `999999` por el ID de la cuenta autenticada para consultar los datos de ejemplo desde la API.

Para probar integraciones, ejecuta `npm run smoke:clima` dentro de `srv-servicios` y `npm run smoke:gemini` dentro de `srv-reportes`. El segundo usa cuota de Gemini. El modelo predeterminado es `gemini-3.1-flash-lite` y se puede cambiar con `IA_MODEL`.

## Arquitectura y patrones

| Patrón | Ubicación | Uso |
|---|---|---|
| Strategy | `srv-servicios/src/services/tarifas.js` | Tarifa demostrativa por tipo de servicio; confirma los valores con el instructor antes de usar datos reales |
| Adapter | `srv-servicios/src/services/clima.js`, `srv-reportes/src/services/ia.js` | Normaliza Open-Meteo y Gemini |
| Decorator / Circuit Breaker | `srv-servicios/src/utils/retry.js` | Reintentos acotados y pausa temporal al fallar repetidamente la API externa |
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

La configuración de carpetas, ramas, variables y orden de publicación está en [DEPLOY.md](DEPLOY.md).

Los despliegues Render/Vercel, la carga de variables secretas en sus paneles, el callback OAuth de producción, la validación final y las capturas de evidencia son pasos manuales. Sigue [DEPLOY.md](DEPLOY.md) para conectar las ramas y configurar cada plataforma. No se incluyen credenciales en el repositorio.

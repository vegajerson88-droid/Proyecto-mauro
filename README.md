# Plataforma de Servicios Públicos

Aplicación académica para administrar clientes, servicios contratados, consumos, facturas y PQRS. Está construida como un monorepo con tres microservicios Node.js y una interfaz React. Autenticación y datos se guardan en PostgreSQL alojado en Supabase; las APIs se despliegan en Render y el frontend en Vercel.

## Componentes y direcciones públicas

| Componente | Rama de código | Plataforma | Dirección pública |
|---|---|---|---|
| Autenticación | `srv-autenticacion` | Render | [srv-autenticacion](https://srv-autenticacion-bs24.onrender.com) |
| Servicios públicos | `srv-servicios` | Render | [srv-servicios](https://srv-servicios.onrender.com) |
| Reportes | `srv-reportes` | Render | [srv-reportes](https://srv-reportes-8i5y.onrender.com) |
| Frontend React | `frontend-react` | Vercel | [URL compartida por el estudiante (validar deploy exitoso)](https://proyecto-mauro-f4w5qdxtk-vegajerson88-droids-projects.vercel.app/) |

La URL de Vercel de la tabla identifica un despliegue concreto. Para entregar un enlace permanente, usa el dominio de producción que aparece en **Vercel → Settings → Domains**. La configuración actual de Vercel ha mostrado `main` como rama de despliegue; esa rama contiene el frontend y este README. Las ramas de código de los componentes también están publicadas en el repositorio.

Repositorio GitHub: [Proyecto-mauro](https://github.com/vegajerson88-droid/Proyecto-mauro). Contiene las ramas `main`, `srv-autenticacion`, `srv-servicios`, `srv-reportes` y `frontend-react`.

## Arquitectura

```mermaid
flowchart LR
  U[Usuario] --> FE[React + Vite\nVercel]
  FE -->|OAuth y JWT| AUTH[Autenticación\nExpress / Render]
  FE -->|CRUD con Bearer JWT| SVC[Servicios públicos\nExpress / Render]
  FE -->|Descarga PDF| REP[Reportes\nExpress / Render]
  AUTH --> DB1[(Supabase\nesquema authentication)]
  SVC --> DB2[(Supabase\nesquema servicios_publicos)]
  SVC --> WX[Open-Meteo]
  REP -->|JWT reenviado| SVC
  REP --> AI[Gemini API]
  REP --> PDF[PDFKit]
```

Autenticación registra el estado de OAuth y emite JWT. El frontend envía el JWT en `Authorization: Bearer ...`. Servicios públicos valida el token y ejecuta operaciones de negocio. Reportes valida el mismo token, consulta Servicios y genera un PDF; Gemini aporta una recomendación breve con alternativa local si la IA no está disponible.

## Instalación y ejecución local

Requisitos: Node.js `>=20.12 <25`, npm y una base PostgreSQL/Supabase configurada.

1. Clona el repositorio y conserva los archivos `.env` fuera de Git.
2. En `srv-autenticacion`, `srv-servicios`, `srv-reportes` y `frontend-react`, instala dependencias con `npm ci`.
3. En cada carpeta, copia `.env.example` a `.env` y agrega únicamente credenciales propias. Usa el mismo `JWT_SECRET` en los tres servicios. Para conexiones desde Render, usa el Session Pooler de Supabase, puerto `5432`.
4. Ejecuta los SQL de abajo en Supabase SQL Editor.
5. Inicia las APIs (`npm start`, puertos locales 3001, 3000 y 3002) y el frontend (`npm run dev`, puerto 5173).

Variables principales por componente:

| Componente | Variables |
|---|---|
| Autenticación | `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL`, `APP_REDIRECT_URL`, `APP_ORIGIN` |
| Servicios | `DATABASE_URL`, `JWT_SECRET`, `CLIMA_API_BASE_URL`, `CLIMA_ARCHIVE_API_URL`, `CLIMA_GEOCODING_URL`, `APP_ORIGIN` |
| Reportes | `JWT_SECRET`, `SERVICIOS_API_URL`, `IA_API_KEY`, `IA_API_URL`, `IA_MODEL`, `APP_ORIGIN` |
| Frontend | `VITE_AUTH_URL`, `VITE_SERVICIOS_URL`, `VITE_REPORTES_URL` |

Los nombres de variable y valores locales de ejemplo están en los cuatro archivos `.env.example`. No guardes claves reales en el repositorio ni en las capturas del video.

## Base de datos

Ejecuta los scripts en este orden:

1. [`parametrization/01_authentication.sql`](parametrization/01_authentication.sql): cuentas, estado OAuth y códigos de un solo uso.
2. [`parametrization/02_servicios_publicos.sql`](parametrization/02_servicios_publicos.sql): clientes, servicios, consumos, facturas y PQRS.
3. [`parametrization/03_datos_ejemplo.sql`](parametrization/03_datos_ejemplo.sql): datos ficticios idempotentes. Cambia el valor de ejemplo `cuenta_id = 999999` por el ID de la cuenta autenticada para verlos en la interfaz.

No existe una llave foránea entre `authentication.cuenta` y `servicios_publicos.cliente`: son servicios separados y `cuenta_id` vincula lógicamente los datos.

## Integraciones

### Google OAuth

En Google Auth Platform configura una aplicación tipo Web y agrega esta URI exacta a **Authorized redirect URIs**:

```text
https://srv-autenticacion-bs24.onrender.com/api/auth/google/callback
```

En Render, `GOOGLE_CALLBACK_URL` debe ser la misma URI. `APP_REDIRECT_URL` debe ser el dominio permanente de producción del frontend en Vercel; `APP_ORIGIN` usa ese origen en los tres servicios. Mientras el consentimiento de Google esté en Testing, agrega la cuenta de demostración como test user. Comparte sus datos de acceso con el instructor únicamente por un medio privado.

### API REST de clima

Servicios usa Open-Meteo sin API key: geocodifica la ciudad colombiana y consulta pronóstico o archivo histórico según el periodo del consumo. URLs configurables en `.env`: `https://geocoding-api.open-meteo.com/v1/search`, `https://api.open-meteo.com/v1/forecast` y `https://archive-api.open-meteo.com/v1/archive`.

### API de IA

Reportes usa Gemini `generateContent`. Configura `IA_API_KEY` solo en el entorno de Render de Reportes; no la incluyas en React. La URL base es `https://generativelanguage.googleapis.com/v1beta/models` y el modelo predeterminado es `gemini-3.1-flash-lite`. Si Gemini no responde o no hay clave, el PDF incluye un texto alternativo.

## Endpoints

Las rutas de negocio requieren `Authorization: Bearer <JWT>`, salvo salud y flujo OAuth.

| Servicio | Método y ruta | Función |
|---|---|---|
| Todos | `GET /` | Comprobación de salud: `servicio activo` |
| Auth | `GET /api/auth/google` | Inicia OAuth y genera `state` |
| Auth | `GET /api/auth/google/callback` | Valida callback, guarda cuenta y crea código temporal |
| Auth | `POST /api/auth/oauth/token` | Canjea una vez el código temporal por JWT |
| Auth | `GET /api/auth/perfil` | Devuelve la cuenta autenticada |
| Clientes | `GET, POST /api/clientes`; `GET, PUT, DELETE /api/clientes/:id` | Consulta y administra clientes; DELETE es lógico |
| Servicios | `GET, POST /api/servicios`; `PUT, DELETE /api/servicios/:id` | Administra servicios contratados |
| Consumos | `GET /api/consumos/servicio/:id`; `POST /api/consumos`; `PUT, DELETE /api/consumos/:id` | Registra consumo y datos climáticos |
| Facturas | `GET /api/facturas/cliente/:id`; `GET /api/facturas/:id`; `POST /api/facturas`; `PUT /api/facturas/:id/pagar` | Calcula, consulta y paga facturas |
| PQRS | `GET /api/pqrs`; `GET /api/pqrs/:id`; `POST /api/pqrs`; `PUT /api/pqrs/:id`; `PUT /api/pqrs/:id/responder` | Gestiona solicitudes y respuestas |
| Reportes | `GET /api/reportes/factura/:facturaId`; `GET /api/reportes/consumos/:clienteId`; `GET /api/reportes/pqrs` | Genera los tres reportes PDF |

La colección importable está en [`postman/Servicios-Publicos.postman_collection.json`](postman/Servicios-Publicos.postman_collection.json). Sus variables base apuntan a las URLs públicas. Primero autentica, asigna un JWT a `token` y ejecuta las solicitudes de creación antes de las que necesitan sus IDs. Incluye escenarios correctos y errores 400/401/404/409.

## Patrones de diseño

| Patrón | Archivo | Uso en el proyecto |
|---|---|---|
| Controller / Repository | `srv-autenticacion/src/controllers` y `srv-autenticacion/src/repositories`; `srv-servicios/src/controllers` y `srv-servicios/src/repositories` | Separa HTTP y reglas de consultas SQL parametrizadas |
| Adapter | `srv-servicios/src/services/clima.js`; `srv-reportes/src/services/ia.js` | Convierte las respuestas externas de clima y Gemini a formatos internos simples |
| Strategy | `srv-servicios/src/services/tarifas.js` | Centraliza la tarifa por tipo de servicio |
| Decorator + Circuit Breaker | `srv-servicios/src/utils/retry.js` | Reintenta fallos transitorios y pausa llamadas tras fallos repetidos |
| Factory Method + Facade | `srv-reportes/src/services/reportes.js` | Selecciona el generador de factura/consumos/PQRS y coordina datos, IA y PDF |

## Reportes PDF

La biblioteca usada es **PDFKit** (`pdfkit` `^0.16.0`). Las rutas protegidas devuelven `application/pdf`; los tres archivos de evidencia esperados deben guardarse en `docs/`:

- `reporte_factura_ejemplo.pdf`
- `reporte_consumos_ejemplo.pdf`
- `reporte_pqrs_ejemplo.pdf`

Estos archivos deben descargarse desde la aplicación desplegada después de que los servicios estén funcionando. No se generan con datos inventados para aparentar una prueba real.

## Evidencias y entrega

Guarda capturas reales de cada despliegue, login, operaciones CRUD, respuesta de clima, recomendación de IA y descarga de cada PDF en [`docs/evidencias/`](docs/evidencias/). La lista ordenada y los pasos manuales están en [`docs/pendientes_entrega.md`](docs/pendientes_entrega.md). Invita al instructor como colaborador del repositorio privado desde GitHub y envíale la cuenta de prueba únicamente por Moodle u otro canal privado.

El detalle reproducible de despliegue está en [`DEPLOY.md`](DEPLOY.md). El historial contiene commits separados para mejoras del frontend y reparación del lockfile, además de la base inicial del monorepo.

Para la sustentación, usa el [guion del video](docs/guion_video.md) y completa primero la [lista de pendientes manuales](docs/pendientes_entrega.md).

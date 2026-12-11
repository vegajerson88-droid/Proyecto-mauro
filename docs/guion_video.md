# Guion para el video de explicación

Duración sugerida: 6 a 8 minutos. Presenta la aplicación ya desplegada y abre el editor con los archivos indicados cuando hables del código. No muestres archivos `.env`, secretos, contraseñas, tokens ni datos personales. Los comentarios docentes agregados en el código señalan los fragmentos principales.

## 0:00 — Presentación y objetivo

**Mostrar:** página de inicio de la aplicación.

> Hola, soy [nombre]. En este video voy a explicar la Plataforma de Servicios Públicos. Permite gestionar clientes, servicios contratados, consumos, facturas y PQRS. La aplicación está dividida en un frontend React y tres microservicios: autenticación, servicios públicos y reportes. Cada componente puede desplegarse por separado.

## 0:35 — Arquitectura y repositorio

**Mostrar:** `README.md`, diagrama de arquitectura y ramas de GitHub.

> El repositorio es un monorepo. La rama `main` contiene la documentación y la integración, y también existen ramas para autenticación, servicios, reportes y frontend. El navegador se comunica con las APIs usando HTTPS. Autenticación y Servicios utilizan PostgreSQL en Supabase. Para crear un reporte, Reportes consulta la API de Servicios, solicita una recomendación a Gemini y genera un PDF.

> En las variables de entorno guardamos las direcciones y credenciales por ambiente. Los secretos no están en el código ni en Git; los `.env.example` solo muestran los nombres necesarios.

## 1:15 — Inicio de sesión con Google y JWT

**Mostrar:** `srv-autenticacion/src/controllers/auth.js`, luego el inicio de sesión en el frontend.

> El flujo comienza en `startGoogleLogin`. El servidor crea un valor `state` aleatorio y lo guarda temporalmente en la base de datos. Ese valor se valida al volver de Google y ayuda a evitar solicitudes OAuth falsificadas.

> En `googleCallback`, el backend consume el state, intercambia el código con Google y obtiene el perfil verificado. Después crea un código temporal de un solo uso. El frontend envía ese código por POST a `exchangeOAuthCode` y recibe un JWT. Así el token de sesión no viaja en la URL.

> El JWT lo firman y verifican los tres microservicios con el mismo secreto configurado en Render. En las peticiones protegidas, el frontend lo envía como `Authorization: Bearer`.

**Mostrar:** usuario ya autenticado y lista de clientes cargada.

## 2:15 — API de Servicios Públicos

**Mostrar:** `srv-servicios/src/routes/api.js`, un controlador y `srv-servicios/src/repositories/recursos.js`.

> Este servicio expone rutas REST para clientes, servicios contratados, consumos, facturas y PQRS. Las rutas conectan los métodos HTTP con controladores. Los controladores validan datos, aplican las reglas de negocio y usan el repositorio para las consultas parametrizadas de PostgreSQL.

> Por ejemplo, al registrar un consumo se valida el servicio y el periodo, se consulta el clima y se guarda todo. La tarifa se selecciona por tipo de servicio desde `services/tarifas.js`. Es una tarifa demostrativa del proyecto, no una tarifa oficial de una empresa de servicios.

## 3:05 — API externa y resiliencia

**Mostrar:** `srv-servicios/src/services/clima.js` y `srv-servicios/src/utils/retry.js`; después un consumo con sus datos climáticos.

> El adaptador de clima busca primero las coordenadas de la ciudad en Open-Meteo. Según el periodo, consulta el pronóstico o el archivo histórico y normaliza la respuesta como temperatura y precipitación promedio. Si la API externa falla, conserva el registro del consumo y deja los campos climáticos sin dato.

> `withRetry` agrega reintentos breves y un interruptor temporal después de varios fallos, para no insistir cuando el proveedor está caído.

## 3:50 — Reportes, Gemini y PDFKit

**Mostrar:** `srv-reportes/src/services/reportes.js`, `srv-reportes/src/services/ia.js` y una descarga de PDF.

> El servicio Reportes ofrece tres rutas: factura, consumos y PQRS. Las fábricas seleccionan qué datos consultar y qué instrucciones usar para cada reporte. La fachada `generar` coordina la consulta al servicio de datos, la recomendación de IA y la creación del documento.

> `ia.js` adapta la respuesta de Gemini a texto. La clave se configura únicamente en el servidor. Si la IA no está configurada o falla, el reporte usa un texto alternativo. La recomendación se presenta como sugerencia que debe revisar una persona.

> Para construir el PDF usamos PDFKit. El archivo contiene el título, la fecha, el usuario solicitante, los registros, la recomendación y la numeración de páginas.

**Mostrar:** descargar y abrir los tres PDF con datos reales de la aplicación desplegada.

## 4:55 — Frontend React

**Mostrar:** `frontend-react/src/pages/App.jsx`, `src/api/client.js` y `src/context/AuthContext.jsx`.

> El frontend muestra formularios y listas para cada recurso. `client.js` centraliza las URLs de las APIs y agrega el JWT a las peticiones. `AuthContext` conserva el estado de sesión y canjea el código OAuth recibido en el retorno de Google. La pantalla carga los recursos del usuario y permite crear, editar, responder o generar reportes.

> Los estilos están en `src/style.css`; organizan el contenido en tarjetas, mejoran la lectura de formularios y se adaptan a pantallas pequeñas.

## 5:35 — Base de datos, Postman y despliegue

**Mostrar:** scripts de `parametrization/`, colección de Postman y paneles de despliegue sin abrir variables secretas.

> Los scripts SQL crean dos esquemas: `authentication` y `servicios_publicos`. El tercer script agrega datos ficticios idempotentes para la demostración. La colección de Postman usa las URLs desplegadas y cubre operaciones correctas y errores de validación, autenticación y recursos inexistentes.

> Las APIs están en Render y el frontend en Vercel. Las direcciones, callbacks y variables de producción se documentan en el README y en DEPLOY.md. La cuenta de prueba se comparte con el instructor por un canal privado, nunca dentro de Git ni en este video.

## 6:15 — Cierre y evidencias

**Mostrar:** una operación de cada recurso, respuesta de clima, recomendación de IA, tres archivos PDF y carpeta `docs/evidencias/`.

> Con esto queda explicado el flujo completo: autenticación, administración de datos, consulta de la API de clima, generación de recomendación y descarga de reportes PDF. En la entrega incluyo las capturas y los tres PDF generados por el sistema desplegado. Gracias.

## Antes de grabar

- Resuelve los pendientes de [`pendientes_entrega.md`](pendientes_entrega.md), en especial el deploy exitoso y el flujo de login.
- Usa datos ficticios para la demostración y no muestres Environment de Render, `.env`, tokens JWT, correos privados ni credenciales.
- Graba las operaciones reales: crear cliente, servicio, consumo, factura y PQRS; muestra el clima y la recomendación de IA; descarga cada PDF.
- Confirma que los tres PDFs se guardan como `docs/reporte_factura_ejemplo.pdf`, `docs/reporte_consumos_ejemplo.pdf` y `docs/reporte_pqrs_ejemplo.pdf`.

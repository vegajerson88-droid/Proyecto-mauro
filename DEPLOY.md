# Despliegue

El repositorio es un monorepo; cada proyecto se despliega desde su carpeta y rama. No subas `.env`. Configura secretos desde los paneles de Render y Vercel.

## 1. Render: tres servicios web

En Render crea un **Web Service** para cada fila. Los nombres de las ramas ya existen en GitHub. En cada servicio usa:

| Servicio | Branch | Root Directory | Build Command | Start Command | Health Check |
|---|---|---|---|---|---|
| Autenticación | `srv-autenticacion` | `srv-autenticacion` | `npm ci` | `npm start` | `/` |
| Servicios públicos | `srv-servicios` | `srv-servicios` | `npm ci` | `npm start` | `/` |
| Reportes | `srv-reportes` | `srv-reportes` | `npm ci` | `npm start` | `/` |

Usa runtime Node. Render proporciona `PORT`; no necesitas fijarlo en el panel.

### Variables por servicio

| Variable | Auth | Servicios | Reportes |
|---|---|---|---|
| `DATABASE_URL` | Supabase Session Pooler | Supabase Session Pooler | — |
| `JWT_SECRET` | El mismo valor en los tres | El mismo valor en los tres | El mismo valor en los tres |
| `JWT_EXPIRES_IN` | `1h` | — | — |
| `GOOGLE_CLIENT_ID` | Client ID de Google | — | — |
| `GOOGLE_CLIENT_SECRET` | Secreto de Google | — | — |
| `GOOGLE_CALLBACK_URL` | URL pública del servicio + `/api/auth/google/callback` | — | — |
| `APP_REDIRECT_URL` | URL pública final de Vercel | — | — |
| `APP_ORIGIN` | URL pública final de Vercel | URL pública final de Vercel | URL pública final de Vercel |
| `CLIMA_API_BASE_URL` | — | `https://api.open-meteo.com/v1/forecast` | — |
| `CLIMA_ARCHIVE_API_URL` | — | `https://archive-api.open-meteo.com/v1/archive` | — |
| `CLIMA_GEOCODING_URL` | — | `https://geocoding-api.open-meteo.com/v1/search` | — |
| `SERVICIOS_API_URL` | — | — | URL pública del servicio de Servicios |
| `IA_API_KEY` | — | — | Clave de AI Studio |
| `IA_API_URL` | — | — | `https://generativelanguage.googleapis.com/v1beta/models` |
| `IA_MODEL` | — | — | `gemini-3.1-flash-lite` |

Obtén la URL de cada servicio en Render. Después de crear Auth, completa `GOOGLE_CALLBACK_URL`; después de crear Vercel, actualiza `APP_REDIRECT_URL` y los tres valores `APP_ORIGIN`. Pon `SERVICIOS_API_URL` cuando conozcas la URL del servicio de Servicios.

Los dos servicios que usan base de datos deben conectarse con la cadena de **Session Pooler, puerto 5432** de Supabase. No uses el endpoint directo si tu entorno de Render no tiene conectividad IPv6.

## 2. Vercel: frontend

Importa el repositorio en Vercel y configura el proyecto así:

| Ajuste | Valor |
|---|---|
| Production Branch | `main` (rama que está usando el proyecto Vercel en los logs) |
| Root Directory | `frontend-react` |
| Framework Preset | Vite |
| Install Command | `npm ci` |
| Build Command | `npm run build` |
| Output Directory | `dist` |

Define estas variables para Production y vuelve a desplegar después de guardarlas:

| Variable | Valor |
|---|---|
| `VITE_AUTH_URL` | URL pública de Autenticación en Render |
| `VITE_SERVICIOS_URL` | URL pública de Servicios en Render |
| `VITE_REPORTES_URL` | URL pública de Reportes en Render |

Cuando Vercel entregue la URL del frontend, úsala en `APP_REDIRECT_URL` de Auth y como `APP_ORIGIN` en los tres servicios de Render.

## 3. Google OAuth de producción

En Google Auth Platform, conserva el cliente web OAuth y añade esta URI exacta en **Authorized redirect URIs**:

```text
https://<URL-PUBLICA-AUTH-RENDER>/api/auth/google/callback
```

Mantén tu cuenta de Google como test user mientras la aplicación esté en Testing. Actualiza `GOOGLE_CALLBACK_URL` en Render para que coincida exactamente con la URI registrada.

## 4. Verificación del despliegue

1. Abre `/` en las tres URLs de Render; cada una debe responder `servicio activo`.
2. Abre la URL de Vercel, inicia sesión con Google y verifica que aparezcan los clientes.
3. Crea un consumo y confirma que devuelve temperatura y precipitación.
4. Genera una factura y prueba los tres reportes PDF. Si Gemini no está configurado, el PDF usa el texto alternativo.

Render Free puede suspender servicios inactivos. Antes de una demostración, visita los endpoints de salud para despertarlos.

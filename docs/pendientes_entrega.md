# Lista de verificación manual de la entrega

Esta lista separa los artefactos preparados en el repositorio de las evidencias que deben obtenerse usando las cuentas y servicios reales del estudiante. No se deben fabricar capturas, PDFs ni credenciales de prueba.

## Repositorio y despliegue

- [ ] Confirmar que GitHub tiene las ramas `main`, `srv-autenticacion`, `srv-servicios`, `srv-reportes` y `frontend-react`.
- [ ] Dar acceso al instructor al repositorio privado desde GitHub → Settings → Collaborators, usando su usuario/correo institucional.
- [ ] En Vercel, abrir el deploy cuyo commit sea `09e877f` o posterior; las capturas de deploy anteriores muestran `f7abe12` y un `npm install` fallido.
- [ ] Confirmar build exitoso del frontend en Vercel y guardar captura en `docs/evidencias/`.
- [ ] Confirmar estado saludable de las tres APIs y guardar una captura de cada servicio en Render.
- [ ] Confirmar en Render que `DATABASE_URL` de Auth y Servicios usa Supabase Session Pooler en puerto 5432; no mostrar la URL o contraseña en la evidencia.
- [ ] Confirmar el mismo `JWT_SECRET` en Auth, Servicios y Reportes. Después, cerrar sesión y volver a entrar antes de probar PDFs.
- [ ] Usar el dominio estable de producción mostrado en Vercel → Settings → Domains. Configurarlo como `APP_ORIGIN` en los tres servicios y como `APP_REDIRECT_URL` en Auth.
- [ ] Revisar que `GOOGLE_CALLBACK_URL` en Render coincide con la URI autorizada en Google Auth Platform.
- [ ] Revisar Safe Browsing para el dominio de Auth; no omitir advertencias del navegador.

## Demostración funcional

- [ ] Iniciar sesión con la cuenta Google de prueba y guardar captura sin mostrar información privada.
- [ ] Realizar una operación demostrable para clientes, servicios, consumos, facturas y PQRS; guardar capturas en `docs/evidencias/`.
- [ ] Mostrar en un consumo la temperatura y precipitación recibidas de Open-Meteo.
- [ ] Mostrar la recomendación generada por Gemini en un reporte PDF.
- [ ] Descargar desde el frontend desplegado los tres reportes y guardarlos en `docs/` con estos nombres exactos:
  - `reporte_factura_ejemplo.pdf`
  - `reporte_consumos_ejemplo.pdf`
  - `reporte_pqrs_ejemplo.pdf`
- [ ] Guardar capturas de cada descarga y del contenido de los PDF en `docs/evidencias/`.
- [ ] Compartir correo y contraseña de la cuenta de Google de prueba con el instructor solo por Moodle o por otro canal privado. Nunca agregarlos a Git, README, capturas o video.
- [ ] Enviar enlace del repositorio y direcciones públicas por Moodle antes de la fecha límite publicada por el instructor.

## Capturas sugeridas

Usa nombres descriptivos como `render-auth.png`, `render-servicios.png`, `render-reportes.png`, `vercel-frontend.png`, `login-google.png`, `clientes.png`, `servicios.png`, `consumo-clima.png`, `factura.png`, `pqrs.png`, `gemini-recomendacion.png` y `descarga-reporte-*.png`. Oculta barras de variables de entorno y cualquier secreto antes de guardar la evidencia.

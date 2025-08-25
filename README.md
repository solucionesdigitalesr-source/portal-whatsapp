# Portal WhatsApp Online

Portal web para envío de mensajes WhatsApp con archivos usando Builderbot API.

## Características

- ✅ Envío de mensajes con imágenes/archivos
- ✅ Interfaz web responsive
- ✅ Upload automático a servicios cloud
- ✅ Integración con Builderbot API
- ✅ Deploy automático con Vercel

## Uso

1. Configurar Bot ID y API Key
2. Ingresar número de WhatsApp
3. Escribir mensaje
4. Seleccionar/pegar archivo
5. Enviar

## Servicios de Upload

- Cloudinary (primario)
- Imgur (fallback)
- Data URL (último recurso)

## Deploy

```bash
vercel --prod
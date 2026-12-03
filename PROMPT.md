# PROMPT.md — Cómo construí versos-ia

> Las secciones marcadas con ✏️ las debes completar **tú** con tu propio proceso. Esta plantilla solo declara lo que sí es verificable.

## A. Declaración

**Usé IA: sí.**

## B. Herramienta y modelo

Claude (Anthropic), modelo Claude Sonnet 5.5, usado en la aplicación web/móvil de Claude con herramientas de archivos y terminal.

## C. Prompt inicial completo

✏️ Pega aquí, **literal y sin resumir**, el prompt que enviaste (el enunciado completo del taller y la petición de entregarlo en un .zip). Elimina cualquier clave si la hubiera.

## D. Prompts siguientes (mínimo los 3 más importantes)

✏️ Para cada uno: qué pediste, qué respondió la IA y qué hiciste con esa respuesta.

1. Prompt: …
   Respuesta de la IA: …
   Qué hice: …
2. …
3. …

## E. Al menos 3 cambios que hice yo sobre lo que entregó la IA

✏️ Ejemplos de dónde buscar (haz solo los que de verdad hagas y explícalos):

- Probar el programa con tus propias claves y servicios y ajustar `.env`.
- Cambiar el mensaje de sistema de `src/verso.js` para tu estilo de verso.
- Simplificar o renombrar algo del código para entenderlo mejor.
- Completar `author` en `package.json` y las respuestas de reflexión del README.

## F. Una línea de código que no entendía al principio

✏️ Elige una (por ejemplo `bytes.toString('ascii', 0, 4) !== 'RIFF'`, `objectHash({...}).slice(0, 8)` o `AbortSignal.timeout(30000)`) y explícala con tus palabras.

## G. Un error (de la IA o mío) y cómo lo resolví

✏️ Pega el mensaje de error y explica cómo lo resolviste.

---

Recuerda: nunca pegues tus API keys en un prompt, en un chat ni en este archivo.

// api.js - utilidades compartidas por verso.js y voz.js (CommonJS)
// Aquí vive todo lo relacionado con llamar a una API y explicar sus errores en español.

// Crea un Error cuyo mensaje ya está pensado para el usuario (sin jerga técnica)
function errorAmigable(mensaje) {
  const error = new Error(mensaje);
  error.amigable = true;
  return error;
}

// Reemplaza las claves del .env por *** para que NUNCA se impriman
function ocultarClaves(texto) {
  let limpio = String(texto);
  const claves = [process.env.TEXTO_API_KEY, process.env.VOZ_API_KEY];
  for (const clave of claves) {
    if (clave && clave.length > 3) {
      limpio = limpio.split(clave).join('***');
    }
  }
  return limpio;
}

// Comprueba que las variables del .env existan y no estén vacías
function exigirVariables(nombres) {
  const faltantes = [];
  for (const nombre of nombres) {
    const valor = process.env[nombre];
    if (!valor || valor.trim() === '') {
      faltantes.push(nombre);
    }
  }
  if (faltantes.length > 0) {
    throw errorAmigable(
      `Faltan variables en tu archivo .env: ${faltantes.join(', ')}. ` +
        'Copia .env.example a .env y complétalo.'
    );
  }
}

// Convierte una respuesta HTTP con error (ok === false) en un mensaje en español
async function explicarRespuestaConError(respuesta) {
  const estado = respuesta.status;

  if (estado === 401 || estado === 403) {
    return 'La API key no es válida. Revisa tu archivo .env.';
  }
  if (estado === 402 || estado === 429) {
    const espera = respuesta.headers.get('retry-after');
    const extra = espera ? ` El servicio sugiere esperar ${espera} segundos.` : '';
    return `Superaste el límite gratuito. Espera un momento y vuelve a intentar.${extra}`;
  }
  if (estado === 404 || estado === 410) {
    return 'El modelo o la URL no existen. Revisa tu configuración.';
  }

  // Para 400 y otros códigos intentamos mostrar el detalle que da el servicio
  let detalle = '';
  try {
    const texto = await respuesta.text();
    try {
      const datos = JSON.parse(texto);
      if (datos.error && datos.error.message) {
        detalle = datos.error.message;
      } else if (datos.errors && datos.errors[0] && datos.errors[0].message) {
        detalle = datos.errors[0].message; // formato de Cloudflare
      } else {
        detalle = texto;
      }
    } catch (e) {
      detalle = texto;
    }
  } catch (e) {
    detalle = '';
  }
  detalle = ocultarClaves(detalle).slice(0, 200);
  const sufijo = detalle ? ` Detalle del servicio: ${detalle}` : '';

  if (estado === 400) {
    return (
      'El servicio rechazó la petición. Revisa el modelo, la voz o que el verso ' +
      `no supere los 200 caracteres.${sufijo}`
    );
  }
  return `El servicio respondió con el estado ${estado}.${sufijo}`;
}

// Hace el fetch y traduce los errores a mensajes claros.
// Devuelve la respuesta solo si todo salió bien (respuesta.ok).
async function llamarApi(url, opciones, milisegundos) {
  let respuesta;
  try {
    respuesta = await fetch(url, {
      method: opciones.method,
      headers: opciones.headers,
      body: opciones.body,
      signal: AbortSignal.timeout(milisegundos),
    });
  } catch (error) {
    if (error.name === 'TimeoutError') {
      throw errorAmigable('El servicio tardó demasiado en responder.');
    }
    if (error instanceof TypeError) {
      throw errorAmigable('No se pudo conectar. Revisa tu internet o la URL.');
    }
    throw error;
  }

  if (!respuesta.ok) {
    throw errorAmigable(await explicarRespuestaConError(respuesta));
  }
  return respuesta;
}

// Mensaje final para mostrar en consola a partir de cualquier error
function explicarError(error) {
  if (error.amigable) {
    return error.message;
  }
  // El tiempo puede agotarse también mientras se descarga el cuerpo de la respuesta
  if (error.name === 'TimeoutError') {
    return 'El servicio tardó demasiado en responder.';
  }
  return `Ocurrió un error inesperado: ${ocultarClaves(error.message)}`;
}

module.exports = {
  errorAmigable,
  exigirVariables,
  llamarApi,
  explicarError,
};

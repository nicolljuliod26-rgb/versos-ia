// voz.js - consulta al modelo de voz (fetch) y devuelve los bytes del audio
const { errorAmigable, exigirVariables, llamarApi } = require('./api');

// Paso 3a: arma el cuerpo según el servicio (Cloudflare o Groq)
function construirCuerpo(verso) {
  if (process.env.VOZ_URL.includes('cloudflare')) {
    // Cloudflare Workers AI · Deepgram Aura-2 (el modelo va dentro de la URL)
    return {
      text: verso,
      speaker: process.env.VOZ_NOMBRE,
      encoding: 'linear16',
      container: 'wav',
    };
  }
  // Groq · Orpheus (formato compatible con OpenAI)
  return {
    model: process.env.VOZ_MODELO,
    input: verso,
    voice: process.env.VOZ_NOMBRE,
    response_format: 'wav',
  };
}

// Paso 3b: envía el verso y devuelve un Buffer con los bytes del audio
async function generarVoz(verso) {
  exigirVariables(['VOZ_API_KEY', 'VOZ_URL', 'VOZ_NOMBRE']);
  if (!process.env.VOZ_URL.includes('cloudflare')) {
    exigirVariables(['VOZ_MODELO']);
  }

  const respuesta = await llamarApi(
    process.env.VOZ_URL,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.VOZ_API_KEY}`,
      },
      body: JSON.stringify(construirCuerpo(verso)),
    },
    60000
  );

  // El audio puede llegar como bytes directos o como base64 dentro de un JSON
  const tipo = respuesta.headers.get('content-type') || '';
  let bytes;

  if (tipo.startsWith('application/json')) {
    const datos = await respuesta.json();
    let base64 = null;
    if (datos.result && datos.result.audio) {
      base64 = datos.result.audio;
    } else if (datos.audio) {
      base64 = datos.audio;
    } else if (typeof datos.result === 'string') {
      base64 = datos.result;
    }
    if (!base64) {
      throw errorAmigable('El servicio de voz respondió con un JSON sin audio. Revisa tu configuración de voz.');
    }
    bytes = Buffer.from(base64, 'base64');
  } else {
    bytes = Buffer.from(await respuesta.arrayBuffer());
  }

  // Validaciones: que no esté vacío y que sea un WAV real (empieza por "RIFF")
  if (bytes.length === 0) {
    throw errorAmigable('El servicio de voz devolvió un audio vacío.');
  }
  if (bytes.toString('ascii', 0, 4) !== 'RIFF') {
    throw errorAmigable('Lo que devolvió el servicio de voz no es un audio WAV válido.');
  }

  return bytes;
}

module.exports = { generarVoz };

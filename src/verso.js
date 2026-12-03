// verso.js - consulta al modelo de lenguaje (fetch) y devuelve el verso
const { errorAmigable, exigirVariables, llamarApi } = require('./api');

const LIMITE_VOZ = 200; // el servicio de voz admite hasta 200 caracteres

// Paso 2a: construye el mensaje de sistema con un template literal
function mensajeDeSistema(idioma) {
  return `Eres un poeta que escribe versos para las pantallas de carga de un videojuego.
Recibirás un objeto JSON con una situación, un mundo imaginario y tres sentimientos.
Escribe UN SOLO verso literario de 2 a 4 líneas, en ${idioma}.
Reglas:
- Es poesía, no una explicación ni un cuento.
- Máximo 180 caracteres en total, contando espacios y saltos de línea.
- Evoca la situación y el mundo con imágenes y metáforas.
- Expresa los 3 sentimientos sugiriéndolos con imágenes; no los enumeres como una lista.
- Responde solo con el verso: sin título, sin markdown, sin comillas, sin corchetes, sin emojis y sin notas aclaratorias.
Un lector en voz alta leerá exactamente lo que escribas, así que no incluyas nada que no deba pronunciarse.`;
}

// Paso 2b: recorta el verso si supera el límite de la voz
function ajustarLongitud(verso) {
  if (verso.length <= LIMITE_VOZ) {
    return verso;
  }
  // Intentamos cortar en el último salto de línea que quepa; si no hay, cortamos en 200
  const ultimoSalto = verso.lastIndexOf('\n', LIMITE_VOZ);
  const recortado = ultimoSalto > 0 ? verso.slice(0, ultimoSalto) : verso.slice(0, LIMITE_VOZ);
  console.log(
    `Aviso: el verso tenía ${verso.length} caracteres y se recortó a ${recortado.trim().length} para el modelo de voz.`
  );
  return recortado.trim();
}

// Paso 2c: pide el verso al modelo de lenguaje. Recibe el mundo leído del JSON guardado.
async function escribirVerso(mundo) {
  exigirVariables(['TEXTO_API_KEY', 'TEXTO_URL', 'TEXTO_MODELO', 'VERSO_IDIOMA']);

  const cuerpo = {
    model: process.env.TEXTO_MODELO,
    reasoning_effort: 'low',
    messages: [
      { role: 'system', content: mensajeDeSistema(process.env.VERSO_IDIOMA) },
      { role: 'user', content: JSON.stringify(mundo) },
    ],
  };

  const respuesta = await llamarApi(
    process.env.TEXTO_URL,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.TEXTO_API_KEY}`,
      },
      body: JSON.stringify(cuerpo),
    },
    30000
  );

  const datos = await respuesta.json();

  // Validamos que la respuesta traiga texto
  let verso = '';
  if (datos.choices && datos.choices[0] && datos.choices[0].message) {
    verso = datos.choices[0].message.content || '';
  }
  verso = verso.trim();
  if (verso === '') {
    throw errorAmigable('El modelo de texto respondió vacío. Intenta de nuevo o revisa el modelo en tu .env.');
  }

  return ajustarLongitud(verso);
}

module.exports = { escribirVerso, mensajeDeSistema };

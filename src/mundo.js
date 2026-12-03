// mundo.js - valida los argumentos, crea el objeto del mundo y lo guarda o lee (JSON)
const fs = require('fs');
const path = require('path');
const objectHash = require('object-hash');
const { errorAmigable } = require('./api');

// Carpeta data/ construida desde la ubicación de este archivo (no desde donde se ejecuta)
const CARPETA_DATA = path.join(__dirname, '..', 'data');

const USO =
  'Uso: npm start -- "<situación>" "<mundo>" <sentimiento1> <sentimiento2> <sentimiento3>\n' +
  'Ejemplo: npm start -- "Una tormenta eléctrica amenaza la ciudad flotante" ' +
  '"Aerópolis, un archipiélago de islas que flotan sobre las nubes" nostalgia miedo esperanza';

// Paso 1a: valida los argumentos. Si algo falla lanza un error con mensaje claro.
function validarArgumentos(args) {
  // 1) Exactamente 5 argumentos
  if (args.length !== 5) {
    throw errorAmigable(
      `Se esperaban 5 argumentos y llegaron ${args.length}. ` +
        'Recuerda poner entre comillas la situación y el mundo, y usar el doble guion después de npm start.\n' +
        USO
    );
  }

  // 2) Ninguno vacío ni solo espacios
  for (let i = 0; i < args.length; i++) {
    if (args[i].trim() === '') {
      throw errorAmigable(`El argumento ${i + 1} está vacío o solo tiene espacios.\n${USO}`);
    }
  }

  // 3) Los 3 sentimientos deben ser distintos (sin distinguir mayúsculas)
  const sentimientos = args.slice(2).map((s) => s.trim().toLowerCase());
  for (let i = 0; i < sentimientos.length; i++) {
    for (let j = i + 1; j < sentimientos.length; j++) {
      if (sentimientos[i] === sentimientos[j]) {
        throw errorAmigable(`Los 3 sentimientos deben ser distintos: "${sentimientos[i]}" se repite.\n${USO}`);
      }
    }
  }
}

// Paso 1b: crea el objeto del mundo con un id estable (los mismos datos, el mismo id)
function crearMundo(args) {
  validarArgumentos(args);

  const situacion = args[0].trim();
  const mundo = args[1].trim();
  const sentimientos = [args[2].trim(), args[3].trim(), args[4].trim()];

  // El hash se calcula SIN la fecha: si la incluyéramos, el id cambiaría en cada ejecución
  const id = objectHash({ situacion, mundo, sentimientos }).slice(0, 8);

  return {
    id,
    situacion,
    mundo,
    sentimientos,
    creadoEn: new Date().toISOString(),
  };
}

// Ruta del JSON de un mundo: data/mundo_<id>.json
function rutaMundo(id) {
  return path.join(CARPETA_DATA, `mundo_${id}.json`);
}

// Paso 1c: guarda el objeto en data/mundo_<id>.json y devuelve la ruta
function guardarMundo(mundo) {
  fs.mkdirSync(CARPETA_DATA, { recursive: true });
  const ruta = rutaMundo(mundo.id);
  fs.writeFileSync(ruta, JSON.stringify(mundo, null, 2), 'utf-8');
  return ruta;
}

// Lee un JSON guardado y lo convierte en objeto
function leerMundo(ruta) {
  const texto = fs.readFileSync(ruta, 'utf-8');
  return JSON.parse(texto);
}

module.exports = { crearMundo, guardarMundo, leerMundo, rutaMundo };

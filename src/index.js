// index.js - orquesta los pasos 1 a 3 de versos-ia
const fs = require('fs');
const path = require('path');
const { crearMundo, guardarMundo, leerMundo } = require('./mundo');
const { escribirVerso } = require('./verso');
const { generarVoz } = require('./voz');
const { explicarError } = require('./api');

// Carpetas del programa (relativas a este archivo, no al lugar de ejecución)
const CARPETA_VERSOS = path.join(__dirname, '..', 'versos');
const CARPETA_AUDIOS = path.join(__dirname, '..', 'audios');

// Carga las variables del archivo .env (Node 20.12 o superior)
function cargarEnv() {
  try {
    process.loadEnvFile(path.join(__dirname, '..', '.env'));
  } catch (error) {
    // Si no existe el .env no pasa nada aún: más adelante se avisará qué variables faltan
  }
}

async function main() {
  cargarEnv();

  try {
    // Paso 1: validar argumentos, crear el objeto y guardarlo en data/
    const mundoNuevo = crearMundo(process.argv.slice(2));
    const rutaJson = guardarMundo(mundoNuevo);
    console.log(`Paso 1: mundo guardado en data/mundo_${mundoNuevo.id}.json`);

    // Consultamos lo guardado: volvemos a leer el JSON desde el archivo
    const mundo = leerMundo(rutaJson);

    // Paso 2: pedir el verso al modelo de texto (solo si no existe ya)
    fs.mkdirSync(CARPETA_VERSOS, { recursive: true });
    const rutaVerso = path.join(CARPETA_VERSOS, `mundo_${mundo.id}.txt`);
    if (fs.existsSync(rutaVerso)) {
      console.log('Paso 2: el verso ya existía, no se llamó al modelo de texto.');
    } else {
      const verso = await escribirVerso(mundo);
      fs.writeFileSync(rutaVerso, verso, 'utf-8');
      console.log(`Paso 2: verso guardado en versos/mundo_${mundo.id}.txt`);
    }

    // Paso 3: convertir el verso en audio (solo si no existe ya)
    fs.mkdirSync(CARPETA_AUDIOS, { recursive: true });
    const rutaAudio = path.join(CARPETA_AUDIOS, `mundo_${mundo.id}.wav`);
    if (fs.existsSync(rutaAudio)) {
      console.log('Paso 3: el audio ya existía, no se llamó al modelo de voz.');
    } else {
      // El verso se lee desde el archivo .txt guardado en el paso 2
      const versoGuardado = fs.readFileSync(rutaVerso, 'utf-8');
      const bytes = await generarVoz(versoGuardado);
      // Los bytes se guardan tal cual: SIN 'utf-8', porque no es texto
      fs.writeFileSync(rutaAudio, bytes);
      console.log(`Paso 3: audio guardado en audios/mundo_${mundo.id}.wav`);
    }

    console.log('Listo. Escucha la carpeta audios/');
  } catch (error) {
    // Los archivos de pasos anteriores se conservan: al repetir el comando se continúa desde aquí
    console.error(explicarError(error));
    process.exitCode = 1;
  }
}

main();

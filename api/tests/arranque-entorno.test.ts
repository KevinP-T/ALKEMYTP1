import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it } from 'vitest';

const comandos = ['dev', 'start'] as const;
const directorioApi = fileURLToPath(new URL('../', import.meta.url));
const paquete = JSON.parse(readFileSync(join(directorioApi, 'package.json'), 'utf8')) as {
  scripts: Record<string, string>;
};

// Datos ficticios exclusivos de las pruebas de arranque.
const claveArchivo = 'ficticio-archivo-'.repeat(3);

async function comprobarArranque(
  comando: typeof comandos[number],
  opciones: { archivo?: string; entorno?: string; esperado: string },
): Promise<void> {
  const raizTemporal = mkdtempSync(join(tmpdir(), 'feria-arranque-'));
  const apiTemporal = join(raizTemporal, 'api');
  mkdirSync(join(apiTemporal, 'src'), { recursive: true });
  symlinkSync(join(directorioApi, 'node_modules'), join(apiTemporal, 'node_modules'), 'junction');
  writeFileSync(join(apiTemporal, 'package.json'), JSON.stringify({ type: 'module', scripts: paquete.scripts }));
  if (opciones.archivo !== undefined) {
    writeFileSync(join(raizTemporal, '.env'), `AUTH_SECRET=${opciones.archivo}\n`);
  }
  writeFileSync(join(apiTemporal, 'src/server.ts'), `
    if (process.env.AUTH_SECRET !== ${JSON.stringify(opciones.esperado)}) {
      throw new Error('No se cargó la configuración esperada al iniciar.');
    }
    console.log('ENTORNO_VERIFICADO');
  `);

  const entorno = { ...process.env };
  delete entorno.AUTH_SECRET;
  if (opciones.entorno !== undefined) entorno.AUTH_SECRET = opciones.entorno;
  const proceso = spawn(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['run', comando], {
    cwd: apiTemporal,
    env: entorno,
    detached: process.platform !== 'win32',
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  try {
    await new Promise<void>((resolve, reject) => {
      let salida = '';
      const temporizador = setTimeout(() => {
        reject(new Error(`El arranque no confirmó la carga del entorno: ${salida}`));
      }, 6_000);
      proceso.stdout.on('data', (datos: Buffer) => {
        salida += datos.toString();
        if (salida.includes('ENTORNO_VERIFICADO')) {
          clearTimeout(temporizador);
          resolve();
        }
      });
      proceso.stderr.on('data', (datos: Buffer) => { salida += datos.toString(); });
      proceso.once('error', (error) => {
        clearTimeout(temporizador);
        reject(error);
      });
      proceso.once('exit', () => {
        clearTimeout(temporizador);
        reject(new Error(`El proceso terminó sin verificar el entorno: ${salida}`));
      });
    });
  } finally {
    if (proceso.pid && proceso.exitCode === null && proceso.signalCode === null) {
      const fin = once(proceso, 'exit');
      if (process.platform === 'win32') proceso.kill();
      else process.kill(-proceso.pid, 'SIGTERM');
      await fin;
    }
    rmSync(raizTemporal, { recursive: true, force: true });
  }
}

describe('Carga del entorno en comandos de arranque', () => {
  it.each(comandos)('%s carga el .env de la raíz antes del código de la API', async (comando) => {
    await comprobarArranque(comando, { archivo: claveArchivo, esperado: claveArchivo });
  }, 10_000);

  it.each(comandos)('%s respeta las variables ya definidas en el entorno', async (comando) => {
    const claveEntorno = 'ficticio-entorno-'.repeat(3);
    await comprobarArranque(comando, {
      archivo: claveArchivo,
      entorno: claveEntorno,
      esperado: claveEntorno,
    });
  }, 10_000);

  it.each(comandos)('%s permite iniciar sin archivo .env si el entorno está configurado', async (comando) => {
    const claveEntorno = 'ficticio-sin-archivo-'.repeat(3);
    await comprobarArranque(comando, { entorno: claveEntorno, esperado: claveEntorno });
  }, 10_000);
});

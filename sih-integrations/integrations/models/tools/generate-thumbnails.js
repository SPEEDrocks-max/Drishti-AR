/*
  Generate thumbnails for models using gltf-transform "thumbnail" (if available)
  or Blender headless fallback.

  Usage:
    node ./integrations/models/tools/generate-thumbnails.js [--input DIR] [--out DIR]
*/

const fsp = require('fs/promises');
const path = require('path');
const { spawn } = require('child_process');

const MODELS_DIR = path.resolve(process.cwd(), 'integrations/models');
const INPUT_DIR = getArg('--input') || MODELS_DIR;
const OUT_DIR = getArg('--out') || path.join(MODELS_DIR, 'thumbnails');

function getArg(name) { const i = process.argv.indexOf(name); return i !== -1 ? process.argv[i + 1] : undefined; }

function which(cmd) { return new Promise((resolve) => { const p = spawn(process.platform === 'win32' ? 'where' : 'which', [cmd]); p.on('exit', (c) => resolve(c === 0)); }); }
function run(cmd, args, cwd) { return new Promise((resolve, reject) => { const p = spawn(cmd, args, { cwd, stdio: 'inherit' }); p.on('exit', (c) => (c === 0 ? resolve() : reject(new Error(`${cmd} failed (${c})`)))); }); }
async function ensureDir(dir) { await fsp.mkdir(dir, { recursive: true }); }

async function main() {
  console.log('[generate-thumbnails] INPUT:', INPUT_DIR);
  console.log('[generate-thumbnails] OUTPUT:', OUT_DIR);
  await ensureDir(OUT_DIR);

  const hasGTT = await which('gltf-transform');
  const hasBlender = await which('blender');
  if (!hasGTT && !hasBlender) {
    console.error('[generate-thumbnails] Missing tools: install gltf-transform or blender');
    process.exit(1);
  }

  const files = (await fsp.readdir(INPUT_DIR)).filter((n) => /\.(glb|gltf)$/i.test(n));
  for (const name of files) {
    const inPath = path.join(INPUT_DIR, name);
    const base = name.replace(/\.(glb|gltf)$/i, '');
    const outPng = path.join(OUT_DIR, `${base}.png`);
    try {
      if (hasGTT) {
        await run('gltf-transform', ['thumbnail', inPath, outPng, '--width', '1024', '--height', '1024'], process.cwd());
      } else {
        const blenderScript = path.join(__dirname, 'scripts', 'thumbnail.py');
        await run('blender', ['-b', '-P', blenderScript, '--', inPath, outPng], process.cwd());
      }
      console.log('[generate-thumbnails] Generated for', name);
    } catch (err) {
      console.error('[generate-thumbnails] Failed for', name, err.message);
    }
  }
}

main().catch((err) => { console.error('[generate-thumbnails] Unhandled', err); process.exit(1); });



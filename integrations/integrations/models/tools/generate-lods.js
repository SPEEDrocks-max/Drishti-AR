/*
  Generate LODs using gltfpack (preferred) or Blender CLI fallback.

  Usage:
    node ./integrations/models/tools/generate-lods.js [--input DIR] [--out DIR]
*/

const fsp = require('fs/promises');
const path = require('path');
const { spawn } = require('child_process');

const MODELS_DIR = path.resolve(process.cwd(), 'integrations/models');
const INPUT_DIR = getArg('--input') || MODELS_DIR;
const OUT_DIR = getArg('--out') || path.join(MODELS_DIR, 'lods');

function getArg(name) { const i = process.argv.indexOf(name); return i !== -1 ? process.argv[i + 1] : undefined; }

function which(cmd) {
  return new Promise((resolve) => {
    const proc = spawn(process.platform === 'win32' ? 'where' : 'which', [cmd]);
    proc.on('exit', (code) => resolve(code === 0));
  });
}

function run(cmd, args, cwd) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { cwd, stdio: 'inherit' });
    p.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`${cmd} ${args.join(' ')} failed (${code})`))));
  });
}

async function ensureDir(dir) { await fsp.mkdir(dir, { recursive: true }); }

async function main() {
  console.log('[generate-lods] INPUT:', INPUT_DIR);
  console.log('[generate-lods] OUTPUT:', OUT_DIR);
  await ensureDir(OUT_DIR);

  const hasGltfpack = await which('gltfpack');
  const hasBlender = await which('blender');
  if (!hasGltfpack && !hasBlender) {
    console.error('[generate-lods] Missing tools: install gltfpack or blender');
    process.exit(1);
  }

  const files = (await fsp.readdir(INPUT_DIR)).filter((n) => /\.(glb|gltf)$/i.test(n));
  for (const name of files) {
    const inPath = path.join(INPUT_DIR, name);
    const base = name.replace(/\.(glb|gltf)$/i, '');
    const out0 = path.join(OUT_DIR, `${base}_lod0.glb`);
    const out1 = path.join(OUT_DIR, `${base}_lod1.glb`);
    const out2 = path.join(OUT_DIR, `${base}_lod2.glb`);

    try {
      if (hasGltfpack) {
        // gltfpack -si for simplification intensity (approx). Lower triangle counts progressively.
        await run('gltfpack', ['-i', inPath, '-o', out0, '-cc'], process.cwd()); // highest
        await run('gltfpack', ['-i', inPath, '-o', out1, '-si', '0.5', '-cc'], process.cwd());
        await run('gltfpack', ['-i', inPath, '-o', out2, '-si', '0.2', '-cc'], process.cwd());
      } else {
        // Blender fallback assumes a reduction script is available
        const blenderScript = path.join(__dirname, 'scripts', 'lod_reduce.py');
        await run('blender', ['-b', '-P', blenderScript, '--', inPath, out0, out1, out2], process.cwd());
      }
      console.log('[generate-lods] Generated LODs for', name);
    } catch (err) {
      console.error('[generate-lods] Failed for', name, err.message);
    }
  }
}

main().catch((err) => { console.error('[generate-lods] Unhandled', err); process.exit(1); });



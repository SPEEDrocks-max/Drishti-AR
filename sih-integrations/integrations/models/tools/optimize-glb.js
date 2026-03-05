/*
  Optimize GLB/GLTF models using available CLI tools (best-effort):
  - gltf-transform (preferred): Draco + KTX2
  - gltf-pipeline (fallback): Draco

  Usage:
    node ./integrations/models/tools/optimize-glb.js [--input DIR] [--out DIR]
*/

const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');
const { spawn } = require('child_process');

const MODELS_DIR = path.resolve(process.cwd(), 'integrations/models');
const INPUT_DIR = getArg('--input') || MODELS_DIR;
const OUT_DIR = getArg('--out') || path.join(MODELS_DIR, 'optimized');

function getArg(name) {
  const idx = process.argv.indexOf(name);
  return idx !== -1 ? process.argv[idx + 1] : undefined;
}

async function ensureDir(dir) {
  await fsp.mkdir(dir, { recursive: true });
}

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

async function optimizeWithGltfTransform(inputPath, outputPath) {
  // Two-pass: Draco then KTX2
  const tmpPath = outputPath.replace(/\.(gltf|glb)$/i, '.draco.$1');
  await run('gltf-transform', ['draco', inputPath, tmpPath, '--method', 'edgebreaker', '--quantize', '14'], process.cwd());
  await run('gltf-transform', ['ktx2', tmpPath, outputPath, '--uastc', '1', '--level', '2', '--slots', '*'], process.cwd());
  try { await fsp.unlink(tmpPath); } catch (_) {}
}

async function optimizeWithGltfPipeline(inputPath, outputPath) {
  await run('gltf-pipeline', ['-i', inputPath, '-o', outputPath, '-d'], process.cwd());
}

async function main() {
  console.log('[optimize-glb] INPUT:', INPUT_DIR);
  console.log('[optimize-glb] OUTPUT:', OUT_DIR);
  await ensureDir(OUT_DIR);

  const useTransform = await which('gltf-transform');
  const usePipeline = await which('gltf-pipeline');
  if (!useTransform && !usePipeline) {
    console.error('[optimize-glb] Missing required tools: install gltf-transform or gltf-pipeline');
    process.exit(1);
  }

  const entries = await fsp.readdir(INPUT_DIR, { withFileTypes: true });
  const files = entries.filter((e) => e.isFile() && /\.(glb|gltf)$/i.test(e.name));
  let processed = 0;
  for (const file of files) {
    const inPath = path.join(INPUT_DIR, file.name);
    const outPath = path.join(OUT_DIR, file.name.replace(/\.(gltf)$/i, '.glb'));
    try {
      if (useTransform) {
        await optimizeWithGltfTransform(inPath, outPath);
      } else {
        await optimizeWithGltfPipeline(inPath, outPath);
      }
      console.log('[optimize-glb] Optimized:', file.name);
      processed++;
    } catch (err) {
      console.error('[optimize-glb] Failed:', file.name, err.message);
    }
  }
  console.log(`[optimize-glb] Done. Processed ${processed} file(s).`);
}

main().catch((err) => {
  console.error('[optimize-glb] Unhandled error:', err);
  process.exit(1);
});



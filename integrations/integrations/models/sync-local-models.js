/*
  Dev-only helper to sync local 3D model files into ./integrations/models/
  - Accepts SOURCE_LOCAL_MODELS env var to override default source directory
  - Copies .glb/.gltf/.obj files (<= 200 MB each)
  - Generates ./integrations/models/manifest.json with metadata
*/

const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const DEFAULT_SOURCE = "C:\\Users\\pratham gupta\\New folder (2)\\sih(backend)\\models";
const SOURCE_DIR = process.env.SOURCE_LOCAL_MODELS || DEFAULT_SOURCE;
const DEST_DIR = __dirname; // ./integrations/models
const MAX_BYTES = 200 * 1024 * 1024; // 200 MB

const ALLOWED_EXTS = new Set(['.glb', '.gltf', '.obj']);
const MIME_BY_EXT = {
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.obj': 'model/obj',
};

function toPosix(p) {
  return p.replace(/\\/g, '/');
}

async function ensureDir(dir) {
  await fsp.mkdir(dir, { recursive: true });
}

async function hashFile(filepath) {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha256');
    const stream = fs.createReadStream(filepath);
    stream.on('error', reject);
    stream.on('data', (chunk) => hash.update(chunk));
    stream.on('end', () => resolve(hash.digest('hex')));
  });
}

async function main() {
  console.log('[sync-local-models] Source:', SOURCE_DIR);
  console.log('[sync-local-models] Dest  :', DEST_DIR);

  try {
    const stat = await fsp.stat(SOURCE_DIR);
    if (!stat.isDirectory()) {
      console.error('[sync-local-models] ERROR: SOURCE_LOCAL_MODELS is not a directory.');
      process.exitCode = 1;
      return;
    }
  } catch (err) {
    console.error('[sync-local-models] ERROR: Source directory not found.');
    console.error('Set SOURCE_LOCAL_MODELS or create the default path.');
    process.exitCode = 1;
    return;
  }

  await ensureDir(DEST_DIR);

  const entries = await fsp.readdir(SOURCE_DIR, { withFileTypes: true });
  const files = entries.filter((e) => e.isFile());

  const manifest = [];
  let copied = 0;

  for (const file of files) {
    const srcPath = path.join(SOURCE_DIR, file.name);
    const ext = path.extname(file.name).toLowerCase();

    if (!ALLOWED_EXTS.has(ext)) {
      continue; // skip disallowed extensions
    }

    const st = await fsp.stat(srcPath);
    if (st.size > MAX_BYTES) {
      console.warn('[sync-local-models] Skipping (too large):', file.name);
      continue;
    }

    const destPath = path.join(DEST_DIR, file.name);
    await fsp.copyFile(srcPath, destPath);

    const sha256 = await hashFile(destPath);
    const mimeType = MIME_BY_EXT[ext] || 'application/octet-stream';

    manifest.push({
      filename: file.name,
      filesize: st.size,
      mimeType,
      sha256,
      relativePath: toPosix(path.relative(process.cwd(), destPath)),
    });
    copied += 1;
  }

  const manifestPath = path.join(DEST_DIR, 'manifest.json');
  await fsp.writeFile(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');

  console.log(`[sync-local-models] Copied ${copied} file(s).`);
  console.log('[sync-local-models] Manifest written:', toPosix(path.relative(process.cwd(), manifestPath)));
}

main().catch((err) => {
  console.error('[sync-local-models] Unhandled error:', err);
  process.exitCode = 1;
});



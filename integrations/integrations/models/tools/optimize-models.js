/*
  Aggregator to optimize models, generate LODs, and thumbnails in sequence.

  Usage:
    node ./integrations/models/tools/optimize-models.js
*/

const path = require('path');
const { spawn } = require('child_process');

function runNode(script, args = []) {
  return new Promise((resolve, reject) => {
    const p = spawn(process.execPath, [script, ...args], { stdio: 'inherit' });
    p.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`${script} failed (${code})`))));
  });
}

async function main() {
  const base = path.resolve(process.cwd(), 'integrations/models/tools');
  await runNode(path.join(base, 'optimize-glb.js'));
  await runNode(path.join(base, 'generate-lods.js'));
  await runNode(path.join(base, 'generate-thumbnails.js'));
  console.log('[optimize-models] All tasks completed');
}

main().catch((err) => { console.error('[optimize-models] Unhandled', err); process.exit(1); });



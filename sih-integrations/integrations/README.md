Integrations
============

Purpose
-------
This directory contains opt-in integrations for AR viewing, API clients/metadata sync, and performance helpers. It is designed to be safely imported without altering existing logic. The bootstrap is idempotent and only registers non-blocking event listeners.

Structure
---------
- `init-integrations.js`: Entry bootstrap. Safe to import multiple times; no blocking work. Registers listeners and defers heavy work.
- `models/`: Empty placeholder to store local 3D model files (e.g., `.glb`, `.gltf`).
- `ar/`: AR viewer integration (to be implemented by you).
- `api/`: Backend API client and metadata sync (to be implemented by you).
- `perf/`: Performance helpers (service worker, lazy-load utilities to be added later).

How to enable (one-line import)
-------------------------------
Choose ONE of the following, depending on your project setup:

1) If you have a JavaScript root bundle (e.g., `src/main.jsx`, `src/main.js`, or similar), add this single line:

```js
import './integrations/init-integrations.js'
```

2) If you prefer adding directly in HTML (in `<head>` or before `</body>`), add this single line:

```html
<script type="module" src="/integrations/init-integrations.js"></script>
```

Notes
-----
- The bootstrap does not execute blocking code and only attaches passive listeners and idle tasks.
- You can remove the import line at any time; it will not leave side effects.
- Populate `models/` with your local 3D files as needed.


Models: local sync helper
-------------------------
Use the dev-only helper to sync local 3D model files into this project and generate a manifest.

Supported file types: `.glb`, `.gltf`, `.obj` (max size 200 MB each).

Default source directory:
```
C:\Users\pratham gupta\New folder (2)\sih(backend)\models
```

Override via environment variable:
```bash
set SOURCE_LOCAL_MODELS=C:\path\to\your\models && node ./integrations/models/sync-local-models.js
```
PowerShell:
```powershell
$env:SOURCE_LOCAL_MODELS="C:\path\to\your\models"; node ./integrations/models/sync-local-models.js
```

Run the sync:
```bash
node ./integrations/models/sync-local-models.js
```

What it does:
- Copies valid model files into `./integrations/models/`.
- Validates extension and size (<= 200 MB).
- Generates `./integrations/models/manifest.json` with: filename, filesize, MIME type, SHA256, and relative path.

Important: This is a developer tool only. It is not executed automatically in production.

Model tools (optimize, LODs, thumbnails)
----------------------------------------
CLI helpers are provided under `integrations/models/tools/` (best-effort; external CLIs required):

- `optimize-glb.js`: Uses `gltf-transform` (preferred) or `gltf-pipeline` to apply Draco mesh compression and KTX2 textures.
- `generate-lods.js`: Uses `gltfpack` (preferred) or Blender headless to generate LODs.
- `generate-thumbnails.js`: Uses `gltf-transform thumbnail` or Blender headless to render thumbnails.

Aggregated runner:
```bash
node ./integrations/models/tools/optimize-models.js
```

Suggested npm scripts (add to your package.json):
```json
{
  "scripts": {
    "integrations:sync-models": "node ./integrations/models/sync-local-models.js",
    "integrations:optimize-models": "node ./integrations/models/tools/optimize-models.js",
    "integrations:test": "cross-env BASE_URL=http://localhost:5173 node --experimental-vm-modules ./node_modules/jest/bin/jest.js ./integrations/tests/smoke.test.js"
  }
}
```

Notes:
- Install required tools globally (as needed): `npm i -g @gltf-transform/cli gltf-pipeline gltfpack` and install Blender for fallback options.
- Tools are dev-only and not invoked automatically.

Setup & usage
-------------

- Copy local models:
```bash
node ./integrations/models/sync-local-models.js --source "C:\\Users\\pratham gupta\\New folder (2)\\models"
```

- Example .env (backend/frontend as applicable):
```
BACKEND_BASE_URL=http://localhost:5000
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
S3_BUCKET=...
S3_REGION=...
SOURCE_LOCAL_MODELS="C:\\Users\\pratham gupta\\New folder (2)\\models"
```

- Run optimization pipeline:
```bash
npm run integrations:optimize-models
```

- Start dev:
```bash
cd <project-root>
npm install
npm run dev
```

Packaging
---------
- An exportable archive `sih-integrations.zip` can be created that contains the entire `integrations/` folder for easy transfer.




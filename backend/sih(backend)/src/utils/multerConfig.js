import multer from 'multer';
import path from 'path';
import fs from 'fs';

const allowedExtensions = ['.gltf', '.glb', '.obj'];

// Use MODELS_DIR if provided; fallback to project-level ../models
const modelsPath = path.resolve(process.env.MODELS_DIR || path.resolve(process.cwd(), '../models'));
if (!fs.existsSync(modelsPath)) {
  fs.mkdirSync(modelsPath, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (_req, _file, cb) {
    cb(null, modelsPath);
  },
  filename: function (_req, file, cb) {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${unique}${ext}`);
  },
});

function fileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase();
  if (!allowedExtensions.includes(ext)) {
    const err = new Error('Only .gltf, .glb, .obj files are allowed');
    err.status = 400;
    return cb(err);
  }
  cb(null, true);
}

export const upload3D = multer({ storage, fileFilter, limits: { fileSize: 50 * 1024 * 1024 } });

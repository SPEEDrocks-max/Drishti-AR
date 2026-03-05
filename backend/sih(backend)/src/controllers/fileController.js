import fs from 'fs';
import path from 'path';
import { upload } from '../utils/multerConfig.js';

export function uploadModel(req, res, next) {
  const single = upload.single('model');
  single(req, res, function (err) {
    if (err) return next(err);
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
    const fileUrl = `/models/${path.basename(req.file.path)}`;
    return res.status(201).json({ success: true, file: { name: req.file.originalname, url: fileUrl } });
  });
}

export function listModels(req, res, next) {
  try {
    const dir = path.resolve(process.env.MODELS_DIR || path.resolve(process.cwd(), 'models'));
    const files = fs.readdirSync(dir).filter((f) => ['.gltf', '.glb', '.obj'].includes(path.extname(f).toLowerCase()));
    const urls = files.map((f) => `/models/${f}`);
    return res.json({ success: true, files: urls });
  } catch (err) {
    return next(err);
  }
}


import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { upload3D } from '../utils/multerConfig.js';
import { uploadModel, listModels, getModel, deleteModel, analytics, createModel } from '../controllers/model.controller.js';

const router = Router();

router.use(requireAuth);

router.get('/', listModels);
router.post('/upload', upload3D.single('file'), uploadModel);
router.post('/', createModel);
router.get('/:id', getModel);
router.delete('/:id', deleteModel);
router.get('/_analytics/summary', analytics);

export default router;



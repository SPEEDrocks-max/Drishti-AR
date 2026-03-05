import { Router } from 'express';
import auth from '../middleware/auth.js';
import { uploadModel, listModels } from '../controllers/fileController.js';

const router = Router();

router.get('/', listModels);
router.post('/upload', auth(true), uploadModel);

export default router;


import { Router } from 'express';
import { createMetadata, listMetadata, getMetadataById } from '../controllers/integrations.models.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { csrfSafe } from '../middleware/csrfSafe.js';

const router = Router();

router.get('/', listMetadata);
router.get('/metadata', listMetadata);
router.get('/metadata/:id', getMetadataById);
router.post('/metadata', csrfSafe, requireAuth, createMetadata);

export default router;



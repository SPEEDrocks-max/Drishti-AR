import { Router } from 'express';
import { listAll, verify } from '../controllers/integrations.admin.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { csrfSafe } from '../middleware/csrfSafe.js';

const router = Router();

router.get('/integrations/models', requireAuth, listAll);
router.post('/integrations/models/:id/verify', csrfSafe, requireAuth, verify);

export default router;



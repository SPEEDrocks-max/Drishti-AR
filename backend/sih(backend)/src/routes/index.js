import { Router } from 'express';
import authRoutes from './auth.js';
import fileRoutes from './files.js';
import healthRoutes from './health.js';
import modelRoutes from './model.routes.js';
import integrationsRoutes from './integrations.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/files', fileRoutes);
router.use('/health', healthRoutes);
router.use('/models', modelRoutes);
router.use('/integrations', integrationsRoutes);

export default router;


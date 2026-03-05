import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import swaggerJSDoc from 'swagger-jsdoc';
import { sequelize, initDatabase } from './config/db.js';
import { errorHandler, notFoundHandler } from './middleware/error.js';
import authRoutes from './routes/auth.routes.js';
import modelRoutes from './routes/model.routes.js';
import integrationsModelsRoutes from './routes/integrations.models.routes.js';
import adminRoutes from './routes/integrations.admin.routes.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
if (process.env.NODE_ENV !== 'test') {
  app.use(helmet());
}
app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Static serve for 3D models
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// Serve models directory from env or default
const modelsDir = path.resolve(process.env.MODELS_DIR || path.resolve(__dirname, '../../models'));
app.use('/models', express.static(modelsDir));

// Routes
app.use('/auth', authRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/models', modelRoutes);
app.use('/api/integrations/models', integrationsModelsRoutes);
app.use('/admin', adminRoutes);

// Swagger setup (disabled during tests)
if (process.env.NODE_ENV !== 'test') {
  const swaggerSpec = swaggerJSDoc({
    definition: {
      openapi: '3.0.0',
      info: { title: 'Heritage Models API', version: '1.0.0' },
      servers: [{ url: `http://localhost:${PORT}` }],
    },
    apis: [],
  });
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
}

// Health
app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// 404 and Error handlers
app.use(notFoundHandler);
app.use(errorHandler);

async function start() {
  await initDatabase();
  return app.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`Server listening on port ${PORT}`);
  });
}

if (process.env.NODE_ENV !== 'test') {
  start();
}

export { app, start };


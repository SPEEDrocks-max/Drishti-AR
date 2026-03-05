import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import swaggerJSDoc from 'swagger-jsdoc';
import { sequelize, initDatabase } from './src/config/db.js';
import { errorHandler, notFoundHandler } from './src/middleware/error.js';
import authRoutes from './src/routes/auth.routes.js';
import modelRoutes from './src/routes/model.routes.js';
import integrationsRoutes from './src/routes/integrations.routes.js';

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
// Prefer MODELS_DIR, fallback to project ./models directory
const modelsDir = path.resolve(process.env.MODELS_DIR || path.resolve(__dirname, 'models'));
app.use('/models', express.static(modelsDir));

// Routes
app.use('/auth', authRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/models', modelRoutes);
app.use('/api/integrations', integrationsRoutes);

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

// Test-only route to simulate server error
if (process.env.NODE_ENV === 'test') {
  app.get('/__test__/error', (_req, _res, next) => {
    const err = new Error('Forced error for tests');
    err.status = 500;
    next(err);
  });
}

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



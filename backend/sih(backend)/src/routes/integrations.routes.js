import { Router } from 'express';
import { HeritageModel } from '../models/HeritageModel.js';

const router = Router();

/**
 * @swagger
 * /api/integrations/models:
 *   get:
 *     summary: Get list of heritage models for integration
 *     responses:
 *       200:
 *         description: List of heritage models
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   slug:
 *                     type: string
 *                   title:
 *                     type: string
 *                   description:
 *                     type: string
 *                   file_name:
 *                     type: string
 *                   file_path:
 *                     type: string
 */
router.get('/models', async (req, res) => {
  try {
    const models = await HeritageModel.findAll({
      attributes: ['slug', 'title', 'description', 'fileName', 'filePath'],
      where: {
        verified: true
      },
      order: [['createdAt', 'DESC']]
    });

    const formattedModels = models.map(model => ({
      slug: model.slug,
      title: model.title,
      description: model.description,
      file_name: model.fileName,
      file_path: model.filePath || `/models/${model.fileName}`
    }));

    // Ensure main AR model is always first
    const mainModelIndex = formattedModels.findIndex(model => model.slug === 'konark-temple-main');
    if (mainModelIndex > 0) {
      const mainModel = formattedModels.splice(mainModelIndex, 1)[0];
      formattedModels.unshift(mainModel);
    }

    res.json(formattedModels);
  } catch (error) {
    console.error('Error fetching models:', error);
    res.status(500).json({ error: 'Failed to fetch models' });
  }
});

/**
 * @swagger
 * /api/integrations/models/{slug}:
 *   get:
 *     summary: Get heritage model by slug
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Heritage model details
 *       404:
 *         description: Model not found
 */
router.get('/models/:slug', async (req, res) => {
  try {
    const { slug } = req.params;
    const model = await HeritageModel.findOne({
      where: { slug, verified: true }
    });

    if (!model) {
      return res.status(404).json({ error: 'Model not found' });
    }

    const modelData = {
      slug: model.slug,
      title: model.title,
      description: model.description,
      file_name: model.fileName,
      file_path: model.filePath || `/models/${model.fileName}`,
      file_size: model.fileSize,
      file_format: model.fileFormat,
      cultural_significance: model.culturalSignificance,
      conservation_status: model.conservationStatus,
      geolocation: model.geolocation,
      thumbnails: model.thumbnails,
      created_at: model.createdAt
    };

    res.json(modelData);
  } catch (error) {
    console.error('Error fetching model:', error);
    res.status(500).json({ error: 'Failed to fetch model' });
  }
});

export default router;
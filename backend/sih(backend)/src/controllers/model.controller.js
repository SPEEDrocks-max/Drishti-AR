import path from 'path';
import { HeritageModel } from '../models/HeritageModel.js';
import { Op } from 'sequelize';

export async function uploadModel(req, res) {
  if (!req.file) return res.status(400).json({ error: 'File required' });
  const { title, description } = req.body;
  const { filename } = req.file;
  const filePath = `/models/${filename}`;

  const model = await HeritageModel.create({
    title: title || path.parse(filename).name,
    description: description || null,
    filePath,
    uploadedBy: req.user.id,
  });
  res.status(201).json(model);
}

export async function listModels(req, res) {
  const { q } = req.query;
  const where = { uploadedBy: req.user.id };
  if (q && q.trim()) {
    const likeOp = Op.iLike || Op.like;
    where.title = { [likeOp]: `%${q.trim()}%` };
  }
  const items = await HeritageModel.findAll({ where, order: [['createdAt', 'DESC']] });
  res.json(items);
}

export async function analytics(req, res) {
  const total = await HeritageModel.count({ where: { uploadedBy: req.user.id } });
  const recent = await HeritageModel.findAll({
    where: { uploadedBy: req.user.id },
    order: [['createdAt', 'DESC']],
    limit: 5,
  });
  res.json({ total, recent });
}

export async function getModel(req, res) {
  const { id } = req.params;
  const item = await HeritageModel.findOne({ where: { id, uploadedBy: req.user.id } });
  if (!item) return res.status(404).json({ error: 'Not found' });
  res.json(item);
}

export async function deleteModel(req, res) {
  const { id } = req.params;
  const item = await HeritageModel.findOne({ where: { id, uploadedBy: req.user.id } });
  if (!item) return res.status(404).json({ error: 'Not found' });
  await item.destroy();
  res.status(204).end();
}

export async function createModel(req, res) {
  const { title, description, filePath } = req.body;
  
  if (!title || !filePath) {
    return res.status(400).json({ success: false, message: 'Title and filePath are required' });
  }

  try {
    const fileName = path.basename(filePath);
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    
    const model = await HeritageModel.create({
      title,
      description: description || null,
      slug: slug,
      createdBy: req.user.id,
      fileName: fileName,
      fileSize: 0, // We don't have the actual file size
      fileHash: 'manual-upload', // Placeholder hash
      fileFormat: path.extname(filePath).substring(1),
      filePath: filePath,
      uploadedBy: req.user.id,
    });
    
    res.status(201).json({ success: true, model });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}



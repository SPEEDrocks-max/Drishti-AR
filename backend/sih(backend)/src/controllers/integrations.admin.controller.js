import { HeritageModel } from '../models/HeritageModel.js';

export async function listAll(req, res, next) {
  try {
    const rows = await HeritageModel.findAll({ order: [['createdAt', 'DESC']] });
    return res.json(rows);
  } catch (err) {
    return next(err);
  }
}

export async function verify(req, res, next) {
  try {
    const { id } = req.params;
    const model = await HeritageModel.findByPk(id);
    if (!model) return res.status(404).json({ error: 'Not found' });
    model.set({ verified: true, verifiedBy: req.user ? req.user.id : null, verifiedAt: new Date() });
    await model.save();
    return res.json({ success: true, id: model.id, verified: model.verified });
  } catch (err) {
    return next(err);
  }
}



import { sequelize } from '../config/database.js';

export async function health(req, res) {
  try {
    await sequelize.authenticate();
    return res.json({ success: true, status: 'ok' });
  } catch (e) {
    return res.status(500).json({ success: false, status: 'error' });
  }
}


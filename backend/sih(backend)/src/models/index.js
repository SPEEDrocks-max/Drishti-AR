import { sequelize } from '../config/db.js';
import { User } from './user.js';
import { HeritageModel } from './HeritageModel.js';

export async function syncDatabase() {
  await sequelize.sync();
}

export {
  sequelize,
  User,
  HeritageModel,
};


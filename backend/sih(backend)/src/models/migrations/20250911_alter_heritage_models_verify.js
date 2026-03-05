import { sequelize } from '../../config/db.js';
import { DataTypes } from 'sequelize';

export async function up() {
  const qi = sequelize.getQueryInterface();
  await qi.addColumn('heritage_models', 'verified', { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false });
  await qi.addColumn('heritage_models', 'verified_by', { type: DataTypes.UUID, allowNull: true });
  await qi.addColumn('heritage_models', 'verified_at', { type: DataTypes.DATE, allowNull: true });
}

export async function down() {
  const qi = sequelize.getQueryInterface();
  await qi.removeColumn('heritage_models', 'verified');
  await qi.removeColumn('heritage_models', 'verified_by');
  await qi.removeColumn('heritage_models', 'verified_at');
}



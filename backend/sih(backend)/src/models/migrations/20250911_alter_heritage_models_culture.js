import { sequelize } from '../../config/db.js';
import { DataTypes } from 'sequelize';

export async function up() {
  const qi = sequelize.getQueryInterface();
  await qi.addColumn('heritage_models', 'cultural_significance', { type: DataTypes.TEXT, allowNull: true });
  await qi.addColumn('heritage_models', 'scientific_notes', { type: DataTypes.TEXT, allowNull: true });
  await qi.addColumn('heritage_models', 'conservation_status', { type: DataTypes.STRING, allowNull: true });
  await qi.addColumn('heritage_models', 'parts', { type: DataTypes.JSONB, allowNull: true });
}

export async function down() {
  const qi = sequelize.getQueryInterface();
  await qi.removeColumn('heritage_models', 'cultural_significance');
  await qi.removeColumn('heritage_models', 'scientific_notes');
  await qi.removeColumn('heritage_models', 'conservation_status');
  await qi.removeColumn('heritage_models', 'parts');
}



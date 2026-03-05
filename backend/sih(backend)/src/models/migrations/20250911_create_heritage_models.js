import { sequelize } from '../../config/db.js';
import { DataTypes } from 'sequelize';

export async function up() {
  const qi = sequelize.getQueryInterface();
  await qi.createTable('heritage_models', {
    id: { type: DataTypes.UUID, primaryKey: true, allowNull: false },
    slug: { type: DataTypes.STRING, allowNull: false, unique: true },
    title: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    created_by: { type: DataTypes.STRING, allowNull: false },
    uploaded_at: { type: DataTypes.DATE, allowNull: false },
    file_name: { type: DataTypes.STRING, allowNull: false },
    file_size: { type: DataTypes.BIGINT, allowNull: false },
    file_hash: { type: DataTypes.STRING, allowNull: false },
    file_format: { type: DataTypes.STRING, allowNull: false },
    file_path: { type: DataTypes.STRING, allowNull: true },
    model_dimensions: { type: DataTypes.JSONB, allowNull: true },
    bounding_box: { type: DataTypes.JSONB, allowNull: true },
    geolocation: { type: DataTypes.JSONB, allowNull: true },
    license: { type: DataTypes.JSONB, allowNull: true },
    source_url: { type: DataTypes.STRING, allowNull: true },
    attribution: { type: DataTypes.STRING, allowNull: true },
    thumbnails: { type: DataTypes.JSONB, allowNull: true },
    lods: { type: DataTypes.JSONB, allowNull: true },
    derived_assets: { type: DataTypes.JSONB, allowNull: true },
    metadata_version: { type: DataTypes.STRING, allowNull: false },
    authors: { type: DataTypes.JSONB, allowNull: true },
    rights: { type: DataTypes.STRING, allowNull: true },
    uploaded_by: { type: DataTypes.UUID, allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  });
}

export async function down() {
  const qi = sequelize.getQueryInterface();
  await qi.dropTable('heritage_models');
}



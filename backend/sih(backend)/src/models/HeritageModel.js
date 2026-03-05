import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/db.js';

export class HeritageModel extends Model {}

HeritageModel.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    slug: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    createdBy: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'created_by',
    },
    uploadedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'uploaded_at',
      defaultValue: DataTypes.NOW,
    },
    fileName: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'file_name',
    },
    fileSize: {
      type: DataTypes.BIGINT,
      allowNull: false,
      field: 'file_size',
    },
    fileHash: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'file_hash',
    },
    fileFormat: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'file_format',
    },
    filePath: {
      type: DataTypes.STRING,
      allowNull: true,
      field: 'file_path',
    },
    modelDimensions: {
      type: DataTypes.JSONB,
      allowNull: true,
      field: 'model_dimensions',
    },
    boundingBox: {
      type: DataTypes.JSONB,
      allowNull: true,
      field: 'bounding_box',
    },
    geolocation: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
    license: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
    sourceUrl: {
      type: DataTypes.STRING,
      allowNull: true,
      field: 'source_url',
    },
    attribution: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    thumbnails: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
    LODs: {
      type: DataTypes.JSONB,
      allowNull: true,
      field: 'lods',
    },
    derivedAssets: {
      type: DataTypes.JSONB,
      allowNull: true,
      field: 'derived_assets',
    },
    culturalSignificance: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'cultural_significance',
    },
    scientificNotes: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'scientific_notes',
    },
    conservationStatus: {
      type: DataTypes.STRING,
      allowNull: true,
      field: 'conservation_status',
    },
    parts: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
    metadataVersion: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'metadata_version',
      defaultValue: '1.0.0',
    },
    authors: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
    rights: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    uploadedBy: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'uploaded_by',
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'created_at',
      defaultValue: DataTypes.NOW,
    },
    verified: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    verifiedBy: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'verified_by',
    },
    verifiedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'verified_at',
    },
  },
  {
    sequelize,
    modelName: 'HeritageModel',
    tableName: 'heritage_models',
    timestamps: false,
    underscored: true,
  }
);



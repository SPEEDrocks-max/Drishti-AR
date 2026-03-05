import { HeritageModel } from '../models/HeritageModel.js';

function validateMetadata(body) {
  const required = [
    'id','title','slug','description','created_by','uploaded_at','file_name','file_size','file_hash','file_format',
    'model_dimensions','bounding_box','geolocation','license','source_url','attribution','thumbnails','LODs','derived_assets','metadata_version'
  ];
  for (const key of required) {
    if (body[key] == null) {
      return `Missing required field: ${key}`;
    }
  }
  return null;
}

export async function listMetadata(req, res, next) {
  try {
    const rows = await HeritageModel.findAll({ order: [['createdAt', 'DESC']] });
    return res.json(rows);
  } catch (err) {
    return next(err);
  }
}

export async function getMetadataById(req, res, next) {
  try {
    const { id } = req.params;
    const row = await HeritageModel.findByPk(id);
    if (!row) return res.status(404).json({ error: 'Not found' });
    return res.json(row);
  } catch (err) {
    return next(err);
  }
}

export async function createMetadata(req, res, next) {
  try {
    const error = validateMetadata(req.body || {});
    if (error) return res.status(400).json({ error });

    const b = req.body;
    const created = await HeritageModel.create({
      id: b.id,
      slug: b.slug,
      title: b.title,
      description: b.description,
      createdBy: b.created_by,
      uploadedAt: b.uploaded_at,
      fileName: b.file_name,
      fileSize: b.file_size,
      fileHash: b.file_hash,
      fileFormat: b.file_format,
      filePath: b.file_path || null,
      modelDimensions: b.model_dimensions,
      boundingBox: b.bounding_box,
      geolocation: b.geolocation,
      license: b.license,
      sourceUrl: b.source_url,
      attribution: b.attribution,
      thumbnails: b.thumbnails,
      LODs: b.LODs,
      derivedAssets: b.derived_assets,
      metadataVersion: b.metadata_version,
      authors: b.authors || null,
      rights: b.rights || null,
      culturalSignificance: b.cultural_significance || null,
      scientificNotes: b.scientific_notes || null,
      conservationStatus: b.conservation_status || null,
      parts: b.parts || null,
      uploadedBy: req.user ? req.user.id : null,
    });
    return res.status(201).json(created);
  } catch (err) {
    return next(err);
  }
}



Metadata JSON Schema
====================

Version: 1.0.0 (metadata_version)

JSON Schema (informal, exact fields and types)
----------------------------------------------
- id: string (uuid or database id)
- title: string
- slug: string (kebab-case unique identifier)
- description: string
- created_by: string (user id or name)
- uploaded_at: string (ISO 8601 datetime)
- file_name: string
- file_size: number (bytes)
- file_hash: string (sha256 hex lowercase)
- file_format: string (e.g., "glb" | "gltf" | "obj")
- model_dimensions: object
  - width: number (units: meters)
  - height: number (meters)
  - depth: number (meters)
- bounding_box: object
  - min: [number, number, number]
  - max: [number, number, number]
- geolocation: object
  - lat: number
  - lng: number
- license: object
  - type: string (SPDX or human-readable, e.g., "CC-BY-4.0")
  - url: string (URL)
- source_url: string (URL)
- attribution: string
- thumbnails: array of objects
  - url: string (URL)
  - width: number (px)
  - height: number (px)
  - type: string (e.g., "image/webp")
- LODs: array of objects (Level of Detail variants)
  - url: string (URL or path)
  - face_count: number
  - file_size: number (bytes)
  - file_hash: string (sha256)
  - file_format: string
- derived_assets: array of objects
  - type: string (e.g., "preview", "wireframe", "pointcloud")
  - url: string (URL or path)
  - file_size: number (bytes)
  - file_hash: string (sha256)
  - file_format: string
- metadata_version: string (e.g., "1.0.0")


- cultural_significance: string
- scientific_notes: string
- conservation_status: string
- parts: array of objects
  - id: string
  - name: string
  - description: string
  - iconography: string
  - symbolism: string
  - period: string
  - measurements: { width:number, height:number, depth:number }
  - materials: string
  - references: string[]

Required fields
---------------
id, title, slug, description, created_by, uploaded_at, file_name, file_size, file_hash, file_format, model_dimensions, bounding_box, geolocation, license, source_url, attribution, thumbnails, LODs, derived_assets, metadata_version

Sample JSON
-----------
```json
{
  "id": "8d8c4b78-7c0a-4d1f-97f1-9b8c1a3a2b67",
  "title": "Konark Wheel Scan",
  "slug": "konark-wheel-scan",
  "description": "High-resolution 3D scan of the Konark wheel monument.",
  "created_by": "pratham.gupta",
  "uploaded_at": "2025-09-11T10:30:00.000Z",
  "file_name": "konarkwheel.glb",
  "file_size": 128734567,
  "file_hash": "a3b1c2d4e5f67890123456789abcdef0123456789abcdef0123456789abcdef",
  "file_format": "glb",
  "model_dimensions": { "width": 3.2, "height": 3.2, "depth": 0.6 },
  "bounding_box": { "min": [-1.6, 0.0, -0.3], "max": [1.6, 3.2, 0.3] },
  "geolocation": { "lat": 19.8876, "lng": 86.0945 },
  "license": { "type": "CC-BY-4.0", "url": "https://creativecommons.org/licenses/by/4.0/" },
  "source_url": "https://example.com/models/konarkwheel",
  "attribution": "Scan by Heritage Team, 2025",
  "thumbnails": [
    { "url": "/media/konarkwheel/thumbnail-512.webp", "width": 512, "height": 512, "type": "image/webp" },
    { "url": "/media/konarkwheel/thumbnail-1024.webp", "width": 1024, "height": 1024, "type": "image/webp" }
  ],
  "LODs": [
    { "url": "/media/konarkwheel/konarkwheel_lod0.glb", "face_count": 1200000, "file_size": 120000000, "file_hash": "d1c2...", "file_format": "glb" },
    { "url": "/media/konarkwheel/konarkwheel_lod1.glb", "face_count": 300000, "file_size": 45000000, "file_hash": "e2f3...", "file_format": "glb" }
  ],
  "derived_assets": [
    { "type": "preview", "url": "/media/konarkwheel/preview.glb", "file_size": 5000000, "file_hash": "f4a5...", "file_format": "glb" },
    { "type": "pointcloud", "url": "/media/konarkwheel/pointcloud.ply", "file_size": 15000000, "file_hash": "0a1b...", "file_format": "ply" }
  ],
  "cultural_significance": "Represents the chariot of Surya; the 24 wheels are believed to denote time and cosmic order. Extensive carvings depict daily life and celestial motifs.",
  "scientific_notes": "Solar alignment hypotheses suggest the temple was oriented to capture dawn light; the wheel geometry exhibits near-perfect radial symmetry allowing didactic explanations of ancient time-keeping.",
  "conservation_status": "Fragile; ongoing conservation under ASI guidelines.",
  "parts": [
    {
      "id": "wheel-north-01",
      "name": "Northern Wheel A",
      "description": "One of the 24 carved wheels with detailed spokes and hub reliefs.",
      "iconography": "Lotus motifs, apsaras, musicians on spokes.",
      "symbolism": "Temporal cycles; Sun's chariot.",
      "period": "13th century",
      "measurements": { "width": 3.2, "height": 3.2, "depth": 0.6 },
      "materials": "Khondalite sandstone",
      "references": ["https://whc.unesco.org/en/list/246/"]
    }
  ],
  "metadata_version": "1.0.0"
}
```



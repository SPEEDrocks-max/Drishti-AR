Backend (Node.js + Express + PostgreSQL)

Setup
1) Copy .env.example to .env and fill values
2) Ensure PostgreSQL is running and DB exists (DB_NAME)
3) Install dependencies: npm install
4) Start dev: npm run dev

API
- POST /api/auth/register { email, password, name }
- POST /api/auth/login { email, password }
- GET /api/models (auth)
- POST /api/models/upload (auth) multipart/form-data field: file
- GET /api/models/:id (auth)
- DELETE /api/models/:id (auth)

Static
- GET /models/<filename>

# Node.js + Express + PostgreSQL Backend

Features:
- JWT authentication
- REST API endpoints
- File upload for 3D models (.gltf, .glb, .obj)
- Serves static models from /models
- Env vars via dotenv
- PostgreSQL via Sequelize
- Logging and error handling middleware

Run locally:
1. Create `.env` with PORT, DATABASE_URL, JWT_SECRET, UPLOAD_DIR
2. `npm install`
3. `npm run dev`

Endpoints:
- POST /api/auth/register
- POST /api/auth/login
- GET /api/auth/me
- GET /api/files
- POST /api/files/upload
- GET /api/health


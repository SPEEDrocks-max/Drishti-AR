import fs from 'fs';
import path from 'path';
process.env.NODE_ENV = 'test';
process.env.DB_DIALECT = 'sqlite';
process.env.SQLITE_STORAGE = ':memory:';
process.env.JWT_SECRET = 'test_secret';
process.env.MODELS_DIR = path.resolve(process.cwd(), 'tmp_test_models');

beforeAll(() => {
  if (!fs.existsSync(process.env.MODELS_DIR)) fs.mkdirSync(process.env.MODELS_DIR, { recursive: true });
});

afterAll(() => {
  try {
    fs.rmSync(process.env.MODELS_DIR, { recursive: true, force: true });
  } catch {}
});



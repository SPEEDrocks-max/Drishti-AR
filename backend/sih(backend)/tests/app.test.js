import request from 'supertest';
import path from 'path';
import fs from 'fs';
import { app } from '../server.js';
import { sequelize } from '../src/config/db.js';

let server;

beforeAll(async () => {
  await sequelize.sync({ force: true });
  server = app.listen(0);
});

afterAll(async () => {
  await sequelize.close();
  if (server) server.close();
});

beforeEach(async () => {
  await sequelize.sync({ force: true });
});

describe('Health check', () => {
  it('GET /health -> { status: "ok" }', async () => {
    const res = await request(server).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });
});

describe('Authentication', () => {
  it('POST /auth/register -> creates a new user', async () => {
    const res = await request(server)
      .post('/auth/register')
      .send({ email: 'user@example.com', password: 'secret', name: 'User' });
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('token');
    expect(res.body).toHaveProperty('user');
  });

  it('POST /auth/login -> returns JWT token', async () => {
    await request(server).post('/auth/register').send({ email: 'user2@example.com', password: 'secret', name: 'User2' });
    const res = await request(server).post('/auth/login').send({ email: 'user2@example.com', password: 'secret' });
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('token');
  });
});

describe('Protected routes', () => {
  let token;

  beforeEach(async () => {
    await request(server).post('/auth/register').send({ email: 't@example.com', password: 'secret', name: 'T' });
    const res = await request(server).post('/auth/login').send({ email: 't@example.com', password: 'secret' });
    token = res.body.token;
  });

  it('GET /api/models without token -> 401', async () => {
    const res = await request(server).get('/api/models');
    expect(res.statusCode).toBe(401);
  });

  it('GET /api/models with valid token -> 200 and array', async () => {
    const res = await request(server).get('/api/models').set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(0);
  });

  it('GET /api/models with invalid token -> 401', async () => {
    const res = await request(server).get('/api/models').set('Authorization', 'Bearer invalid.token.here');
    expect(res.statusCode).toBe(401);
  });
});

describe('Model upload', () => {
  let token;

  beforeEach(async () => {
    await request(server).post('/auth/register').send({ email: 'u@example.com', password: 'secret', name: 'U' });
    const res = await request(server).post('/auth/login').send({ email: 'u@example.com', password: 'secret' });
    token = res.body.token;
  });

  it('POST /api/models/upload with .glb -> saves and returns metadata', async () => {
    const samplePath = path.resolve(process.env.MODELS_DIR, 'sample.glb');
    fs.writeFileSync(samplePath, 'glTF');
    const res = await request(server)
      .post('/api/models/upload')
      .set('Authorization', `Bearer ${token}`)
      .attach('file', samplePath)
      .field('title', 'My Model')
      .field('description', 'Test desc');
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body).toHaveProperty('filePath');
    expect(res.body.filePath).toMatch(/\/models\//);

    const list = await request(server).get('/api/models').set('Authorization', `Bearer ${token}`);
    expect(list.statusCode).toBe(200);
    expect(Array.isArray(list.body)).toBe(true);
    expect(list.body.length).toBeGreaterThanOrEqual(1);

    const got = await request(server).get(`/api/models/${res.body.id}`).set('Authorization', `Bearer ${token}`);
    expect(got.statusCode).toBe(200);
    expect(got.body.id).toBe(res.body.id);
    expect(got.body.filePath).toMatch(/\/models\//);
  });

  it('POST /api/models/upload with non-3D -> 400', async () => {
    const txt = path.resolve(process.env.MODELS_DIR, 'bad.txt');
    fs.writeFileSync(txt, 'hello');
    const res = await request(server)
      .post('/api/models/upload')
      .set('Authorization', `Bearer ${token}`)
      .attach('file', txt);
    expect(res.statusCode).toBe(400);
  });
});



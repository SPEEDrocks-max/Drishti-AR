import request from 'supertest';
import path from 'path';
import fs from 'fs';
import { app } from '../server.js';
import { sequelize } from '../src/config/db.js';

let server;
let token;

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
  await request(server).post('/auth/register').send({ email: 'u@example.com', password: 'secret' });
  const res = await request(server).post('/auth/login').send({ email: 'u@example.com', password: 'secret' });
  token = res.body.token;
});

describe('Models API', () => {
  it('returns empty array initially', async () => {
    const res = await request(server).get('/api/models').set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(0);
  });

  it('uploads a valid .glb and persists metadata', async () => {
    const samplePath = path.resolve(process.env.MODELS_DIR, 'sample.glb');
    fs.writeFileSync(samplePath, 'glTF');
    const up = await request(server)
      .post('/api/models/upload')
      .set('Authorization', `Bearer ${token}`)
      .attach('file', samplePath)
      .field('title', 'Sample Model')
      .field('description', 'Desc');
    expect(up.statusCode).toBe(201);
    expect(up.body).toHaveProperty('id');
    expect(up.body.filePath).toMatch(/\/models\//);

    const list = await request(server).get('/api/models').set('Authorization', `Bearer ${token}`);
    expect(list.statusCode).toBe(200);
    expect(list.body.length).toBe(1);

    const id = up.body.id;
    const got = await request(server).get(`/api/models/${id}`).set('Authorization', `Bearer ${token}`);
    expect(got.statusCode).toBe(200);
    expect(got.body.id).toBe(id);
    expect(got.body.filePath).toMatch(/\/models\//);
  });

  it('rejects non-3D file with 400', async () => {
    const txt = path.resolve(process.env.MODELS_DIR, 'bad.txt');
    fs.writeFileSync(txt, 'hello');
    const res = await request(server)
      .post('/api/models/upload')
      .set('Authorization', `Bearer ${token}`)
      .attach('file', txt);
    expect(res.statusCode).toBe(400);
  });
});



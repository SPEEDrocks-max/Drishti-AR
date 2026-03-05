import request from 'supertest';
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

describe('User Authentication', () => {
  it('registers a new user', async () => {
    const res = await request(server)
      .post('/auth/register')
      .send({ email: 'a@example.com', password: 'secret', name: 'A' });
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('token');
  });

  it('prevents duplicate email registration', async () => {
    await request(server).post('/auth/register').send({ email: 'dup@example.com', password: 'x' });
    const res = await request(server).post('/auth/register').send({ email: 'dup@example.com', password: 'x' });
    expect([400, 409]).toContain(res.statusCode);
  });

  it('logs in returning a JWT token', async () => {
    await request(server).post('/auth/register').send({ email: 'b@example.com', password: 'secret' });
    const res = await request(server).post('/auth/login').send({ email: 'b@example.com', password: 'secret' });
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('token');
  });

  it('rejects access to protected route without token', async () => {
    const res = await request(server).get('/api/models');
    expect(res.statusCode).toBe(401);
  });

  it('rejects access with invalid token', async () => {
    const res = await request(server).get('/api/models').set('Authorization', 'Bearer invalid');
    expect(res.statusCode).toBe(401);
  });
});



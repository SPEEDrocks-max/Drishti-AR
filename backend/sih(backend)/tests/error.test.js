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

describe('Error Handling', () => {
  it('returns 404 JSON for invalid routes', async () => {
    const res = await request(server).get('/no-such-route');
    expect(res.statusCode).toBe(404);
    expect(res.body).toHaveProperty('error');
  });

  it('returns 500 JSON for server errors', async () => {
    const res = await request(server).get('/__test__/error');
    expect(res.statusCode).toBe(500);
    expect(res.body).toHaveProperty('error');
  });
});



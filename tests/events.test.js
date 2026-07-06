const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app');

beforeAll(async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/eventhub_test');
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

describe('GET /api/events', () => {
  it('doit retourner un tableau JSON avec code 200', async () => {
    const res = await request(app).get('/api/events');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});

describe('POST /api/events', () => {
  it('doit retourner 401 sans token JWT', async () => {
    const res = await request(app)
      .post('/api/events')
      .send({
        title: 'Test',
        description: 'Description test',
        date: '2026-09-01',
        location: 'EEMI',
        category: 'atelier',
      });
    expect(res.statusCode).toBe(401);
  });

  it('doit retourner 400 avec des données invalides et un token valide', async () => {
    const jwt = require('jsonwebtoken');
    const token = jwt.sign(
      { userId: new mongoose.Types.ObjectId(), name: 'Test', email: 'test@test.com' },
      process.env.JWT_SECRET || 'eventhub_super_secret_key_2026',
      { expiresIn: '1h' }
    );

    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'AB',
        description: 'Court',
        date: 'pas-une-date',
        location: '',
        category: 'invalide',
      });

    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('error');
    expect(res.body).toHaveProperty('details');
  });
});

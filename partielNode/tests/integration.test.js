const request = require('supertest');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const app = require('../app');

let token;
let eventId;

beforeAll(async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/eventhub_integration_test');
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

// ─────────────────────────────────────────────
// AUTH
// ─────────────────────────────────────────────

describe('POST /api/auth/register', () => {
  it('201 — crée un compte avec des données valides', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Alice Dupont',
      email: 'alice@eemi.com',
      password: 'secret123',
    });
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('user');
    expect(res.body.user).not.toHaveProperty('passwordHash');
    expect(res.body.user).not.toHaveProperty('password');
  });

  it('400 — email déjà utilisé', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Alice Dupont',
      email: 'alice@eemi.com',
      password: 'secret123',
    });
    expect(res.statusCode).toBe(400);
  });

  it('400 — données invalides (mot de passe trop court)', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Bob',
      email: 'bob@eemi.com',
      password: '123',
    });
    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('details');
  });
});

describe('POST /api/auth/login', () => {
  it('200 — retourne un token JWT', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'alice@eemi.com',
      password: 'secret123',
    });
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('token');
    token = res.body.token;
  });

  it('401 — mauvais mot de passe', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'alice@eemi.com',
      password: 'mauvais',
    });
    expect(res.statusCode).toBe(401);
  });

  it('401 — email inconnu', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'inconnu@eemi.com',
      password: 'secret123',
    });
    expect(res.statusCode).toBe(401);
  });
});

// ─────────────────────────────────────────────
// EVENTS — LECTURE (sans auth)
// ─────────────────────────────────────────────

describe('GET /api/events', () => {
  it('200 — retourne un tableau JSON', async () => {
    const res = await request(app).get('/api/events');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});

// ─────────────────────────────────────────────
// EVENTS — CRÉATION (avec auth)
// ─────────────────────────────────────────────

describe('POST /api/events', () => {
  it('401 — sans token', async () => {
    const res = await request(app).post('/api/events').send({
      title: 'Test Event',
      description: 'Description longue',
      date: '2026-09-15',
      location: 'EEMI',
      category: 'atelier',
    });
    expect(res.statusCode).toBe(401);
  });

  it('401 — token invalide', async () => {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', 'Bearer token_bidon')
      .send({ title: 'Test' });
    expect(res.statusCode).toBe(401);
  });

  it('400 — titre trop court (< 3 caractères)', async () => {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'AB',
        description: 'Description suffisamment longue',
        date: '2026-09-15',
        location: 'EEMI',
        category: 'atelier',
      });
    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('details');
  });

  it('400 — description trop courte (< 10 caractères)', async () => {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Titre OK',
        description: 'Court',
        date: '2026-09-15',
        location: 'EEMI',
        category: 'atelier',
      });
    expect(res.statusCode).toBe(400);
  });

  it('400 — catégorie invalide', async () => {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Titre valide',
        description: 'Description valide et longue',
        date: '2026-09-15',
        location: 'EEMI',
        category: 'invalide',
      });
    expect(res.statusCode).toBe(400);
  });

  it('400 — date au mauvais format', async () => {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Titre valide',
        description: 'Description valide et longue',
        date: 'pas-une-date',
        location: 'EEMI',
        category: 'atelier',
      });
    expect(res.statusCode).toBe(400);
  });

  it('201 — crée un event avec données valides (atelier)', async () => {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Atelier Vue.js',
        description: 'Introduction à Vue 3 et la Composition API',
        date: '2026-09-15',
        location: 'EEMI Paris',
        category: 'atelier',
        capacity: 25,
      });
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('_id');
    expect(res.body.title).toBe('Atelier Vue.js');
    expect(res.body.category).toBe('atelier');
    expect(res.body.capacity).toBe(25);
    eventId = res.body._id;
  });

  it('201 — crée un event avec capacité par défaut à 30', async () => {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Conférence IA 2026',
        description: 'Les dernières avancées en intelligence artificielle',
        date: '2026-10-01',
        location: 'EEMI Amphi',
        category: 'conference',
      });
    expect(res.statusCode).toBe(201);
    expect(res.body.capacity).toBe(30);
  });
});

// ─────────────────────────────────────────────
// EVENTS — FILTRES
// ─────────────────────────────────────────────

describe('GET /api/events avec filtres', () => {
  it('filtre ?category=atelier — retourne 1 event', async () => {
    const res = await request(app).get('/api/events?category=atelier');
    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].category).toBe('atelier');
  });

  it('filtre ?category=conference — retourne 1 event', async () => {
    const res = await request(app).get('/api/events?category=conference');
    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBe(1);
  });

  it('filtre ?q=vue — retourne le bon event', async () => {
    const res = await request(app).get('/api/events?q=vue');
    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].title).toMatch(/vue/i);
  });

  it('filtre ?q=intelligence — retourne la conférence', async () => {
    const res = await request(app).get('/api/events?q=intelligence');
    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBe(1);
  });
});

// ─────────────────────────────────────────────
// EVENTS — PAR ID
// ─────────────────────────────────────────────

describe('GET /api/events/:id', () => {
  it('200 — retourne le bon event', async () => {
    const res = await request(app).get(`/api/events/${eventId}`);
    expect(res.statusCode).toBe(200);
    expect(res.body._id).toBe(eventId);
    expect(res.body).toHaveProperty('title');
    expect(res.body).toHaveProperty('description');
    expect(res.body).toHaveProperty('date');
    expect(res.body).toHaveProperty('location');
    expect(res.body).toHaveProperty('category');
    expect(res.body).toHaveProperty('capacity');
  });

  it('404 — ID inexistant', async () => {
    const fakeId = new mongoose.Types.ObjectId();
    const res = await request(app).get(`/api/events/${fakeId}`);
    expect(res.statusCode).toBe(404);
  });

  it('400 — ID malformé', async () => {
    const res = await request(app).get('/api/events/id_bidon');
    expect(res.statusCode).toBe(400);
  });
});

// ─────────────────────────────────────────────
// EVENTS — SUPPRESSION
// ─────────────────────────────────────────────

describe('DELETE /api/events/:id', () => {
  it('401 — sans token', async () => {
    const res = await request(app).delete(`/api/events/${eventId}`);
    expect(res.statusCode).toBe(401);
  });

  it('200 — supprime avec token valide', async () => {
    const res = await request(app)
      .delete(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('message');
  });

  it('404 — event déjà supprimé', async () => {
    const res = await request(app)
      .delete(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(404);
  });
});

// ─────────────────────────────────────────────
// ROUTES INCONNUES
// ─────────────────────────────────────────────

describe('Routes inconnues', () => {
  it('404 — route inexistante', async () => {
    const res = await request(app).get('/api/unknown');
    expect(res.statusCode).toBe(404);
  });
});

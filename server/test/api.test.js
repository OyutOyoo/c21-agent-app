import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';

let mongo, app, adminToken, agentToken, agent2Token;

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  app = createApp();
});

after(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

test('first register becomes admin, second is blocked', async () => {
  const r = await request(app).post('/api/auth/register').send({ name: 'A', email: 'a@x.mn', password: 'secret1' });
  assert.equal(r.status, 201);
  assert.equal(r.body.user.role, 'admin');
  assert.equal(r.body.user.password, undefined);
  adminToken = r.body.token;
  const r2 = await request(app).post('/api/auth/register').send({ name: 'B', email: 'b@x.mn', password: 'secret1' });
  assert.equal(r2.status, 403);
});

test('admin creates agents, agents log in', async () => {
  for (const email of ['ag1@x.mn', 'ag2@x.mn']) {
    const r = await request(app).post('/api/users').set('Authorization', `Bearer ${adminToken}`)
      .send({ name: email, email, password: 'secret1' });
    assert.equal(r.status, 201);
  }
  const l1 = await request(app).post('/api/auth/login').send({ email: 'ag1@x.mn', password: 'secret1' });
  const l2 = await request(app).post('/api/auth/login').send({ email: 'ag2@x.mn', password: 'secret1' });
  assert.equal(l1.status, 200);
  agentToken = l1.body.token;
  agent2Token = l2.body.token;
  const bad = await request(app).post('/api/auth/login').send({ email: 'ag1@x.mn', password: 'nope' });
  assert.equal(bad.status, 401);
  const forbidden = await request(app).post('/api/users').set('Authorization', `Bearer ${agentToken}`)
    .send({ name: 'x', email: 'x@x.mn', password: 'secret1' });
  assert.equal(forbidden.status, 403);
});

test('property/client/showing/deal flow with agent scoping and dashboard', async () => {
  const auth = { Authorization: `Bearer ${agentToken}` };
  const p = await request(app).post('/api/properties').set(auth).send({ title: 'Bair', price: 100_000_000, rooms: 2 });
  assert.equal(p.status, 201);
  const c = await request(app).post('/api/clients').set(auth).send({ name: 'Saraa', phone: '88001122' });
  assert.equal(c.status, 201);

  const note = await request(app).post(`/api/clients/${c.body._id}/notes`).set(auth).send({ text: 'Zalgasan' });
  assert.equal(note.body.notes.length, 1);

  const s = await request(app).post('/api/showings').set(auth)
    .send({ property: p.body._id, client: c.body._id, scheduledAt: new Date(Date.now() + 864e5) });
  assert.equal(s.status, 201);
  assert.equal(s.body.property.title, 'Bair');

  const d = await request(app).post('/api/deals').set(auth)
    .send({ property: p.body._id, client: c.body._id, amount: 100_000_000, commissionRate: 2 });
  assert.equal(d.body.commission, 2_000_000);
  const won = await request(app).patch(`/api/deals/${d.body._id}`).set(auth).send({ stage: 'closed_won' });
  assert.ok(won.body.closedAt);

  // Other agent cannot see or reference these records.
  const auth2 = { Authorization: `Bearer ${agent2Token}` };
  assert.equal((await request(app).get('/api/properties').set(auth2)).body.total, 0);
  assert.equal((await request(app).get(`/api/properties/${p.body._id}`).set(auth2)).status, 404);
  const steal = await request(app).post('/api/deals').set(auth2)
    .send({ property: p.body._id, client: c.body._id, amount: 1 });
  assert.equal(steal.status, 400);

  // Admin sees everything.
  assert.equal((await request(app).get('/api/properties').set({ Authorization: `Bearer ${adminToken}` })).body.total, 1);

  const filtered = await request(app).get('/api/properties?minPrice=200000000').set(auth);
  assert.equal(filtered.body.total, 0);

  const dash = await request(app).get('/api/dashboard').set(auth);
  assert.equal(dash.status, 200);
  assert.equal(dash.body.thisMonth.dealsWon, 1);
  assert.equal(dash.body.thisMonth.commission, 2_000_000);
  assert.equal(dash.body.upcomingShowings.length, 1);
});

test('validation and auth errors', async () => {
  assert.equal((await request(app).get('/api/properties')).status, 401);
  const r = await request(app).post('/api/properties').set('Authorization', `Bearer ${agentToken}`).send({ title: 'x' });
  assert.equal(r.status, 400);
  const bad = await request(app).get('/api/properties/notanid').set('Authorization', `Bearer ${agentToken}`);
  assert.equal(bad.status, 400);
});

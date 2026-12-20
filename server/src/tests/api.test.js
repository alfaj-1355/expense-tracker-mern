process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';

const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../app');

let mongo;
beforeAll(async () => {
  // Use TEST_MONGO_URI if you have a local MongoDB; otherwise spin up an in-memory one.
  if (process.env.TEST_MONGO_URI) {
    await mongoose.connect(process.env.TEST_MONGO_URI);
  } else {
    mongo = await MongoMemoryServer.create();
    await mongoose.connect(mongo.getUri());
  }
}, 120000);
afterAll(async () => {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});
afterEach(async () => {
  await Promise.all(Object.values(mongoose.connection.collections).map((c) => c.deleteMany({})));
});

const signup = async (email = 'a@test.com') => {
  const res = await request(app).post('/api/auth/register').send({ name: 'Alfaj', email, password: 'secret123' });
  return res.body.token;
};
const auth = (t) => ({ Authorization: `Bearer ${t}` });

describe('Auth', () => {
  test('registers a user and returns a token (no password leaked)', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'Alfaj', email: 'a@test.com', password: 'secret123' });
    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.password).toBeUndefined();
  });

  test('rejects invalid input with 400', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: '', email: 'bad', password: '1' });
    expect(res.status).toBe(400);
    expect(res.body.errors.length).toBeGreaterThanOrEqual(3);
  });

  test('rejects duplicate email with 409', async () => {
    await signup();
    const res = await request(app).post('/api/auth/register').send({ name: 'X', email: 'a@test.com', password: 'secret123' });
    expect(res.status).toBe(409);
  });

  test('login works and wrong password gives 401', async () => {
    await signup();
    const ok = await request(app).post('/api/auth/login').send({ email: 'a@test.com', password: 'secret123' });
    expect(ok.status).toBe(200);
    const bad = await request(app).post('/api/auth/login').send({ email: 'a@test.com', password: 'wrongpass' });
    expect(bad.status).toBe(401);
  });

  test('protected routes need a token', async () => {
    expect((await request(app).get('/api/expenses')).status).toBe(401);
    expect((await request(app).get('/api/expenses').set(auth('garbage'))).status).toBe(401);
  });
});

describe('Expenses', () => {
  test('create, list, update, delete', async () => {
    const t = await signup();
    const created = await request(app).post('/api/expenses').set(auth(t)).send({ title: 'Lunch', amount: 150, category: 'Food' });
    expect(created.status).toBe(201);

    const list = await request(app).get('/api/expenses').set(auth(t));
    expect(list.body.total).toBe(1);

    const upd = await request(app).put(`/api/expenses/${created.body._id}`).set(auth(t)).send({ amount: 200 });
    expect(upd.body.amount).toBe(200);

    const del = await request(app).delete(`/api/expenses/${created.body._id}`).set(auth(t));
    expect(del.status).toBe(200);
    expect((await request(app).get('/api/expenses').set(auth(t))).body.total).toBe(0);
  });

  test('validation: negative amount, bad category, bad id', async () => {
    const t = await signup();
    expect((await request(app).post('/api/expenses').set(auth(t)).send({ title: 'x', amount: -5 })).status).toBe(400);
    expect((await request(app).post('/api/expenses').set(auth(t)).send({ title: 'x', amount: 5, category: 'Nope' })).status).toBe(400);
    expect((await request(app).delete('/api/expenses/123').set(auth(t))).status).toBe(400);
  });

  test("a user cannot read or modify another user's expense", async () => {
    const t1 = await signup('one@test.com');
    const t2 = await signup('two@test.com');
    const e = await request(app).post('/api/expenses').set(auth(t1)).send({ title: 'Secret', amount: 10 });

    expect((await request(app).get('/api/expenses').set(auth(t2))).body.total).toBe(0);
    expect((await request(app).put(`/api/expenses/${e.body._id}`).set(auth(t2)).send({ amount: 1 })).status).toBe(404);
    expect((await request(app).delete(`/api/expenses/${e.body._id}`).set(auth(t2))).status).toBe(404);
  });

  test('filters by category and search text', async () => {
    const t = await signup();
    await request(app).post('/api/expenses').set(auth(t)).send({ title: 'Bus pass', amount: 50, category: 'Transport' });
    await request(app).post('/api/expenses').set(auth(t)).send({ title: 'Pizza', amount: 300, category: 'Food' });
    expect((await request(app).get('/api/expenses?category=Food').set(auth(t))).body.total).toBe(1);
    expect((await request(app).get('/api/expenses?q=bus').set(auth(t))).body.items[0].title).toBe('Bus pass');
  });

  test('summary totals by category', async () => {
    const t = await signup();
    await request(app).post('/api/expenses').set(auth(t)).send({ title: 'a', amount: 100, category: 'Food' });
    await request(app).post('/api/expenses').set(auth(t)).send({ title: 'b', amount: 50, category: 'Food' });
    await request(app).post('/api/expenses').set(auth(t)).send({ title: 'c', amount: 25, category: 'Bills' });
    const res = await request(app).get('/api/expenses/summary').set(auth(t));
    expect(res.body.total).toBe(175);
    expect(res.body.byCategory[0]).toMatchObject({ category: 'Food', total: 150, count: 2 });
  });
});

describe('Misc', () => {
  test('unknown route returns 404 JSON', async () => {
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body.message).toMatch(/not found/i);
  });
});

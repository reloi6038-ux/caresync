const request = require('supertest');
const app = require('../server/app');

describe('Authentication', () => {
  const user = {
    fullName: 'Test User',
    email: 'test@caresync.test',
    phone: '+234 800 000 0000',
    password: 'TestPassword123!',
  };

  it('registers a new patient', async () => {
    const res = await request(app).post('/api/auth/register').send(user);
    expect(res.statusCode).toBe(201);
    expect(res.body.user.email).toBe(user.email);
    expect(res.body.user.role).toBe('patient');
  });

  it('rejects duplicate emails', async () => {
    await request(app).post('/api/auth/register').send(user);
    const res = await request(app).post('/api/auth/register').send(user);
    expect(res.statusCode).toBe(400);
  });

  it('logs in with correct credentials', async () => {
    await request(app).post('/api/auth/register').send(user);
    const res = await request(app).post('/api/auth/login').send({
      email: user.email,
      password: user.password,
    });
    expect(res.statusCode).toBe(200);
    expect(res.headers['set-cookie']).toBeDefined();
    expect(res.headers['set-cookie'][0]).toMatch(/caresync_token/);
  });

  it('rejects invalid passwords', async () => {
    await request(app).post('/api/auth/register').send(user);
    const res = await request(app).post('/api/auth/login').send({
      email: user.email,
      password: 'WrongPassword',
    });
    expect(res.statusCode).toBe(401);
  });
});
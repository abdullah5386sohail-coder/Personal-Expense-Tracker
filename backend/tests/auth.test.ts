import { describe, expect, it, vi } from 'vitest';
import { AUTH_LIMIT } from '../src/middleware/rate-limit.middleware.js';
import { PASSWORD, setup } from './helpers/setup.js';

const { supabase, api, newUser } = setup();

describe('registration', () => {
  it('registers a user and never returns the password', async () => {
    const res = await api().post('/api/auth/register').send({ email: ' New@Example.com ', password: PASSWORD });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      success: true,
      data: { user: { email: 'new@example.com' }, session: { tokenType: 'bearer' }, emailConfirmationRequired: false },
    });
    expect(JSON.stringify(res.body)).not.toContain(PASSWORD);
  });

  it.each([
    ['invalid email', { email: 'nope', password: PASSWORD }, 'email'],
    ['missing email', { password: PASSWORD }, 'email'],
    ['short password', { email: 'a@example.com', password: 'short' }, 'password'],
    ['password over 72 bytes', { email: 'a@example.com', password: 'é'.repeat(40) }, 'password'],
  ])('rejects %s', async (_name, body, field) => {
    const res = await api().post('/api/auth/register').send(body);
    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ success: false, errors: [{ field }] });
  });

  it('rejects an email that is already registered', async () => {
    const { email } = await newUser();
    await api().post('/api/auth/register').send({ email, password: PASSWORD }).expect(409);
  });

  it('reports when the email must be confirmed first', async () => {
    supabase.emailConfirmation = true;
    const res = await api().post('/api/auth/register').send({ email: 'c@example.com', password: PASSWORD });
    expect(res.status).toBe(201);
    expect(res.body.data).toEqual({ user: null, session: null, emailConfirmationRequired: true });
  });
});

describe('login and sessions', () => {
  it('logs in and identifies the user', async () => {
    const { id, email } = await newUser();
    const res = await api().post('/api/auth/login').send({ email, password: PASSWORD }).expect(200);
    const me = await api().get('/api/auth/me').set('Authorization', `Bearer ${res.body.data.session.accessToken}`);
    expect(me.body.data.user).toEqual({ id, email });
  });

  it('gives the same answer for a wrong password and an unknown email', async () => {
    const { email } = await newUser();
    const wrong = await api().post('/api/auth/login').send({ email, password: 'wrong-password' });
    const unknown = await api().post('/api/auth/login').send({ email: 'x@example.com', password: PASSWORD });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(unknown.body).toEqual(wrong.body);
  });

  it('refreshes a session, and rejects a used refresh token', async () => {
    const { session } = await newUser();
    const body = { refreshToken: session.refreshToken };
    const res = await api().post('/api/auth/refresh').send(body).expect(200);
    await api().get('/api/auth/me').set('Authorization', `Bearer ${res.body.data.session.accessToken}`).expect(200);
    await api().post('/api/auth/refresh').send(body).expect(401);
  });

  it('rejects the access token after logout', async () => {
    const { call } = await newUser();
    await call('post', '/api/auth/logout').expect(200);
    await call('get', '/api/auth/me').expect(401);
    await call('get', '/api/transactions').expect(401);
  });
});

describe('protected endpoints', () => {
  const ID = '3f2b8c1e-5d47-4a69-9b0c-7e1d2f3a4b5c';
  it.each([
    ['get', '/api/auth/me'],
    ['post', '/api/auth/logout'],
    ['get', '/api/transactions'],
    ['post', '/api/transactions'],
    ['get', `/api/transactions/${ID}`],
    ['put', `/api/transactions/${ID}`],
    ['delete', `/api/transactions/${ID}`],
    ['patch', `/api/transactions/${ID}`],
    ['get', '/api/expenses'],
    ['get', '/api/dashboard/summary'],
  ] as const)('%s %s needs a valid token', async (method, path) => {
    const { id, session } = await newUser();
    const [header, payload] = session.accessToken.split('.');
    const forged = `${header}.${payload}.${'A'.repeat(43)}`;
    const missing = await api()[method](path);
    expect(missing.status).toBe(401);
    expect(missing.body).toEqual({ success: false, message: 'A bearer access token is required', errors: [] });
    for (const token of ['garbage', forged, supabase.expiredToken(id)]) {
      const res = await api()[method](path).set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(401);
      expect(JSON.stringify(res.body)).not.toContain(token);
    }
  });
});

describe('app', () => {
  it('has a public health check', async () => {
    const res = await api().get('/api/health').expect(200);
    expect(res.body).toEqual({ success: true, message: 'API is running', data: { status: 'ok' } });
  });

  it('answers unknown endpoints and malformed JSON in the standard format', async () => {
    const missing = await api().get('/api/nope').expect(404);
    expect(missing.body).toEqual({ success: false, message: 'This endpoint does not exist', errors: [] });
    await api().post('/api/auth/login').type('json').send('{bad').expect(400);
  });

  it('allows only the configured frontend origin', async () => {
    const good = await api().get('/api/health').set('Origin', 'http://localhost:3000');
    const bad = await api().get('/api/health').set('Origin', 'https://evil.example');
    expect(good.headers['access-control-allow-origin']).toBe('http://localhost:3000');
    expect(bad.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('rate limits login attempts', async () => {
    const attempt = () => api().post('/api/auth/login').send({ email: 'x@example.com', password: 'wrong' });
    for (let i = 0; i < AUTH_LIMIT; i++) await attempt().expect(401);
    const res = await attempt();
    expect(res.status).toBe(429);
    expect(res.body).toMatchObject({ success: false, errors: [] });
  });

  it('hides internal details when Supabase is unreachable', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { call } = await newUser();
    supabase.offline = true;
    const res = await call('get', '/api/transactions');
    expect(res.status).toBe(500);
    expect(JSON.stringify(res.body)).not.toMatch(/fetch|stack|supabase/i);
  });
});

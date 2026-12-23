import express from 'express';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach } from 'vitest';
import type { Config } from '../../src/config/env.js';
import { createApp } from '../../src/create-app.js';
import { FakeSupabase } from './fake-supabase.js';

export const PASSWORD = 'correct-horse-battery';

const config: Config = {
  supabaseUrl: 'http://supabase.test',
  supabaseKey: 'anon-key',
  corsOrigins: ['http://localhost:3000'],
  onVercel: false,
};

export const groceries = {
  title: 'Groceries',
  amount: 1500,
  category: 'Food',
  date: '2026-12-23',
  type: 'Expense',
};

/** One database per test file; a new app (and fresh rate limits) per test. */
export function setup() {
  const supabase = new FakeSupabase();
  let app: ReturnType<typeof createApp>;
  let counter = 0;

  beforeAll(() => supabase.start());
  beforeEach(() => {
    supabase.emailConfirmation = false;
    supabase.offline = false;
    app = createApp(express(), config, supabase.fetch);
  });
  afterAll(() => supabase.pg.close());

  const api = () => request(app);

  /** Registers a new user and returns helpers that call the API as them. */
  async function newUser() {
    const email = `user${++counter}@example.com`;
    const res = await api().post('/api/auth/register').send({ email, password: PASSWORD }).expect(201);
    const { user, session } = res.body.data;
    const call = (method: 'get' | 'post' | 'put' | 'patch' | 'delete', path: string) =>
      api()[method](path).set('Authorization', `Bearer ${session.accessToken}`);
    const add = async (overrides: object = {}) =>
      (await call('post', '/api/transactions').send({ ...groceries, ...overrides }).expect(201)).body.data;
    const summary = async () => (await call('get', '/api/dashboard/summary').expect(200)).body.data;
    return { id: user.id as string, email, session, call, add, summary };
  }

  return { supabase, api, newUser };
}

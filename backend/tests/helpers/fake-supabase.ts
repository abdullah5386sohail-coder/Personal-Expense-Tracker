import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { PGlite, type Transaction } from '@electric-sql/pglite';

/**
 * Local stand-in for a Supabase project. The database is real Postgres (PGlite)
 * running the real migrations, so constraints, grants and RLS are truly enforced.
 * Only the Auth and REST HTTP layers are imitated, for the calls this backend makes.
 */

const SECRET = 'local-test-secret';
const MIGRATIONS = new URL('../../migrations/', import.meta.url);

// What Supabase provides before any migration runs, including its broad default grants.
const PLATFORM_SQL = `
  create role anon nologin;
  create role authenticated nologin;
  create schema auth;
  create table auth.users (id uuid primary key, email text unique not null);
  create function auth.uid() returns uuid language sql stable as $$
    select nullif(current_setting('request.jwt.claims', true)::json ->> 'sub', '')::uuid
  $$;
  grant usage on schema public, auth to anon, authenticated;
  grant execute on function auth.uid() to anon, authenticated;
  alter default privileges in schema public grant all on tables to anon, authenticated;
  alter default privileges in schema public grant execute on functions to anon, authenticated;
`;

interface Claims {
  sub: string;
  session_id: string;
  exp: number;
}

const sign = (input: string) => createHmac('sha256', SECRET).update(input).digest('base64url');

function createToken(claims: Claims): string {
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const input = `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({ ...claims, role: 'authenticated' })}`;
  return `${input}.${sign(input)}`;
}

function verifyToken(token: string): Claims | null {
  const [header, payload, signature] = token.split('.');
  if (!header || !payload || !signature) return null;
  const expected = Buffer.from(sign(`${header}.${payload}`));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
  const claims = JSON.parse(Buffer.from(payload, 'base64url').toString()) as Claims;
  return claims.exp > Date.now() / 1000 ? claims : null;
}

const json = (status: number, body: unknown, headers: Record<string, string> = {}) =>
  new Response(typeof body === 'string' ? body : JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });

const authError = (status: number, code: string) =>
  json(status, { code, message: code }, { 'X-Supabase-Api-Version': '2024-01-01' });

const identifier = (name: string) => {
  if (!/^[a-z_]+$/.test(name)) throw new Error(`Unexpected identifier: ${name}`);
  return `"${name}"`;
};

export class FakeSupabase {
  readonly pg = new PGlite();
  emailConfirmation = false;
  offline = false;
  private users = new Map<string, { id: string; email: string; password: string }>();
  private sessions = new Map<string, string>(); // session id -> user id
  private refreshTokens = new Map<string, string>(); // refresh token -> session id

  async start() {
    await this.pg.exec(PLATFORM_SQL);
    for (const file of readdirSync(MIGRATIONS).sort()) {
      await this.pg.exec(readFileSync(new URL(file, MIGRATIONS), 'utf8'));
    }
  }

  /** Runs SQL as Supabase would for this user; null means not signed in. */
  asUser<T>(userId: string | null, run: (tx: Transaction) => Promise<T>): Promise<T> {
    return this.pg.transaction(async (tx) => {
      await tx.query(`select set_config('request.jwt.claims', $1, true)`, [
        JSON.stringify(userId ? { sub: userId } : {}),
      ]);
      await tx.exec(`set local role ${userId ? 'authenticated' : 'anon'}`);
      return run(tx);
    }) as Promise<T>;
  }

  /** A correctly signed token for a live session that expired a minute ago. */
  expiredToken(userId: string): string {
    const session_id = randomUUID();
    this.sessions.set(session_id, userId);
    return createToken({ sub: userId, session_id, exp: Math.floor(Date.now() / 1000) - 60 });
  }

  fetch: typeof fetch = async (input, init) => {
    if (this.offline) throw new TypeError('fetch failed');
    const request = new Request(input, init);
    const url = new URL(request.url);
    if (url.pathname.startsWith('/auth/v1/')) return this.auth(request, url);
    if (url.pathname.startsWith('/rest/v1/')) return this.rest(request, url);
    throw new Error(`Unexpected request: ${request.method} ${url}`);
  };

  private newSession(user: { id: string; email: string }, sessionId: string = randomUUID()) {
    const expires_at = Math.floor(Date.now() / 1000) + 3600;
    const refresh_token = randomUUID();
    this.sessions.set(sessionId, user.id);
    this.refreshTokens.set(refresh_token, sessionId);
    return {
      access_token: createToken({ sub: user.id, session_id: sessionId, exp: expires_at }),
      refresh_token,
      token_type: 'bearer',
      expires_in: 3600,
      expires_at,
      user: { id: user.id, email: user.email },
    };
  }

  private async auth(request: Request, url: URL): Promise<Response> {
    const path = url.pathname.replace('/auth/v1/', '');
    const body = request.method === 'POST' ? JSON.parse((await request.text()) || '{}') : {};

    if (path === 'signup') {
      if (this.emailConfirmation) return json(200, { id: randomUUID(), email: body.email });
      if (this.users.has(body.email)) return authError(422, 'user_already_exists');
      const user = { id: randomUUID(), email: body.email, password: body.password };
      this.users.set(user.email, user);
      await this.pg.query('insert into auth.users (id, email) values ($1, $2)', [user.id, user.email]);
      return json(200, this.newSession(user));
    }
    if (path === 'token' && url.searchParams.get('grant_type') === 'password') {
      const user = this.users.get(body.email);
      if (!user || user.password !== body.password) return authError(400, 'invalid_credentials');
      return json(200, this.newSession(user));
    }
    if (path === 'token') {
      const sessionId = this.refreshTokens.get(body.refresh_token);
      const userId = sessionId && this.sessions.get(sessionId);
      const user = [...this.users.values()].find((u) => u.id === userId);
      if (!user) return authError(400, 'refresh_token_not_found');
      this.refreshTokens.delete(body.refresh_token);
      return json(200, this.newSession(user, sessionId));
    }

    const claims = verifyToken(request.headers.get('Authorization')?.replace('Bearer ', '') ?? '');
    if (!claims) return authError(403, 'bad_jwt');
    if (!this.sessions.has(claims.session_id)) return authError(403, 'session_not_found');
    if (path === 'user') {
      const user = [...this.users.values()].find((u) => u.id === claims.sub);
      return user ? json(200, { id: user.id, email: user.email }) : authError(403, 'user_not_found');
    }
    if (path === 'logout') {
      this.sessions.delete(claims.session_id);
      return new Response(null, { status: 204 });
    }
    throw new Error(`Unexpected auth request: ${path}`);
  }

  private async rest(request: Request, url: URL): Promise<Response> {
    const token = request.headers.get('Authorization')?.replace('Bearer ', '') ?? '';
    const claims = verifyToken(token);
    if (!claims) return json(401, { code: 'PGRST301', message: 'JWT invalid' });
    const body = ['POST', 'PATCH'].includes(request.method) ? await request.text() : '';
    try {
      return await this.asUser(claims.sub, (tx) => this.query(tx, request, url, body));
    } catch (error) {
      const { code, message } = error as { code?: string; message: string };
      return json(code === '42501' ? 403 : 400, { code, message, details: null, hint: null });
    }
  }

  private async query(tx: Transaction, request: Request, url: URL, body: string): Promise<Response> {
    const params: unknown[] = [];
    const bind = (value: unknown) => `$${params.push(value)}`;
    const single = request.headers.get('Accept')?.includes('vnd.pgrst.object');

    // Postgres itself builds the JSON, as PostgREST does, so number formatting is realistic.
    const respond = async (sql: string, status: number, headers = {}) => {
      const { rows } = await tx.query<{ body: string; n: number }>(
        `with r as (${sql}) select coalesce(json_agg(r), '[]')::text as body, count(*)::int as n from r`,
        params,
      );
      const { body: text, n } = rows[0]!;
      if (!single) return json(status, text, headers);
      if (n !== 1) return json(406, { code: 'PGRST116', message: 'Not one row', details: `The result contains ${n} rows` });
      return json(status, text.slice(1, -1), headers);
    };

    if (url.pathname === '/rest/v1/rpc/get_transaction_summary') {
      return respond('select * from public.get_transaction_summary()', 200);
    }
    if (url.pathname !== '/rest/v1/transactions') throw new Error(`Unexpected path: ${url.pathname}`);

    const columns = (url.searchParams.get('select') ?? '*').split(',').map(identifier).join(', ');
    const operators: Record<string, string> = { eq: '=', gte: '>=', lte: '<=' };
    const conditions: string[] = [];
    for (const [key, value] of url.searchParams) {
      if (['select', 'order', 'offset', 'limit', 'columns'].includes(key)) continue;
      const [, op, operand] = /^(\w+)\.(.*)$/s.exec(value) ?? [];
      if (!op || !operators[op]) throw new Error(`Unexpected filter: ${key}=${value}`);
      conditions.push(`${identifier(key)} ${operators[op]} ${bind(operand)}`);
    }
    const where = conditions.length ? `where ${conditions.join(' and ')}` : '';

    if (request.method === 'POST') {
      const keys = Object.keys(JSON.parse(body)).map(identifier).join(', ');
      return respond(
        `insert into public.transactions (${keys})
         select ${keys} from json_populate_record(null::public.transactions, ${bind(body)}::json)
         returning ${columns}`,
        201,
      );
    }
    if (request.method === 'PATCH') {
      const source = `json_populate_record(null::public.transactions, ${bind(body)}::json)`;
      const set = Object.keys(JSON.parse(body))
        .map((key) => `${identifier(key)} = (select ${identifier(key)} from ${source})`)
        .join(', ');
      return respond(`update public.transactions set ${set} ${where} returning ${columns}`, 200);
    }
    if (request.method === 'DELETE') {
      return respond(`delete from public.transactions ${where} returning ${columns}`, 200);
    }

    const counted = await tx.query<{ n: number }>(
      `select count(*)::int as n from public.transactions ${where}`,
      params,
    );
    const total = counted.rows[0]!.n;
    if (request.method === 'HEAD') return new Response(null, { headers: { 'Content-Range': `*/${total}` } });
    const offset = Number(url.searchParams.get('offset') ?? 0);
    if (offset > 0 && offset >= total) {
      return json(416, { code: 'PGRST103', message: 'Requested range not satisfiable' });
    }
    const order = (url.searchParams.get('order') ?? 'id.asc')
      .split(',')
      .map((part) => part.split('.'))
      .map(([column, direction]) => `${identifier(column!)} ${direction === 'desc' ? 'desc' : 'asc'}`)
      .join(', ');
    const limit = Math.min(Number(url.searchParams.get('limit') ?? 1000), 1000); // Supabase's default cap
    return respond(
      `select ${columns} from public.transactions ${where} order by ${order}
       offset ${offset} limit ${limit}`,
      200,
      { 'Content-Range': `*/${total}` },
    );
  }
}

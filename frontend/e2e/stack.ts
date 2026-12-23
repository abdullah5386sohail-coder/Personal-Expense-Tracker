// Starts the real backend for the browser tests. Supabase is replaced by the backend's own
// test stand-in: real Postgres with the real migration, and imitated Auth and REST endpoints.
import { createServer } from 'node:http';
import { text } from 'node:stream/consumers';
import { FakeSupabase } from '../../backend/tests/helpers/fake-supabase.ts';

const API_PORT = 4010;
const SUPABASE_PORT = 4011;

const supabase = new FakeSupabase();
await supabase.start();

createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', '*');
  res.setHeader('Access-Control-Allow-Headers', req.headers['access-control-request-headers'] ?? '*');
  res.setHeader('Access-Control-Expose-Headers', '*');
  if (req.method === 'OPTIONS') return void res.end();
  try {
    const body = await text(req);
    const response = await supabase.fetch(`http://localhost:${SUPABASE_PORT}${req.url}`, {
      method: req.method,
      headers: Object.entries(req.headers).flatMap(([key, value]) =>
        typeof value === 'string' && !['connection', 'transfer-encoding'].includes(key) ? [[key, value]] : [],
      ) as [string, string][],
      body: body || undefined,
    });
    response.headers.forEach((value, key) => res.setHeader(key, value));
    res.writeHead(response.status).end(await response.text());
  } catch (error) {
    console.error(error);
    res.writeHead(500).end('{}');
  }
}).listen(SUPABASE_PORT);

process.env.SUPABASE_URL = `http://localhost:${SUPABASE_PORT}`;
process.env.SUPABASE_ANON_KEY = 'anon-key';
process.env.FRONTEND_URL = 'http://localhost:4173';
const { default: app } = await import('../../backend/src/app.ts');
app.listen(API_PORT);

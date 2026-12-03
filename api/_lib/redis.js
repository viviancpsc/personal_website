// Minimal Upstash Redis client over its REST API (no dependencies).
// Uses the variables the Vercel Marketplace integration adds: KV_REST_API_URL and KV_REST_API_TOKEN.
// Files and folders starting with "_" inside api/ are not exposed as endpoints by Vercel.

const BASE = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').replace(/\/$/, '');
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';

const configured = () => Boolean(BASE && TOKEN);

async function post(path, body) {
  const r = await fetch(BASE + path, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  const data = await r.json().catch(() => null);
  if (!r.ok || data === null) throw new Error(`Redis HTTP ${r.status}: ${data && data.error ? data.error : 'bad response'}`);
  return data;
}

// One command, e.g. cmd('SET', 'key', 'value', 'NX').
async function cmd(...args) {
  const data = await post('', args.map(String));
  if (data.error) throw new Error(`Redis: ${data.error}`);
  return data.result;
}

// Several commands in one round trip. Not atomic; use only where that is fine.
async function pipeline(commands) {
  const data = await post('/pipeline', commands.map(c => c.map(String)));
  return data.map(d => {
    if (d.error) throw new Error(`Redis: ${d.error}`);
    return d.result;
  });
}

module.exports = { configured, cmd, pipeline };

// /api/admin/bookings, for Vivian only (password in the ADMIN_PASSWORD environment variable)
//   GET                         list bookings from 30 days ago onward (Read)
//   PATCH  { id, status }       set pending / confirmed / completed (Update)
//   DELETE ?id=…                cancel a booking and free its slot (Delete)
const B = require('../_lib/booking');
const { redis, key, send } = B;

async function authorized(req, res) {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) { send(res, 503, { error: 'ADMIN_PASSWORD is not set.' }); return false; }
  // Wrong passwords are counted per IP; after 10 in 15 minutes, even the right one waits.
  const limitName = `admin:${B.clientIp(req)}`;
  const tooMany = () => send(res, 429, { error: 'Too many attempts. Try again in 15 minutes.' });
  if (Number(await redis.cmd('GET', key.limit(limitName))) >= 10) { tooMany(); return false; }
  const given = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (given && B.sameSecret(given, pw)) return true;
  if (await B.overLimit(limitName, 10, 900)) tooMany();
  else send(res, 401, { error: 'Wrong password.' });
  return false;
}

const adminView = b => { const { tokenHash, ...rest } = b; return rest; };

module.exports = async function handler(req, res) {
  if (!['GET', 'PATCH', 'DELETE'].includes(req.method)) { res.setHeader('Allow', 'GET, PATCH, DELETE'); return send(res, 405, { error: 'Method not allowed' }); }
  if (!redis.configured()) return send(res, 503, { error: 'Booking is not set up yet.' });
  try {
    if (!(await authorized(req, res))) return;

    if (req.method === 'GET') {
      const ids = await redis.cmd('ZRANGEBYSCORE', key.index, Date.now() - B.CONFIG.keepDaysAfter * 86400e3, '+inf');
      const raws = ids.length ? await redis.cmd('MGET', ...ids.map(key.item)) : [];
      const gone = ids.filter((_, i) => !raws[i]);  // expired items: tidy the index
      if (gone.length) await redis.cmd('ZREM', key.index, ...gone);
      const bookings = raws.filter(Boolean).map(r => adminView(JSON.parse(r)));
      return send(res, 200, { timeZone: B.CONFIG.timeZone, bookings });
    }

    if (req.method === 'PATCH') {
      const body = B.readBody(req);
      const status = String(body.status || '');
      if (!['pending', 'confirmed', 'completed'].includes(status)) return send(res, 400, { error: 'Status must be pending, confirmed or completed.' });
      const b = await B.loadBooking(body.id);
      if (!b) return send(res, 404, { error: 'Booking not found.' });
      if (b.status === 'cancelled') return send(res, 400, { error: 'This booking was cancelled.' });
      b.status = status;
      b.updatedAt = new Date().toISOString();
      await B.saveBooking(b);
      return send(res, 200, adminView(b));
    }

    const b = await B.loadBooking((req.query || {}).id);
    if (!b) return send(res, 404, { error: 'Booking not found.' });
    await B.cancelBooking(b, 'admin');
    return send(res, 200, adminView(b));
  } catch (e) {
    console.error('admin bookings failed', req.method, e);
    return send(res, 502, { error: 'Something went wrong.' });
  }
};

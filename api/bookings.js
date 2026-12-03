// /api/bookings
//   POST                     create a booking request (Create)
//   GET    ?id=…&token=…     a visitor reads their own booking (Read)
//   DELETE ?id=…&token=…     a visitor cancels it and frees the slot (Delete)
// The token is shown once after booking, as part of a private manage link; only its hash is stored.
const crypto = require('crypto');
const B = require('./_lib/booking');
const { notifyBooking } = require('./_lib/notify');
const { redis, key, send } = B;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// The visitor's time zone (sent by the page) is only used to show Vivian their local time.
function validZone(z) {
  z = String(z || '').slice(0, 64);
  try { new Intl.DateTimeFormat('en', { timeZone: z }); return z; } catch { return ''; }
}
const siteOrigin = req => `https://${req.headers['x-forwarded-host'] || req.headers.host}`;

async function create(req, res) {
  const body = B.readBody(req);
  if (body.website) return send(res, 400, { error: 'Could not book this time.' }); // hidden field only bots fill in
  const slot = String(body.slot || '');
  const name = String(body.name || '').trim().slice(0, 80);
  const email = String(body.email || '').trim().slice(0, 120);
  const topic = String(body.topic || '').trim().slice(0, 500);
  if (!B.candidateSlots().includes(slot)) return send(res, 400, { error: 'That time is not available. Please pick another.' });
  if (!name) return send(res, 400, { error: 'Please enter your name.' });
  if (!EMAIL_RE.test(email)) return send(res, 400, { error: 'Please enter a valid email.' });

  if (await B.overLimit(`ip:${B.clientIp(req)}`, 5, 3600)) return send(res, 429, { error: 'Too many requests. Please try again later.' });
  if (await B.overLimit(`email:${B.sha256(email.toLowerCase())}`, 3, 14 * 86400)) return send(res, 429, { error: 'This email already has several requests. Please email Vivian instead.' });

  const id = crypto.randomUUID();
  const token = crypto.randomBytes(24).toString('base64url');
  const ttl = B.ttlFor(slot);
  // Claim the slot: succeeds only if nobody holds it, even when two people submit at the same moment.
  const claimed = await redis.cmd('SET', key.slot(slot), id, 'NX', 'EX', ttl);
  if (claimed !== 'OK') return send(res, 409, { error: 'Sorry, that time was just booked. Please pick another.' });

  const booking = {
    id, slot, minutes: B.CONFIG.minutes, name, email, topic,
    status: 'pending', createdAt: new Date().toISOString(), tokenHash: B.sha256(token),
    visitorTimeZone: validZone(body.timeZone)
  };
  try {
    await redis.pipeline([
      ['SET', key.item(id), JSON.stringify(booking), 'EX', ttl],
      ['ZADD', key.index, Date.parse(slot), id]
    ]);
  } catch (e) {
    await redis.cmd('DEL', key.slot(slot)).catch(() => {}); // give the slot back if saving failed
    throw e;
  }
  await notifyBooking('new', booking, siteOrigin(req));
  return send(res, 201, { ...B.publicView(booking), token });
}

async function own(req, res) {
  const { id, token } = req.query || {};
  const b = await B.loadBooking(id);
  if (!b || !token || !B.sameSecret(B.sha256(String(token)), b.tokenHash)) return send(res, 404, { error: 'Booking not found.' });
  if (req.method === 'GET') return send(res, 200, B.publicView(b));
  if (Date.parse(b.slot) < Date.now()) return send(res, 400, { error: 'This call has already started.' });
  const wasActive = b.status !== 'cancelled';
  await B.cancelBooking(b, 'visitor');
  if (wasActive) await notifyBooking('cancelled', b, siteOrigin(req));
  return send(res, 200, B.publicView(b));
}

module.exports = async function handler(req, res) {
  if (!['POST', 'GET', 'DELETE'].includes(req.method)) { res.setHeader('Allow', 'POST, GET, DELETE'); return send(res, 405, { error: 'Method not allowed' }); }
  if (!redis.configured()) return send(res, 503, { error: 'Booking is not set up yet.' });
  try {
    return req.method === 'POST' ? await create(req, res) : await own(req, res);
  } catch (e) {
    console.error('bookings failed', req.method, e);
    return send(res, 502, { error: 'Booking is unavailable right now.' });
  }
};

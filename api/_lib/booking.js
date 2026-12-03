// Shared booking rules and helpers for /api/slots, /api/bookings and /api/admin/bookings.
const crypto = require('crypto');
const redis = require('./redis');

// Availability lives here only; the page asks /api/slots instead of computing its own.
const CONFIG = {
  timeZone: 'Asia/Singapore', utcOffset: 8,          // Singapore has no daylight saving time
  weekdays: [1, 2, 3, 4, 5],                          // Monday to Friday
  startHours: [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20], // 9am to 9pm, one-hour slots
  minutes: 60, daysAhead: 14, minNoticeHours: 24,
  keepDaysAfter: 30                                   // personal data is deleted 30 days after the call
};
const H = 3600e3;
const STATUSES = ['pending', 'confirmed', 'completed', 'cancelled'];

// Every bookable start time from now, as ISO strings (UTC).
function candidateSlots(now = Date.now()) {
  const sg = new Date(now + CONFIG.utcOffset * H);
  const y = sg.getUTCFullYear(), m = sg.getUTCMonth(), d = sg.getUTCDate();
  const out = [];
  for (let i = 0; i <= CONFIG.daysAhead; i++) {
    if (!CONFIG.weekdays.includes(new Date(Date.UTC(y, m, d + i)).getUTCDay())) continue;
    for (const h of CONFIG.startHours) {
      const t = Date.UTC(y, m, d + i, h) - CONFIG.utcOffset * H;
      if (t - now >= CONFIG.minNoticeHours * H) out.push(new Date(t).toISOString());
    }
  }
  return out;
}

const key = {
  slot: iso => `bk:slot:${iso}`,       // which booking holds this time (SET NX makes it first-come, first-served)
  item: id => `bk:item:${id}`,         // the booking itself, as JSON
  index: 'bk:index',                   // sorted set: booking ids scored by start time
  limit: name => `bk:limit:${name}`    // counters for rate limits
};

// Seconds until the booking's data should disappear.
const ttlFor = iso => Math.max(60, Math.ceil((Date.parse(iso) - Date.now()) / 1000 + CONFIG.keepDaysAfter * 86400));

const sha256 = s => crypto.createHash('sha256').update(s).digest('hex');
function sameSecret(a, b) {
  const x = Buffer.from(sha256(String(a))), y = Buffer.from(sha256(String(b)));
  return crypto.timingSafeEqual(x, y);
}

// Count an event; returns true once `max` is passed within `seconds`.
async function overLimit(name, max, seconds) {
  const [, count] = await redis.pipeline([['SET', key.limit(name), 0, 'EX', seconds, 'NX'], ['INCR', key.limit(name)]]);
  return count > max;
}

function clientIp(req) {
  return String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
}
function readBody(req) {
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  return body && typeof body === 'object' ? body : {};
}
function send(res, status, data) {
  res.setHeader('Cache-Control', 'no-store');
  return res.status(status).json(data);
}

async function loadBooking(id) {
  if (!/^[0-9a-f-]{36}$/.test(String(id || ''))) return null;
  const raw = await redis.cmd('GET', key.item(id));
  return raw ? JSON.parse(raw) : null;
}
async function saveBooking(b) {
  await redis.cmd('SET', key.item(b.id), JSON.stringify(b), 'EX', ttlFor(b.slot));
}

// Mark a booking cancelled and free its time slot for others.
async function cancelBooking(b, by) {
  if (b.status !== 'cancelled') {
    b.status = 'cancelled';
    b.cancelledAt = new Date().toISOString();
    b.cancelledBy = by;
    await saveBooking(b);
  }
  if ((await redis.cmd('GET', key.slot(b.slot))) === b.id) await redis.cmd('DEL', key.slot(b.slot));
  return b;
}

// What a visitor may see about their own booking.
const publicView = b => ({ id: b.id, slot: b.slot, minutes: b.minutes, name: b.name, status: b.status });

module.exports = {
  CONFIG, STATUSES, candidateSlots, key, ttlFor, sha256, sameSecret, overLimit,
  clientIp, readBody, send, loadBooking, saveBooking, cancelBooking, publicView, redis
};

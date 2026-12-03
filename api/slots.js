// GET /api/slots: bookable times and whether each is still free (Read).
const { CONFIG, candidateSlots, key, send, redis } = require('./_lib/booking');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return send(res, 405, { error: 'Method not allowed' }); }
  if (!redis.configured()) return send(res, 503, { error: 'Booking is not set up yet.' });
  try {
    const all = candidateSlots();
    const taken = all.length ? await redis.cmd('MGET', ...all.map(key.slot)) : [];
    // Every bookable time, with taken ones marked. Who took a slot, or whether it is confirmed, is never shown.
    const slots = all.map((start, i) => ({ start, available: !taken[i] }));
    return send(res, 200, { timeZone: CONFIG.timeZone, minutes: CONFIG.minutes, slots });
  } catch (e) {
    console.error('slots failed', e);
    return send(res, 502, { error: 'Booking is unavailable right now.' });
  }
};

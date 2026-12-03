// Push notifications to Vivian's Telegram via her bot.
// Needs TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID. If either is missing, nothing is sent.
// A failed notification never fails the booking itself; it is only logged.

const API = process.env.TELEGRAM_API_BASE || 'https://api.telegram.org';

async function telegram(text) {
  const token = process.env.TELEGRAM_BOT_TOKEN, chat = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) return false;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 4000);
  try {
    const r = await fetch(`${API}/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chat, text, disable_web_page_preview: true }),
      signal: ctrl.signal
    });
    if (!r.ok) console.error('Telegram error', r.status, (await r.text().catch(() => '')).slice(0, 200));
    return r.ok;
  } catch (e) {
    console.error('Telegram request failed:', e.name); // never log the URL: it contains the bot token
    return false;
  } finally {
    clearTimeout(timer);
  }
}

const when = (iso, timeZone) => new Date(iso).toLocaleString('zh-CN', {
  timeZone, month: 'long', day: 'numeric', weekday: 'short', hour: 'numeric', minute: '2-digit', hour12: true
});

// kind: 'new' or 'cancelled'
function bookingMessage(kind, b, origin) {
  const lines = [
    kind === 'new' ? '📅 新预约（待确认）' : '❌ 访客取消了预约',
    `${when(b.slot, 'Asia/Singapore')}（新加坡时间）· ${b.minutes / 60} 小时`
  ];
  if (b.visitorTimeZone && b.visitorTimeZone !== 'Asia/Singapore') {
    lines.push(`对方当地：${when(b.slot, b.visitorTimeZone)}（${b.visitorTimeZone}）`);
  }
  lines.push(`${b.name} · ${b.email}`);
  if (b.topic) lines.push(`话题：${b.topic}`);
  lines.push(`👉 ${origin}/admin.html`);
  return lines.join('\n');
}

const notifyBooking = (kind, b, origin) => telegram(bookingMessage(kind, b, origin));

module.exports = { notifyBooking, bookingMessage };

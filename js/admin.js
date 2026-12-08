(function () {
  const $ = id => document.getElementById(id);
  const SG = 'Asia/Singapore';
  const STATUS = { pending: 'Pending', confirmed: 'Confirmed', completed: 'Completed', cancelled: 'Cancelled' };
  let pw = '';
  try { pw = sessionStorage.getItem('bk-admin') || ''; } catch (e) {}
  const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (iso, tz) => new Date(iso).toLocaleString('en-US', { timeZone: tz, weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

  async function api(method, query, body) {
    const r = await fetch('/api/admin/bookings' + (query || ''), {
      method, headers: { Authorization: 'Bearer ' + pw, 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined
    });
    let data = {}; try { data = await r.json(); } catch (e) {}
    if (r.status === 401 || r.status === 429) { logout(data.error || 'Wrong password.'); throw new Error('auth'); }
    if (!r.ok) throw new Error(data.error || 'Request failed.');
    return data;
  }

  // A prefilled email to confirm the time with the visitor.
  function replyLink(b) {
    const subject = `Our call on ${fmt(b.slot, SG)} (Singapore time)`;
    const text = `Hi ${b.name},\n\nThanks for booking a call. I'm confirming ${fmt(b.slot, SG)} Singapore time.\n\n[Add a meeting link here]\n\nBest,\nVivian`;
    return `mailto:${encodeURIComponent(b.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
  }

  function table(list) {
    if (!list.length) return '<p class="empty">Nothing here.</p>';
    return `<table><thead><tr><th>When</th><th>Who</th><th>Topic</th><th>Status</th><th>Actions</th></tr></thead><tbody>${list.map(b => {
      const live = b.status !== 'cancelled' && b.status !== 'completed';
      return `<tr>
        <td>${esc(fmt(b.slot, SG))}<small>${esc(fmt(b.slot))} your time · ${b.minutes} min</small>${b.visitorTimeZone && b.visitorTimeZone !== SG ? `<small>Their time: ${esc(fmt(b.slot, b.visitorTimeZone))} (${esc(b.visitorTimeZone.replace(/_/g, ' '))})</small>` : ''}</td>
        <td>${esc(b.name)}<small><a href="mailto:${esc(b.email)}">${esc(b.email)}</a></small></td>
        <td class="topic">${esc(b.topic) || '<small>—</small>'}</td>
        <td><span class="st ${esc(b.status)}">${esc(STATUS[b.status] || b.status)}</span></td>
        <td><div class="acts">
          ${live ? `<a class="btn" href="${replyLink(b)}">Reply</a>` : ''}
          ${b.status === 'pending' ? `<button data-act="confirmed" data-id="${esc(b.id)}">Confirm</button>` : ''}
          ${b.status === 'confirmed' ? `<button data-act="completed" data-id="${esc(b.id)}">Mark done</button>` : ''}
          ${live ? `<button class="danger" data-act="cancel" data-id="${esc(b.id)}">Cancel</button>` : ''}
        </div></td></tr>`;
    }).join('')}</tbody></table>`;
  }

  async function load() {
    $('msg').textContent = '';
    try {
      const { bookings } = await api('GET');
      const now = Date.now();
      bookings.sort((a, b) => Date.parse(a.slot) - Date.parse(b.slot));
      $('upcoming').innerHTML = table(bookings.filter(b => Date.parse(b.slot) >= now));
      $('past').innerHTML = table(bookings.filter(b => Date.parse(b.slot) < now).reverse());
      $('login').hidden = true; $('lists').hidden = false; $('tools').hidden = false;
    } catch (e) { if (e.message !== 'auth') $('msg').textContent = e.message; }
  }
  function logout(message) {
    pw = ''; try { sessionStorage.removeItem('bk-admin'); } catch (e) {}
    $('login').hidden = false; $('lists').hidden = true; $('tools').hidden = true;
    $('msg').textContent = message || ''; $('pw').value = ''; $('pw').focus();
  }

  $('login').addEventListener('submit', e => {
    e.preventDefault(); pw = $('pw').value; if (!pw) return;
    try { sessionStorage.setItem('bk-admin', pw); } catch (e2) {}
    load();
  });
  $('refresh').addEventListener('click', load);
  $('logout').addEventListener('click', () => logout());
  $('lists').addEventListener('click', async e => {
    const btn = e.target.closest('button[data-act]'); if (!btn) return;
    const { act, id } = btn.dataset;
    if (act === 'cancel' && !confirm('Cancel this booking? The time becomes free again.')) return;
    btn.disabled = true;
    try {
      if (act === 'cancel') await api('DELETE', '?id=' + encodeURIComponent(id));
      else await api('PATCH', '', { id, status: act });
      await load();
    } catch (err) { if (err.message !== 'auth') $('msg').textContent = err.message; btn.disabled = false; }
  });
  if (pw) load(); else $('pw').focus();
})();

  const jobs = [
    { co: "ByteDance", role: "Sr. SDET", dates: "Feb 2025 — Present", loc: "Singapore", color: "var(--lime)", impact: true, hideRole: true,
      bullets: [
        "Designed an LLM-as-a-Judge evaluation pipeline for iOS and Android UI testing, combining automated screenshots with AI-powered visual validation.",
        "Reduced manual release review from 15 hours to 1 hour per release — approximately 93% less review effort.",
        "Applied the framework to localization across 15 languages, surfacing 200+ defects including truncation, mistranslation, layout breaks, and cultural mismatches."
      ]},
    { co: "Workday", role: "SDET III", dates: "May 2022 — Jan 2025", steps: [{ role: "SDET III", dates: "May 2024 — Jan 2025" }, { role: "SDET II", dates: "May 2022 — May 2024" }], loc: "Vancouver, BC, Canada", color: "var(--coral-soft)",
      bullets: ["Developed the test strategy, including regression and automation coverage and gaps for features, and collaborated across teams to complete testing and rollout.", "Owned pipeline issues with an SLA of 2 days or less — provided on-demand support for blockers, ran root-cause analysis, improved pipeline health and resolved flakiness.", "Built a Slack notification tool that gave leadership clear visibility into pipeline status."] },
    { co: "Fortinet", role: "SDET I", dates: "Jul 2020 — May 2022", loc: "Vancouver, BC, Canada", color: "var(--sky)",
      bullets: ["Developed and maintained automated Python scripts for API testing, backed by solid networking knowledge (TCP/IP, NAT, firewall, routing, protocols)."] },
    { co: "Trulioo", role: "SDET", dates: "Sep 2018 — Jul 2020", loc: "Vancouver, BC, Canada", color: "var(--pink)",
      bullets: ["Designed and implemented unit, integration, functional, performance, stress, regression and user acceptance tests for an AWS-hosted SaaS web application.", "Researched, designed and implemented a JMeter master–slave distributed load test on AWS, integrated with TeamCity and Octopus, laying the foundation for web application profiling."] },
    { co: "SAP", role: "Intern", dates: "Jan 2018 — Aug 2018", loc: "Vancouver, BC, Canada", color: "var(--gold)",
      bullets: [] }
  ];
  const list = document.getElementById('jobs');
  const detail = document.getElementById('detail');
  const pad = n => String(n).padStart(2, '0');
  const bl = b => !b.length ? '' : `<ul class="bullets">${b.map(x => `<li>${x}</li>`).join('')}</ul>`;
  const stepsHTML = j => `<span class="steps${j.steps.length > 1 ? ' multi' : ''}" style="--c:${j.color || 'var(--coral)'}">${j.steps.map((st, k) => `<span class="step${k === 0 ? ' cur' : ''}"><i></i><b>${st.role}</b><span class="sd">${st.dates}</span></span>`).join('')}</span>`;
  const promo = j => `<div class="promo">
      <div class="lvl was"><i></i><span>${j.from}</span></div>
      <div class="track"><em>Promoted</em></div>
      <div class="lvl now"><i></i><span>${j.role}</span></div>
    </div>`;
  const impactCard = `<div class="impact"><div class="pct">93<sup>%</sup></div>
      <div class="lbl">less manual review effort per release</div>
      <div class="ba">15 hours <i>→</i> 1 hour</div>
      <div class="rib">200+ localization defects · 15 languages</div></div>`;

  jobs.forEach((j, i) => {
    const el = document.createElement('button');
    el.className = 'job'; el.setAttribute('role', 'tab');
    const loc = `<span class="loc"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>${j.loc}</span>`;
    const js = j.steps || [{ role: j.role, dates: j.dates }];
    el.innerHTML = `<span class="meta"><span class="co">${j.co}</span>${loc}${stepsHTML({ steps: js, color: j.color })}</span>
      <span class="ic">+</span><div class="inline">${j.impact ? impactCard : ''}${bl(j.bullets)}</div>`;
    el.addEventListener('click', () => select(i));
    list.appendChild(el);
  });

  function select(i) {
    [...list.children].forEach((b, k) => {
      const on = k === i;
      b.setAttribute('aria-selected', on);
      b.querySelector('.ic').textContent = on ? '×' : '+';
    });
    const j = jobs[i];
    detail.classList.remove('swap'); void detail.offsetWidth; detail.classList.add('swap');
    detail.innerHTML = `<div class="row"><div><div class="when">${j.dates}</div><div class="where"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>${j.loc}</div></div></div>
      ${j.hideRole ? '<div class="gap"></div>' : `<h3>${j.role}</h3><div class="org">${j.co}</div>`}${j.steps ? `<div class="steps-d">${stepsHTML({ steps: j.steps, color: j.color })}</div>` : ''}${j.impact ? impactCard : ''}${bl(j.bullets)}`;
  }
  select(0);

  // reveal on scroll
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));


  // ---- one page per section ----
  const PAGES = ['about','experience','graph','education','moments'];
  const LABEL = { about: 'About', experience: 'Experience', graph: 'Knowledge Graph', education: 'Education', moments: 'Moments' };
  const pageEl = id => id === 'about' ? document.getElementById('about').parentElement : document.getElementById(id);
  PAGES.forEach((id, i) => {
    const el = pageEl(id); el.classList.add('page'); if (id === 'about') el.classList.add('hero-page');
  });
  function show(id, scroll = true) {
    if (!PAGES.includes(id)) return false;
    PAGES.forEach(p => { pageEl(p).hidden = p !== id; });
    document.querySelectorAll('.links a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + id));
    document.querySelector('.brand').classList.toggle('active', id === 'about');
    pageEl(id).querySelectorAll('.reveal').forEach(r => r.classList.add('in'));
    if (scroll) window.scrollTo({ top: 0, behavior: 'auto' });
    if (id === 'graph' && window.initKG) requestAnimationFrame(() => window.initKG());
    return true;
  }
  function route() {
    const h = location.hash.slice(1);
    if (h === 'toolkit') { show('experience', false); requestAnimationFrame(() => document.getElementById('toolkit').scrollIntoView({ behavior: 'smooth' })); return; }
    if (h === 'contact') { document.getElementById('contact').scrollIntoView({ behavior: 'smooth' }); return; }
    show(PAGES.includes(h) ? h : 'about');
  }
  window.addEventListener('hashchange', route);
  document.querySelector('.totop').addEventListener('click', e => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
  route();

  // switch pages on hover (desktop), with a short delay so passing over a tab doesn't trigger it
  if (matchMedia('(hover: hover)').matches) {
    let t;
    document.querySelectorAll('.links a, a.brand').forEach(a => {
      a.addEventListener('mouseenter', () => {
        clearTimeout(t);
        t = setTimeout(() => {
          const id = a.getAttribute('href').slice(1);
          if (location.hash.slice(1) === id) return;
          try { history.replaceState(null, '', '#' + id); } catch (e) {}
          show(id);
        }, 120);
      });
      a.addEventListener('mouseleave', () => clearTimeout(t));
    });
  }

  // ---- Knowledge graph (Highcharts networkgraph) ----
  (function () {
    // Company colours: validated categorical palette (dataviz validator, light mode)
    const C = [
      { id: 'SAP', yr: '2018', role: 'Intern', color: '#B7861B', tint: '#F4E3B5', skills: ['First industry role', 'TDD & unit testing'] },
      { id: 'Trulioo', yr: '2018–2020', role: 'SDET', color: '#B04F86', tint: '#F2D6E7', skills: ['TeamCity + Octopus', 'Functional testing', 'JMeter load testing', 'AWS-hosted SaaS', 'End-to-end testing', 'Regression pipelines'] },
      { id: 'Fortinet', yr: '2020–2022', role: 'SDET I', color: '#2F74C0', tint: '#D6E6F6', skills: ['Python API automation', 'TCP/IP · NAT · Firewall', 'Routing & protocols'] },
      { id: 'Workday', yr: '2022–2025', role: 'SDET II → III', color: '#E07A52', tint: '#F8D6CB', skills: ['Pipeline health & RCA', 'Shift-left strategy', 'Slack notification tool'] },
      { id: 'ByteDance', yr: '2025–Now', role: 'Sr. SDET', color: '#3F7A2A', tint: '#EEF4BE', skills: ['LLM-as-a-Judge', 'AI Evaluation', 'i18n', '93% less review'] }
    ];
    const THEMES = {
      'CI/CD': ['TeamCity + Octopus', 'Pipeline health & RCA'],
      'Automation': ['Python API automation', 'LLM-as-a-Judge', 'AI Evaluation'],
      'Quality strategy': ['Functional testing', 'Shift-left strategy'],
      'AI': ['LLM-as-a-Judge', 'AI Evaluation', '93% less review']
    };
    window.KG = { C, THEMES };
    const legend = document.getElementById('kgLegend');
    if (legend) legend.innerHTML = C.map(c => `<li><i style="background:${c.color}"></i>${c.id}</li>`).join('') + '<li><i class="theme"></i>Shared theme</li>';
    let chart = null;
    window.initKG = function () {
      const box = document.getElementById('kgChart');
      if (!box || box.offsetParent === null) return;
      if (chart) { chart.reflow(); return; }
      if (!window.Highcharts) { setTimeout(window.initKG, 150); return; }
      const nodes = [], links = [], owner = {};
      C.forEach((c, i) => {
        nodes.push({ id: c.id, color: c.color, marker: { radius: 20 }, kind: 'company', info: `${c.role} · ${c.yr}`,
          dataLabels: { allowOverlap: true, y: -30, style: { fontSize: '15px', fontWeight: '700', color: '#1C2A4D' } } });
        if (i) links.push({ from: C[i - 1].id, to: c.id, color: '#1C2A4D', width: 2.5 });
        c.skills.forEach(k => {
          owner[k] = c;
          nodes.push({ id: k, color: c.color, marker: { radius: 7 }, kind: 'skill', info: `${c.id} · ${c.yr}` });
          links.push({ from: c.id, to: k, color: '#d6ccbc', width: 1.5 });
        });
      });
      Object.entries(THEMES).forEach(([t, ks]) => {
        nodes.push({ id: t, color: '#1C2A4D', marker: { radius: 16, lineWidth: 5, lineColor: '#DDEB74' }, kind: 'theme',
          info: 'Shared theme · ' + [...new Set(ks.map(k => owner[k].id))].join(', '),
          dataLabels: { allowOverlap: true, y: (C.indexOf(owner[ks[0]]) % 2 ? 34 : -30), useHTML: true, format: '<span class="kg-theme">{point.id}</span>' } });
        ks.forEach(k => links.push({ from: t, to: k, color: '#1C2A4D', width: 2.2, dashStyle: 'ShortDash' }));
      });
      chart = Highcharts.chart('kgChart', {
        chart: { type: 'networkgraph', backgroundColor: 'transparent', spacing: [10, 10, 10, 10], style: { fontFamily: '"DM Sans", system-ui, sans-serif' } },
        title: { text: null }, credits: { enabled: false }, exporting: { enabled: false }, legend: { enabled: false },
        accessibility: { enabled: false },
        tooltip: {
          useHTML: true, backgroundColor: '#1C2A4D', borderWidth: 0, borderRadius: 12, shadow: false, padding: 10,
          style: { color: '#FFF7EC', fontSize: '13px' },
          formatter: function () { const p = this.point; return p.id ? `<b>${p.id}</b><br><span style="opacity:.75;font-size:12px">${p.options.info || ''}</span>` : false; }
        },
        plotOptions: {
          networkgraph: {
            keys: ['from', 'to'],
            draggable: true,
            layoutAlgorithm: {
              enableSimulation: false, integration: 'verlet', linkLength: 112, maxIterations: 2000, gravitationalConstant: 0.015, friction: -0.92,
              initialPositions: function () {
                const w = this.chart.plotWidth, h = this.chart.plotHeight;
                this.nodes.forEach((n, i) => {
                  const ci = C.findIndex(c => c.id === n.id);
                  const own = owner[n.id] ? C.indexOf(owner[n.id]) : -1;
                  if (ci > -1) { n.plotX = w * (0.1 + 0.2 * ci); n.plotY = h * 0.5; }
                  else if (own > -1) {
                    const sk = owner[n.id].skills, k = sk.indexOf(n.id), m = sk.length;
                    const below = own % 2 === 1, a0 = below ? 0.15 : 1.15, a1 = below ? 0.85 : 1.85;
                    const ang = Math.PI * (m === 1 ? (a0 + a1) / 2 : a0 + (a1 - a0) * k / (m - 1));
                    const r = Math.min(w, h) * (0.26 + (k % 2) * 0.08);
                    n.plotX = w * (0.1 + 0.2 * own) + Math.cos(ang) * r * 1.1; n.plotY = h * 0.5 + Math.sin(ang) * r;
                  }
                  else if (THEMES[n.id]) {
                    const owners = THEMES[n.id].map(k => C.indexOf(owner[k]));
                    const avg = owners.reduce((a, b) => a + b, 0) / owners.length;
                    const below = owners[0] % 2 === 1;
                    const ti = Object.keys(THEMES).indexOf(n.id);
                    n.plotX = w * (0.1 + 0.2 * avg); n.plotY = h * (below ? 0.97 : 0.03);
                  }
                });
              }
            },
            link: { color: '#d6ccbc' },
            marker: { lineWidth: 2, lineColor: '#FFFAF2' },
            states: { inactive: { opacity: 0.12, linkOpacity: 0.08 }, hover: { halo: { size: 8, opacity: 0.18 } } },
            dataLabels: {
              enabled: true, linkFormat: '', allowOverlap: true, padding: 3, y: -14,
              format: '{point.id}',
              style: { fontSize: '12.5px', fontWeight: '500', color: '#55607A', textOutline: '3px #FFFAF2' }
            }
          }
        },
        series: [{ data: links, nodes }]
      });
    };
    if (location.hash === '#graph') requestAnimationFrame(() => window.initKG());
    // mobile list
    document.getElementById('kgList').innerHTML = C.map(c => `<li><b>${c.id}</b><span class="m">${c.yr} · ${c.role}</span><span class="chips">${c.skills.map(k => `<span style="background:${c.tint}">${k}</span>`).join('')}</span></li>`).join('');
  })();

  // ---- Chat widget ----
  (function () {
    const btn = document.getElementById('cbBtn'), box = document.getElementById('cb'), body = document.getElementById('cbBody');
    const form = document.getElementById('cbForm'), input = document.getElementById('cbInput'), send = document.getElementById('cbSend');
    const sugg = document.getElementById('cbSugg');
    const history = [];
    let busy = false;
    const add = (cls, text) => { const d = document.createElement('div'); d.className = 'cb-msg ' + cls; d.textContent = text; body.appendChild(d); body.scrollTop = body.scrollHeight; return d; };
    // Render a reply safely: escape HTML, then allow **bold**, clickable links and email addresses.
    const esc = t => t.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const SITE = 'personalwebsite-viviancpsc.vercel.app';
    const TABS = { about: 'About page', experience: 'Experience tab', graph: 'Knowledge Graph tab', education: 'Education tab', moments: 'Moments tab' };
    const fmt = t => esc(t)
      .replace(/^[-*] /gm, '• ')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (m, l, u) => { try { const x = new URL(u); if (x.host === location.host || x.host === SITE) return `<strong>${l}</strong>`; } catch (e) {} return `<a href="${u}" target="_blank" rel="noopener">${l}</a>`; })
      .replace(/(^|[\s(>])(https?:\/\/[^\s<)]+[^\s<).,!?;:])/g, (m, p, u) => {
        let label = u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''), same = false;
        try {
          const url = new URL(u);
          if (url.host === location.host || url.host === SITE) { same = true; label = TABS[url.hash.slice(1)] || 'About page'; }
          else if (url.host.endsWith('credly.com') || url.host.endsWith('badgecert.com')) label = 'verify';
        } catch (e) {}
        return same ? `${p}<strong>${label}</strong>` : `${p}<a href="${u}" target="_blank" rel="noopener">${label}</a>`;
      })
      .replace(/(^|[\s(>])([\w.+-]+@[\w-]+\.[\w.]+[\w])/g, '$1<a href="mailto:$2">$2</a>')
      // "Book a call" in a reply becomes a button that opens the booking panel.
      .replace(/(?:<strong>)?Book a call(?:<\/strong>)?/g, '<button type="button" class="cb-book">Book a call</button>');
    // Keep the panel's bottom edge above the navy footer whenever the footer is on screen.
    const foot = document.querySelector('footer');
    const fit = () => {
      if (box.hidden || !matchMedia('(min-width: 1081px)').matches) { box.style.bottom = ''; box.style.width = ''; return; }
      const overlap = innerHeight - foot.getBoundingClientRect().top;
      const base = innerHeight <= 820 ? 16 : 48;
      box.style.bottom = Math.max(base, overlap + (innerHeight <= 820 ? 16 : 28)) + 'px';
      // Widen to cover the intro text on the left, but always stop well short of the photo.
      const heroEl = document.querySelector('.hero');
      if (!heroEl || heroEl.offsetParent === null) { box.style.width = ''; return; }
      const left = box.getBoundingClientRect().left;
      const textEnd = Math.max(...[...document.querySelectorAll('.hero > div:first-child > *')].map(el => el.getBoundingClientRect().right));
      const photo = document.querySelector('.portrait').getBoundingClientRect().left;
      const want = Math.max(520, textEnd - left + 28), limit = photo - left - 48;
      box.style.width = Math.round(Math.min(want, limit, 680)) + 'px';
    };
    addEventListener('scroll', fit, { passive: true });
    addEventListener('resize', fit);
    addEventListener('hashchange', () => requestAnimationFrame(fit));
    const open = () => { box.hidden = false; requestAnimationFrame(fit); btn.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); if (!body.children.length) add('bot', "Hi! I'm Vivian's portfolio assistant. Ask me about her experience, skills, certifications or how to reach her."); setTimeout(() => input.focus(), 50); };
    const close = () => { box.hidden = true; btn.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); btn.focus(); };
    btn.addEventListener('click', open);
    document.getElementById('cbClose').addEventListener('click', close);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden) close(); });
    async function ask(q) {
      q = q.trim(); if (!q || busy) return;
      busy = true; send.disabled = true; sugg.classList.add('busy');
      add('me', q); history.push({ role: 'user', content: q });
      const t = add('bot', ''); t.innerHTML = '<span class="cb-typing"><i></i><i></i><i></i></span>';
      try {
        const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: history.slice(-10) }) });
        let data = {}; try { data = await r.json(); } catch (e) {}
        if (r.ok && data.reply) { t.innerHTML = fmt(data.reply); history.push({ role: 'assistant', content: data.reply }); }
        else { t.remove(); history.pop(); add('note', data.error || 'The assistant is offline here. Please reach Vivian by email or LinkedIn.'); }
      } catch (e) {
        t.remove(); history.pop(); add('note', 'The assistant is offline here. Please reach Vivian by email or LinkedIn.');
      }
      body.scrollTop = body.scrollHeight; busy = false; send.disabled = false; sugg.classList.remove('busy'); input.focus();
    }
    form.addEventListener('submit', e => { e.preventDefault(); const q = input.value; input.value = ''; ask(q); });
    sugg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => ask(b.textContent)));
    body.addEventListener('click', e => { if (e.target.closest('.cb-book')) document.dispatchEvent(new CustomEvent('open-booking')); });
  })();

  // ---- Book a call ----
  // Slots come from /api/slots; requests are saved by /api/bookings (Upstash Redis).
  // After booking, the visitor gets a private link (?manage=id&t=token) to view or cancel.
  (function () {
    const EMAIL = 'xmzxm07@gmail.com';
    const $ = id => document.getElementById(id);
    const veil = $('bkVeil'), pick = $('bkPick'), done = $('bkDone'), manage = $('bkManage');
    const days = $('bkDays'), slots = $('bkSlots'), form = $('bkForm'), err = $('bkErr'), submit = $('bkSubmit');
    const nameIn = $('bkName'), emailIn = $('bkEmail'), topicIn = $('bkTopic');
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'your local time';
    const zoneLabel = zone.replace(/_/g, ' ');
    $('bkTz').textContent = zoneLabel;
    let opener = null, byDay = new Map(), chosen = null, minutes = 60, sgZone = 'Asia/Singapore', mine = null;

    const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const lenLabel = m => m % 60 ? `${m}-minute` : `${m / 60}-hour`;
    const timeLabel = s => s.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    const longLabel = (s, tz) => s.toLocaleString('en-US', { timeZone: tz, weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    const whenHTML = (iso, m) => {
      const s = new Date(iso);
      return `<strong>${esc(longLabel(s, zone))} (${esc(zoneLabel)})</strong><br>${esc(longLabel(s, sgZone))} (Singapore time) · ${esc(lenLabel(m))} call`;
    };
    const show = view => { pick.hidden = view !== pick; done.hidden = view !== done; manage.hidden = view !== manage; };
    const unavailable = msg => {
      days.innerHTML = `<p class="bk-empty">${esc(msg)} You can also email Vivian at <a href="mailto:${EMAIL}">${EMAIL}</a>.</p>`;
      slots.innerHTML = ''; submit.disabled = true;
    };
    async function api(path, opts) {
      const r = await fetch(path, opts);
      let data = {}; try { data = await r.json(); } catch (e) {}
      return { ok: r.ok, status: r.status, data };
    }

    function showDay(key) {
      chosen = null;
      days.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.key === key)));
      slots.innerHTML = '';
      for (const { s, available } of byDay.get(key) || []) {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = timeLabel(s);
        if (!available) { b.disabled = true; b.setAttribute('aria-label', `${timeLabel(s)}, unavailable`); slots.appendChild(b); continue; }
        b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', () => {
          chosen = s; err.textContent = '';
          slots.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        });
        slots.appendChild(b);
      }
    }
    async function loadSlots() {
      days.innerHTML = '<p class="bk-empty">Loading open times…</p>'; slots.innerHTML = ''; chosen = null;
      let res;
      try { res = await api('/api/slots'); } catch (e) { res = { ok: false, data: {} }; }
      if (!res.ok) return unavailable(res.data.error || 'Online booking is unavailable right now.');
      minutes = res.data.minutes || 60; sgZone = res.data.timeZone || sgZone;
      $('bkLen').textContent = lenLabel(minutes);
      byDay = new Map();
      for (const { start, available } of res.data.slots || []) {
        const s = new Date(start), k = s.toLocaleDateString('en-CA');  // YYYY-MM-DD in the visitor's zone
        if (!byDay.has(k)) byDay.set(k, []);
        byDay.get(k).push({ s, available });
      }
      const hasOpen = k => byDay.get(k).some(x => x.available);
      const firstOpen = [...byDay.keys()].find(hasOpen);
      if (!firstOpen) return unavailable('No open times in the next two weeks.');
      submit.disabled = false;
      days.innerHTML = '';
      for (const [k, list] of byDay) {
        const s = list[0].s, b = document.createElement('button');
        b.type = 'button'; b.dataset.key = k;
        if (!hasOpen(k)) b.classList.add('full');
        b.innerHTML = `${s.toLocaleDateString('en-US', { weekday: 'short' })}<b>${s.getDate()}</b>${s.toLocaleDateString('en-US', { month: 'short' })}`;
        b.addEventListener('click', () => showDay(k));
        days.appendChild(b);
      }
      showDay(firstOpen);
    }

    function openPanel(view) {
      opener = document.activeElement; show(view); veil.hidden = false;
      setTimeout(() => { const f = view.querySelector('button:not([disabled]), input'); (f || $('bkClose')).focus(); }, 50);
    }
    function open() { err.textContent = ''; openPanel(pick); loadSlots(); }
    function close() { veil.hidden = true; if (opener && opener.isConnected) opener.focus(); }
    $('bkBtn').addEventListener('click', open);
    document.addEventListener('open-booking', open);
    $('bkClose').addEventListener('click', close);
    $('bkFinish').addEventListener('click', close);
    veil.addEventListener('click', e => { if (e.target === veil) close(); });
    veil.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } });
    $('bkCopy').addEventListener('click', async () => {
      const link = $('bkLink');
      try { await navigator.clipboard.writeText(link.value); $('bkCopy').textContent = 'Copied'; }
      catch (e) { link.select(); }
    });

    form.addEventListener('submit', async e => {
      e.preventDefault();
      const name = nameIn.value.trim(), email = emailIn.value.trim(), topic = topicIn.value.trim();
      if (!chosen) { err.textContent = 'Please pick a time.'; return; }
      if (!name) { err.textContent = 'Please enter your name.'; nameIn.focus(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { err.textContent = 'Please enter a valid email.'; emailIn.focus(); return; }
      err.textContent = ''; submit.disabled = true; submit.textContent = 'Sending…';
      let res;
      try {
        res = await api('/api/bookings', { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ slot: chosen.toISOString(), name, email, topic, timeZone: zone, website: $('bkWebsite').value }) });
      } catch (e2) { res = { ok: false, status: 0, data: {} }; }
      submit.disabled = false; submit.textContent = 'Request this time';
      if (!res.ok) {
        err.textContent = res.data.error || 'Could not send your request. Please try again.';
        if (res.status === 409) loadSlots();
        return;
      }
      const b = res.data;
      $('bkSummary').innerHTML = `<p>${whenHTML(b.slot, b.minutes)}</p><p>Request received. Vivian will confirm by email at ${esc(email)}.</p>`;
      $('bkLink').value = `${location.origin}/?manage=${encodeURIComponent(b.id)}&t=${encodeURIComponent(b.token)}`;
      $('bkCopy').textContent = 'Copy';
      form.reset(); show(done); $('bkCopy').focus();
    });

    // Opened from a private manage link: show the booking and offer to cancel it.
    const STATUS = { pending: 'Waiting for Vivian to confirm', confirmed: 'Confirmed', completed: 'Completed', cancelled: 'Cancelled' };
    function renderMine() {
      $('bkManageInfo').innerHTML = `<p>${whenHTML(mine.b.slot, mine.b.minutes)}</p><p>Status: <strong>${esc(STATUS[mine.b.status] || mine.b.status)}</strong></p>`;
      const over = Date.parse(mine.b.slot) < Date.now();
      $('bkCancel').hidden = mine.b.status === 'cancelled' || mine.b.status === 'completed' || over;
    }
    async function openManage(id, token) {
      openPanel(manage);
      $('bkManageInfo').textContent = 'Loading your booking…'; $('bkCancel').hidden = true; $('bkManageErr').textContent = '';
      const q = `?id=${encodeURIComponent(id)}&token=${encodeURIComponent(token)}`;
      let res; try { res = await api('/api/bookings' + q); } catch (e) { res = { ok: false, data: {} }; }
      if (!res.ok) { $('bkManageInfo').textContent = res.data.error || 'Could not load this booking.'; return; }
      mine = { q, b: res.data }; renderMine();
    }
    $('bkCancel').addEventListener('click', async () => {
      if (!mine || !confirm('Cancel this call?')) return;
      const btn = $('bkCancel'); btn.disabled = true; $('bkManageErr').textContent = '';
      let res; try { res = await api('/api/bookings' + mine.q, { method: 'DELETE' }); } catch (e) { res = { ok: false, data: {} }; }
      btn.disabled = false;
      if (!res.ok) { $('bkManageErr').textContent = res.data.error || 'Could not cancel. Please email Vivian.'; return; }
      mine.b = res.data; renderMine();
    });
    const params = new URLSearchParams(location.search);
    if (params.get('manage') && params.get('t')) {
      const id = params.get('manage'), token = params.get('t');
      // Remove the private token from the address bar and history.
      try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {}
      openManage(id, token);
    }
  })();

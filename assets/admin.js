/* Admin shell: sidebar, top bar, export menu, drawer/modal helpers, bar chart. */
(function () {
  const NAV = [
    ['Overview', [['index.html', 'Overview', 'grid']]],
    ['Sales', [['sales.html', 'Field partners', 'users']]],
    ['Partners', [['restaurants.html', 'Restaurants', 'store'], ['coupons.html', 'Coupon rules', 'ticket']]],
    ['Activity', [['redemptions.html', 'Redemptions', 'list']]],
    ['Money', [['settlements.html', 'Payouts & refunds', 'scale']]],
  ];

  /* derived figures per field partner */
  DP.agentStats = (a) => {
    const revenue = a.sold * DP.avgTicket;
    const earned = Math.round((revenue * a.rate) / 100);
    return { revenue, earned, due: Math.max(0, earned - a.paid) };
  };

  DP.admin = function ({ page, title, subtitle }) {
    /* separate admin session: no sign-in, no panel */
    let ok = false;
    try { ok = !!localStorage.getItem('dinepass.admin'); } catch (e) { ok = true; }
    if (!ok) { location.replace('login.html'); return; }

    const items = NAV.flatMap(([, list]) => list);
    const aside = document.createElement('aside');
    aside.id = 'sidenav';
    aside.className = 'fixed inset-y-0 left-0 z-50 w-[248px] bg-white border-r border-line';
    aside.innerHTML = `
      <div class="h-full flex flex-col">
        <div class="h-16 px-5 flex items-center gap-2.5">
          ${logoMark('w-8 h-8')}
          <span class="font-bold text-[15px]">DinePass</span>
          <span class="text-[10px] font-bold uppercase tracking-[.1em] text-brand-700 bg-brand-50 px-1.5 py-0.5 rounded-md">Admin</span>
          <button class="lg:hidden ml-auto press w-9 h-9 rounded-lg hover:bg-ground grid place-items-center" data-close-nav aria-label="Close menu">${icon('x', 'w-4 h-4')}</button>
        </div>
        <nav class="flex-1 overflow-y-auto px-3 pt-4 space-y-0.5" aria-label="Admin">
          ${items.map(([href, label, ic]) => {
            const on = href === page;
            return `<a href="${href}" ${on ? 'aria-current="page"' : ''} class="flex items-center gap-3 h-10 px-3 rounded-lg text-[13.5px] transition ${on ? 'bg-ground text-ink font-bold' : 'text-ink-3 font-semibold hover:bg-ground/70 hover:text-ink'}">
              <span class="${on ? 'text-brand-600' : ''}">${icon(ic, 'w-[18px] h-[18px]')}</span>${label}</a>`;
          }).join('')}
        </nav>
        <div class="p-3 border-t border-line">
          <div class="flex items-center gap-3 px-2 py-2">
            <span class="w-9 h-9 rounded-full bg-brand-100 text-brand-700 grid place-items-center text-xs font-bold">OW</span>
            <div class="flex-1 min-w-0 leading-tight"><p class="text-[13px] font-semibold truncate">Owner</p><p class="text-[11px] text-ink-4">Kolkata</p></div>
            <button id="signout" class="press w-9 h-9 rounded-lg hover:bg-ground grid place-items-center text-ink-3" aria-label="Sign out" title="Sign out">${icon('logout', 'w-4 h-4')}</button>
          </div>
        </div>
      </div>`;
    document.body.prepend(aside);

    const scrim = document.createElement('div');
    scrim.className = 'fixed inset-0 z-40 bg-ink/40 hidden lg:hidden';
    document.body.appendChild(scrim);
    const openNav = () => { aside.classList.add('open'); scrim.classList.remove('hidden'); };
    const closeNav = () => { aside.classList.remove('open'); scrim.classList.add('hidden'); };
    scrim.addEventListener('click', closeNav);
    aside.querySelector('[data-close-nav]').addEventListener('click', closeNav);
    aside.querySelector('#signout').addEventListener('click', () => { try { localStorage.removeItem('dinepass.admin'); } catch (e) {} location.href = 'login.html'; });

    const top = document.getElementById('topbar');
    top.className = 'sticky z-30 bg-white border-b border-line';
    top.style.top = 'env(safe-area-inset-top, 0px)';
    top.innerHTML = `
      <div class="h-16 px-4 sm:px-8 flex items-center gap-3">
        <button class="lg:hidden press w-10 h-10 rounded-lg border border-line grid place-items-center" id="open-nav" aria-label="Open menu">${icon('menu')}</button>
        <form id="gsearch" class="hidden md:flex items-center gap-2 h-10 w-[360px] max-w-full px-3.5 rounded-lg bg-ground focus-within:bg-white focus-within:ring-2 focus-within:ring-brand-200" role="search">
          <span class="text-ink-4">${icon('search', 'w-4 h-4')}</span>
          <label for="gq" class="sr-only">Search</label>
          <input id="gq" placeholder="Search mobile number, coupon or ID" class="flex-1 min-w-0 bg-transparent outline-none text-[13px]">
          <kbd class="text-[10px] font-semibold text-ink-4 border border-line rounded px-1.5 py-0.5 bg-white">/</kbd>
        </form>
        <div class="ml-auto relative">
          <button class="press inline-flex items-center gap-2 h-10 px-3.5 rounded-lg border border-line text-[13px] font-semibold text-ink-2 hover:bg-ground" id="export-btn" aria-haspopup="menu" aria-expanded="false">${icon('download', 'w-4 h-4')}<span class="hidden sm:inline">Export</span>${icon('chevronDown', 'w-3.5 h-3.5')}</button>
          <div id="export-menu" class="hidden absolute right-0 mt-2 w-64 rounded-xl bg-white shadow-lift border border-line p-1.5 z-50" role="menu">
            <p class="px-3 pt-2 pb-1 text-[11px] font-bold uppercase tracking-[.12em] text-ink-4">CSV for Excel</p>
            ${[['revenue', 'Revenue by day'], ['redemptions', 'Redemption log'], ['partners', 'Field partner commissions'], ['restaurants', 'Restaurant payouts']].map(([k, l]) => `<button role="menuitem" data-export="${k}" class="w-full text-left flex items-center gap-2.5 h-10 px-3 rounded-lg text-[13px] font-semibold text-ink-2 hover:bg-ground">${l}</button>`).join('')}
          </div>
        </div>
      </div>`;
    document.getElementById('open-nav').addEventListener('click', openNav);

    const head = document.getElementById('pagehead');
    if (head) head.innerHTML = `<h1 class="text-2xl font-extrabold tracking-tight">${title}</h1>${subtitle ? `<p class="text-sm text-ink-3 mt-1">${subtitle}</p>` : ''}`;

    const gs = document.getElementById('gsearch');
    gs.addEventListener('submit', (e) => { e.preventDefault(); const v = document.getElementById('gq').value.trim(); location.href = 'redemptions.html' + (v ? '?q=' + encodeURIComponent(v) : ''); });
    document.addEventListener('keydown', (e) => { if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); document.getElementById('gq').focus(); } });

    const eb = document.getElementById('export-btn'), em = document.getElementById('export-menu');
    eb.addEventListener('click', (e) => { e.stopPropagation(); const o = em.classList.toggle('hidden'); eb.setAttribute('aria-expanded', !o); });
    document.addEventListener('click', () => { em.classList.add('hidden'); eb.setAttribute('aria-expanded', 'false'); });
    em.querySelectorAll('[data-export]').forEach((b) => b.addEventListener('click', () => DP.exportReport(b.dataset.export)));
  };
  DP.exportReport = function (k) {
    const stamp = new Date().toISOString().slice(0, 10);
    if (k === 'revenue') DP.csv(`dinepass-revenue-${stamp}.csv`, DP.daily.map((d) => ({ Date: d.date.toISOString().slice(0, 10), 'Memberships sold': d.sold, 'Revenue (INR)': d.revenue })));
    if (k === 'redemptions') DP.csv(`dinepass-redemptions-${stamp}.csv`, DP.redemptions.map((r) => ({ 'Redemption ID': r.id, 'Date time': r.at.toLocaleString('en-IN'), Customer: r.customer, Mobile: r.phone, Restaurant: r.restaurant, Offer: r.offer, Coupon: r.coupon, 'Bill (INR)': r.bill, 'Discount (INR)': r.discount, 'Paid (INR)': r.paid, Method: r.method, Status: r.status })));
    if (k === 'partners') DP.csv(`dinepass-field-partners-${stamp}.csv`, DP.agents.map((a) => { const s = DP.agentStats(a); return { Code: a.code, Name: a.name, Area: a.area, Mobile: a.phone, 'Memberships sold': a.sold, 'Revenue (INR)': s.revenue, 'Commission %': a.rate, 'Earned (INR)': s.earned, 'Paid (INR)': a.paid, 'Due (INR)': s.due }; }));
    if (k === 'restaurants') DP.csv(`dinepass-restaurants-${stamp}.csv`, DP.restaurants.map((r) => ({ Code: r.id, Name: r.name, Area: r.area, KYC: r.kyc, Bank: r.bank, Status: r.status, Redemptions: r.redemptions, 'Payout due (INR)': r.payout, 'On hold': r.hold ? 'Yes' : 'No' })));
    DP.toast('CSV downloaded');
  };

  /* Right-side drawer */
  DP.drawer = function (html, { width = 'max-w-lg' } = {}) {
    const w = document.createElement('div');
    w.className = 'fixed inset-0 z-[70]';
    w.innerHTML = `<div class="overlay" data-x></div><div role="dialog" aria-modal="true" class="drawer absolute z-[71] inset-y-0 right-0 w-full ${width} bg-white shadow-lift overflow-y-auto flex flex-col">${html}</div>`;
    document.body.appendChild(w); document.body.style.overflow = 'hidden';
    const close = () => { w.remove(); document.body.style.overflow = ''; document.removeEventListener('keydown', esc); };
    const esc = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', esc);
    w.querySelectorAll('[data-x]').forEach((b) => b.addEventListener('click', close));
    return { el: w, close };
  };

  /* Centered modal (also used for in-page confirmations; browser confirm() is not used) */
  DP.modal = function (html, { width = 'max-w-md' } = {}) {
    const w = document.createElement('div');
    w.className = 'fixed inset-0 z-[75] flex items-end sm:items-center justify-center p-0 sm:p-4';
    w.innerHTML = `<div class="overlay" data-x></div><div role="dialog" aria-modal="true" class="sheet relative z-[76] w-full ${width} bg-white rounded-t-[24px] sm:rounded-[24px] shadow-lift">${html}</div>`;
    document.body.appendChild(w);
    const close = () => { w.remove(); document.removeEventListener('keydown', esc); };
    const esc = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', esc);
    w.querySelectorAll('[data-x]').forEach((b) => b.addEventListener('click', close));
    return { el: w, close };
  };

  DP.confirm = function ({ title, body, cta = 'Confirm', tone = 'brand', onOk }) {
    const btn = tone === 'danger' ? 'bg-rose-600 hover:bg-rose-700' : 'bg-brand-600 hover:bg-brand-700';
    const m = DP.modal(`<div class="p-6"><h2 class="text-lg font-bold">${title}</h2><p class="mt-2 text-sm text-ink-3 leading-relaxed">${body}</p>
      <div class="mt-6 flex justify-end gap-2"><button data-x class="press h-10 px-4 rounded-xl border border-line text-sm font-semibold">Cancel</button><button data-ok class="press h-10 px-4 rounded-xl ${btn} text-white text-sm font-semibold">${cta}</button></div></div>`);
    m.el.querySelector('[data-ok]').addEventListener('click', () => { m.close(); onOk && onOk(); });
  };

  /* Status pill — shape + word, never color alone */
  DP.pill = function (status) {
    const map = {
      settled: ['bg-mint-50 text-mint-700', 'check', 'Settled'],
      live: ['bg-mint-50 text-mint-700', 'check', 'Live'],
      verified: ['bg-mint-50 text-mint-700', 'check', 'Verified'],
      active: ['bg-mint-50 text-mint-700', 'check', 'Active'],
      pending: ['bg-amber-50 text-amber-700', 'clock', 'Pending'],
      onboarding: ['bg-amber-50 text-amber-700', 'clock', 'Onboarding'],
      review: ['bg-amber-50 text-amber-700', 'clock', 'In review'],
      open: ['bg-amber-50 text-amber-700', 'clock', 'Open'],
      disputed: ['bg-rose-50 text-rose-700', 'flag', 'Disputed'],
      hold: ['bg-rose-50 text-rose-700', 'pause', 'On hold'],
      paused: ['bg-ground text-ink-3', 'pause', 'Paused'],
      inactive: ['bg-ground text-ink-3', 'pause', 'Inactive'],
      refunded: ['bg-brand-50 text-brand-700', 'refund', 'Refunded'],
      resolved: ['bg-ground text-ink-3', 'check', 'Resolved'],
      rejected: ['bg-ground text-ink-3', 'x', 'Rejected'],
    };
    const [c, ic, label] = map[status] || ['bg-ground text-ink-3', 'more', status];
    return `<span class="inline-flex items-center gap-1 h-6 px-2 rounded-full text-[11px] font-bold whitespace-nowrap ${c}">${icon(ic, 'w-3 h-3', 2.4)}${label}</span>`;
  };

  /* Single-series bar chart with crosshair tooltip. data: [{label, value, sub}] */
  DP.barChart = function (host, data, { fmt = (v) => v, height = 240, color, highlightLast = true } = {}) {
    color = color || brandColor(500);
    const W = Math.max(320, host.clientWidth || 640), H = height, pad = { t: 12, r: 8, b: 26, l: 44 };
    const max = Math.max(...data.map((d) => d.value));
    const step = Math.pow(10, Math.floor(Math.log10(max))) / 2;
    const top = Math.ceil(max / step) * step;
    const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
    const bw = iw / data.length, bar = Math.max(4, Math.min(18, bw - 4));
    const y = (v) => pad.t + ih - (v / top) * ih;
    const ticks = [0, top / 4, top / 2, (3 * top) / 4, top];
    let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" role="img" aria-label="Bar chart">`;
    ticks.forEach((t) => { svg += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y(t)}" y2="${y(t)}" stroke="#E3E8EF" stroke-width="1" ${t ? 'stroke-dasharray="2 4"' : ''}/><text x="${pad.l - 8}" y="${y(t) + 4}" text-anchor="end" font-size="11" fill="#8792A5" class="tnum">${fmt(t, true)}</text>`; });
    data.forEach((d, i) => {
      const x = pad.l + i * bw + (bw - bar) / 2, h = Math.max(2, (d.value / top) * ih);
      const last = highlightLast && i === data.length - 1;
      svg += `<path class="bar" style="animation-delay:${i * 18}ms" d="M${x},${y(0)} V${y(0) - h + 4} a4,4 0 0 1 4,-4 h${bar - 8} a4,4 0 0 1 4,4 V${y(0)} Z" fill="${last ? brandColor(900) : color}" opacity="${last ? 1 : 0.9}"/>`;
      if (i % 5 === 0 || i === data.length - 1) svg += `<text x="${x + bar / 2}" y="${H - 8}" text-anchor="middle" font-size="11" fill="#8792A5">${d.label}</text>`;
    });
    data.forEach((d, i) => { svg += `<rect data-i="${i}" x="${pad.l + i * bw}" y="${pad.t}" width="${bw}" height="${ih}" fill="transparent"/>`; });
    svg += `<line id="xh" x1="0" x2="0" y1="${pad.t}" y2="${y(0)}" stroke="#0F1B2D" stroke-opacity=".18" stroke-width="1" visibility="hidden"/></svg>`;
    host.style.position = 'relative';
    host.innerHTML = svg + `<div class="tip pointer-events-none absolute z-10 hidden rounded-xl bg-ink text-white px-3 py-2 text-xs shadow-lift whitespace-nowrap"></div>`;
    const tip = host.querySelector('.tip'), xh = host.querySelector('#xh'), el = host.querySelector('svg');
    host.querySelectorAll('rect[data-i]').forEach((r) => {
      r.addEventListener('mouseenter', () => {
        const d = data[r.dataset.i], i = +r.dataset.i;
        const cx = pad.l + i * bw + bw / 2;
        xh.setAttribute('x1', cx); xh.setAttribute('x2', cx); xh.setAttribute('visibility', 'visible');
        tip.innerHTML = `<p class="font-semibold">${d.tip || d.label}</p><p class="tnum text-white/80">${fmt(d.value)}${d.sub ? ' · ' + d.sub : ''}</p>`;
        tip.classList.remove('hidden');
        const scale = el.getBoundingClientRect().width / W;
        const left = Math.min(Math.max(cx * scale - tip.offsetWidth / 2, 0), host.clientWidth - tip.offsetWidth);
        tip.style.left = left + 'px'; tip.style.top = Math.max(0, y(d.value) * scale - tip.offsetHeight - 10) + 'px';
      });
    });
    el.addEventListener('mouseleave', () => { tip.classList.add('hidden'); xh.setAttribute('visibility', 'hidden'); });
  };

  /* QR codes (qrcode-generator from cdnjs). The SVG is for screen, the PNG is a printable table tent. */
  DP.qrModel = function (text) { const q = qrcode(0, 'M'); q.addData(text); q.make(); return q; };
  DP.qrSvg = function (text) {
    if (!window.qrcode) return '<p class="text-xs text-ink-3">QR library did not load (offline?)</p>';
    const q = DP.qrModel(text), n = q.getModuleCount();
    let d = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c},${r}h1v1h-1z`;
    return `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" class="w-full h-full" role="img" aria-label="QR code for ${DP.esc(text)}" shape-rendering="crispEdges"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><path d="${d}" fill="#0F1B2D"/></svg>`;
  };
  DP.qrPng = function ({ text, title, subtitle, code, filename }) {
    if (!window.qrcode) return DP.toast('QR library did not load', 'err');
    const q = DP.qrModel(text), n = q.getModuleCount();
    const W = 1200, H = 1600, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    g.fillStyle = brandColor(900); g.fillRect(0, 0, W, H);
    g.fillStyle = '#fff'; g.beginPath(); g.roundRect(90, 300, W - 180, W - 180, 48); g.fill();
    const size = W - 360, cell = Math.floor(size / n), off = (W - cell * n) / 2, top = 300 + (W - 180 - cell * n) / 2;
    g.fillStyle = '#0F1B2D';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) g.fillRect(off + c * cell, top + r * cell, cell, cell);
    g.fillStyle = '#fff'; g.textAlign = 'center';
    g.font = '800 64px "Plus Jakarta Sans", sans-serif'; g.fillText('Scan to pay with DinePass', W / 2, 150);
    g.font = '500 38px "Plus Jakarta Sans", sans-serif'; g.fillStyle = brandColor(200); g.fillText(subtitle || 'Coupons work only at this counter', W / 2, 215);
    g.fillStyle = '#fff'; g.font = '800 60px "Plus Jakarta Sans", sans-serif'; g.fillText(title, W / 2, 1300);
    g.font = '600 40px "JetBrains Mono", monospace'; g.fillStyle = brandColor(200); g.fillText(code, W / 2, 1370);
    g.font = '500 30px "Plus Jakarta Sans", sans-serif'; g.fillStyle = 'rgba(255,255,255,.6)'; g.fillText('Never pay staff in cash for coupons', W / 2, 1500);
    cv.toBlob((b) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = filename; document.body.appendChild(a); a.click(); a.remove(); DP.toast('QR poster downloaded'); });
  };

  /* Sparkline path for KPI tiles */
  DP.spark = function (vals, color) {
    color = color || brandColor(500);
    const W = 120, H = 36, max = Math.max(...vals), min = Math.min(...vals);
    const pts = vals.map((v, i) => [(i / (vals.length - 1)) * W, H - 4 - ((v - min) / (max - min || 1)) * (H - 8)]);
    const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
    const last = pts[pts.length - 1];
    return `<svg viewBox="0 0 ${W} ${H}" class="w-[120px] h-9" aria-hidden="true"><path d="${d} L${W},${H} L0,${H} Z" fill="${color}" opacity=".08"/><path d="${d}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${last[0]}" cy="${last[1]}" r="3" fill="${color}" stroke="#fff" stroke-width="2"/></svg>`;
  };
})();

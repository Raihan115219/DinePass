/* Customer app shell: session state, guards, tab bar, payment sheet. */
(function () {
  const KEY = 'dinepass.customer.v1';

  DP.load = function () { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return DP._mem || {}; } };
  DP.save = function (s) { DP._mem = s; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} };
  DP.reset = function () { DP._mem = {}; try { localStorage.removeItem(KEY); } catch (e) {} };

  /* Build a booklet of coupons for a plan, spread across live offers */
  DP.issueCoupons = function (planId, endDate) {
    const plan = DP.plans.find((p) => p.id === planId);
    const offers = DP.offers.filter((o) => o.active);
    const out = [];
    for (let i = 0; i < plan.coupons; i++) {
      const o = offers[i % offers.length];
      out.push({ id: DP.code(), offerId: o.id, restaurantId: o.restaurantId, status: 'available', expires: endDate });
    }
    return out;
  };

  DP.startMembership = function (s, planId, payment) {
    const plan = DP.plans.find((p) => p.id === planId);
    const start = new Date(); const end = new Date(); end.setMonth(end.getMonth() + plan.months);
    s.membership = { plan: plan.id, id: 'MB-' + Math.floor(55200 + Math.random() * 700), start: start.toISOString(), end: end.toISOString(), paid: plan.price, ref: s.ref || null };
    s.coupons = DP.issueCoupons(plan.id, end.toISOString());
    s.payments = s.payments || [];
    s.payments.unshift({ id: 'PAY-' + Math.random().toString(36).slice(2, 10).toUpperCase(), kind: 'membership', title: plan.name + ' membership', sub: plan.coupons + ' coupons · ' + plan.months + ' months', amount: plan.price, method: payment.method, at: start.toISOString(), ref: s.ref ? s.ref.code : null, gateway: 'pay_' + Math.random().toString(36).slice(2, 16) });
    DP.save(s);
  };

  /* A returning member with some history — for walking through the demo */
  DP.seedDemo = function (phone) {
    const s = { phone: phone || '98765 43210', name: 'Ananya Roy', ref: { code: 'AGT-RD07', name: 'Rahul Das' } };
    const start = new Date(); start.setMonth(start.getMonth() - 3);
    const end = new Date(start); end.setMonth(end.getMonth() + 12);
    s.membership = { plan: 'gold', id: 'MB-55184', start: start.toISOString(), end: end.toISOString(), paid: 999, ref: s.ref };
    s.coupons = DP.issueCoupons('gold', end.toISOString());
    s.payments = [];
    const used = [['OF-401', 1180, 9], ['OF-301', 360, 23], ['OF-101', 1620, 41]];
    used.forEach(([oid, bill, daysAgo]) => {
      const c = s.coupons.find((x) => x.offerId === oid && x.status === 'available');
      const o = DP.offer(oid); const r = DP.restaurant(o.restaurantId);
      const at = new Date(); at.setDate(at.getDate() - daysAgo); at.setHours(20, 14);
      const disc = DP.discountFor(o, bill);
      const rid = 'RD-' + (883900 - daysAgo * 7);
      c.status = 'used'; c.usedAt = at.toISOString(); c.redemptionId = rid; c.saved = disc;
      s.payments.push({ id: 'PAY-' + Math.random().toString(36).slice(2, 10).toUpperCase(), kind: 'redemption', title: r.name, sub: o.title, bill, discount: disc, amount: bill - disc, method: 'UPI', at: at.toISOString(), redemptionId: rid, couponId: c.id, restaurantId: r.id, gateway: 'pay_' + Math.random().toString(36).slice(2, 16) });
    });
    const exp = s.coupons.find((x) => x.offerId === 'OF-501' && x.status === 'available');
    if (exp) { exp.status = 'expired'; exp.expires = new Date(Date.now() - 6 * 864e5).toISOString(); }
    s.payments.push({ id: 'PAY-' + Math.random().toString(36).slice(2, 10).toUpperCase(), kind: 'membership', title: 'Gold membership', sub: '30 coupons · 12 months', amount: 999, method: 'UPI', at: start.toISOString(), ref: 'AGT-RD07', gateway: 'pay_' + Math.random().toString(36).slice(2, 16) });
    s.payments.sort((a, b) => new Date(b.at) - new Date(a.at));
    DP.save(s);
    return s;
  };

  /* Route guard: page declares data-need="session" or "membership" on <body> */
  DP.guard = function () {
    const need = document.body.dataset.need;
    const s = DP.load();
    if (need && !s.phone) { location.replace('login.html' + location.search); return null; }
    if (need === 'membership' && !s.membership) { location.replace('plans.html'); return null; }
    return s;
  };

  /* ================= Customer UI kit ================= */

  /* Floating glass header */
  DP.header = function (active) {
    const s = DP.load();
    document.body.classList.add('ambient');
    const links = [
      ['wallet', 'My coupons', 'wallet.html'],
      ['explore', 'Restaurants', 'partners.html'],
      ['history', 'Payments', 'history.html'],
      ['plans', 'Plans', 'plans.html'],
    ];
    const initials = s.name ? s.name.split(' ').map((w) => w[0]).join('') : '';
    const h = document.createElement('header');
    h.className = 'sticky z-40 px-3 sm:px-6 pt-3';
    h.style.top = 'env(safe-area-inset-top, 0px)';
    h.innerHTML = `
      <div class="glass mx-auto max-w-6xl h-16 rounded-2xl pl-3 pr-2 sm:px-3 flex items-center gap-3">
        <a href="wallet.html" class="flex items-center gap-2.5 font-extrabold text-[17px] tracking-tight shrink-0">${logoMark('w-9 h-9')}<span>DinePass</span></a>
        <nav aria-label="Main" class="hidden md:flex items-center gap-1 p-1 rounded-xl bg-ink/[.045] mx-auto">
          ${links.map(([id, label, href]) => `<a href="${href}" ${active === id ? 'aria-current="page"' : ''} class="h-9 px-4 rounded-lg flex items-center text-[13.5px] font-semibold transition ${active === id ? 'bg-white text-ink shadow-[0_1px_3px_rgba(15,27,45,.12)]' : 'text-ink-3 hover:text-ink'}">${label}</a>`).join('')}
        </nav>
        <div class="ml-auto md:ml-0 flex items-center gap-2">
          <a href="redeem.html" ${active === 'redeem' ? 'aria-current="page"' : ''} class="btn-glow press inline-flex items-center gap-2 h-10 px-3 sm:px-4 rounded-xl text-white text-[13px] font-semibold" aria-label="Scan and pay">${icon('scan', 'w-[18px] h-[18px]', 2)}<span class="hidden sm:inline">Scan &amp; pay</span></a>
          <a href="profile.html" ${active === 'account' ? 'aria-current="page"' : ''} class="hidden md:grid w-10 h-10 rounded-xl place-items-center text-xs font-bold text-white avatar-grad ring-2 ring-white" aria-label="Account">${initials || icon('user', 'w-4 h-4')}</a>
          <button type="button" id="menu-btn" class="md:hidden press w-10 h-10 rounded-xl bg-ink/[.05] grid place-items-center" aria-label="Open menu" aria-expanded="false">${icon('menu')}</button>
        </div>
      </div>
      <div id="menu" class="md:hidden glass mx-auto max-w-6xl mt-2 rounded-2xl p-2" hidden>
        <nav aria-label="Mobile" class="grid gap-1 text-[15px] font-semibold">
          ${links.concat([['account', 'Account', 'profile.html']]).map(([id, label, href]) => `<a href="${href}" class="h-11 px-3 rounded-xl flex items-center ${active === id ? 'bg-white text-ink shadow-sm' : 'text-ink-2'}">${label}</a>`).join('')}
        </nav>
      </div>`;
    document.body.prepend(h);
    const btn = h.querySelector('#menu-btn'), menu = h.querySelector('#menu');
    btn.addEventListener('click', () => { menu.hidden = !menu.hidden; btn.setAttribute('aria-expanded', !menu.hidden); });
  };

  DP.footer = function () {
    const f = document.createElement('footer');
    f.className = 'mt-20 px-4 sm:px-6 pb-24 sm:pb-10';
    f.innerHTML = `
      <div class="mx-auto max-w-6xl pt-8 border-t border-line flex flex-wrap items-center justify-between gap-4 text-[13px] text-ink-3">
        <span class="flex items-center gap-2">${logoMark('w-6 h-6')} <span>Never pay staff in cash. Every payment happens on DinePass.</span></span>
        <span>Help 033 4000 2210 · Payments by Razorpay</span>
      </div>`;
    document.body.appendChild(f);
  };

  /* old names kept so nothing breaks */
  DP.tabbar = function (active) { DP.header(active); DP.footer(); };
  DP.rail = function () {};

  /* Cuisine line art used on restaurant covers */
  const ART = {
    cloche: '<path d="M3 17h18M5 17a7 7 0 0 1 14 0M12 8V6.5M10 6.5h4"/><path d="M4 20h16"/>',
    fish: '<path d="M2 12s3.5-5 10-5c3 0 5 1.5 6.5 3L22 7v10l-3.5-3c-1.5 1.5-3.5 3-6.5 3C5.5 17 2 12 2 12Z"/><circle cx="7" cy="11" r="1"/>',
    coffee: '<path d="M4 8h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8Z"/><path d="M16 10h2a3 3 0 0 1 0 6h-2"/><path d="M8 2.5v3M12 2.5v3"/>',
    pot: '<path d="M3 10h18"/><path d="M5 10c0 5 3 8 7 8s7-3 7-8"/><path d="M8 6.5c0-1 1-2 2-2M12.5 6.5c0-1 1-2 2-2"/><path d="M9 21h6"/>',
    dumpling: '<path d="M3 15c0-5 4-9 9-9s9 4 9 9c0 2-2 3-4 3H7c-2 0-4-1-4-3Z"/><path d="M8 7.5 9 11M12 6v5M16 7.5 15 11"/>',
    skewer: '<path d="M4 20 20 4"/><circle cx="9" cy="15" r="2.2"/><circle cx="13" cy="11" r="2.2"/><circle cx="17" cy="7" r="1.6"/>',
    dosa: '<path d="M3 18 21 6l-2.5 12H3Z"/><path d="M8 18l9-9"/>',
    wok: '<path d="M2 11h20c0 4-4 7-10 7S2 15 2 11Z"/><path d="M22 11l1.5-2.5"/><path d="M8 7c0-1 1-2 2-2M13 7c0-1 1-2 2-2"/>',
  };
  const ART_FOR = { 'SAF-KOL-014': 'cloche', 'ILI-KOL-022': 'fish', 'L7C-KOL-031': 'coffee', 'BIR-KOL-008': 'pot', 'MOM-KOL-040': 'dumpling', 'TAN-KOL-019': 'skewer', 'DOS-KOL-027': 'dosa', 'CHI-KOL-033': 'wok' };
  DP.art = (r, cls = 'art') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ART[ART_FOR[r.id] || 'cloche']}</svg>`;

  /* Restaurant cover: gradient art in the restaurant's own color */
  DP.cover = (r, inner = '', cls = '') => `<div class="cover ${cls}" style="--tone:${r.tone}">${DP.art(r)}${inner}</div>`;
  DP.logoBadge = (r, cls = 'w-9 h-9 text-[11px]') => `<span class="${cls} shrink-0 rounded-xl grid place-items-center font-extrabold text-white bg-white/20 backdrop-blur border border-white/30">${r.initials}</span>`;

  DP.offerValue = (o) => o.type === 'percent' ? { big: o.value + '%', small: 'OFF' } : o.type === 'flat' ? { big: '₹' + o.value, small: 'OFF' } : { big: '1+1', small: 'FREE' };
  DP.offerTerms = (o) => [o.type === 'percent' ? 'Up to ' + DP.inr(o.cap) : null, o.minBill ? 'Bills ' + DP.inr(o.minBill) + '+' : null, o.type === 'bogo' ? 'Max ' + DP.inr(o.cap) : null].filter(Boolean).join(' · ') || 'One per visit';

  /* Coupon ticket: cover on top, perforation, details below */
  DP.ticket = function ({ o, r, count, coupon }) {
    const v = DP.offerValue(o);
    const used = coupon && coupon.status === 'used';
    const expired = coupon && coupon.status === 'expired';
    const foot = used
      ? `<span class="text-xs text-ink-3">Used ${DP.fmtDate(coupon.usedAt)}</span><span class="inline-flex items-center gap-1 h-8 px-3 rounded-lg bg-mint-50 text-mint-700 text-[13px] font-bold tnum">${icon('check', 'w-3.5 h-3.5', 2.6)} Saved ${DP.inr(coupon.saved)}</span>`
      : expired
      ? `<span class="text-xs text-ink-3">Expired ${DP.fmtDate(coupon.expires)}</span><span class="text-xs font-semibold text-ink-4">Can't be used</span>`
      : `<span class="text-xs text-ink-3">${DP.offerTerms(o)}</span><a href="redeem.html?r=${r.id}&o=${o.id}" class="btn-glow press shrink-0 inline-flex h-9 px-4 items-center gap-1.5 rounded-lg text-white text-[13px] font-semibold">Use ${icon('arrowRight', 'w-3.5 h-3.5', 2.2)}</a>`;
    return `
    <li class="vt-wrap ${expired ? 'is-off' : ''} ${used ? 'is-used' : ''}">
      <div class="vticket">
        ${DP.cover(r, `
          <div class="relative h-full p-4 flex flex-col justify-between text-white">
            <div class="flex items-center gap-2.5 min-w-0">
              ${DP.logoBadge(r)}
              <span class="min-w-0"><span class="block text-sm font-bold truncate">${r.name}</span><span class="block text-[11px] text-white/75 truncate">${r.area}</span></span>
              ${count ? `<span class="ml-auto shrink-0 text-[11px] font-bold px-2 py-1 rounded-full bg-black/20 backdrop-blur tnum">×${count}</span>` : ''}
            </div>
            <p class="flex items-baseline gap-1.5 drop"><span class="text-[34px] font-extrabold leading-none tracking-tight tnum">${v.big}</span><span class="text-xs font-extrabold tracking-wider">${v.small}</span></p>
          </div>
          ${used ? '<span class="stamp">REDEEMED</span>' : ''}`, 'h-[118px]')}
        <span class="perf-h" aria-hidden="true"></span>
        <div class="px-4 pt-5 pb-4">
          <p class="text-[14px] font-semibold text-ink leading-snug">${o.title}</p>
          <p class="mt-1 font-mono text-[11px] text-ink-4">${coupon ? coupon.id : 'Valid till ' + o.validity}</p>
          <div class="mt-4 flex items-center justify-between gap-3">${foot}</div>
        </div>
      </div>
    </li>`;
  };

  /* Membership pass with holographic sheen and 3D tilt */
  DP.pass = function (s) {
    const plan = DP.plans.find((p) => p.id === s.membership.plan);
    const end = new Date(s.membership.end);
    const mm = String(end.getMonth() + 1).padStart(2, '0') + '/' + String(end.getFullYear()).slice(-2);
    const idDigits = s.membership.id.replace(/\D/g, '');
    const phone = (s.phone || '').replace(/\D/g, '');
    return `
    <div class="pass p-6 sm:p-7 h-full min-h-[230px] flex flex-col" data-tilt>
      <div class="flex items-start justify-between">
        <span class="flex items-center gap-2 text-[13px] font-extrabold tracking-wide">${logoMark('w-7 h-7')} DinePass</span>
        <span class="text-[11px] font-extrabold tracking-[.16em] px-2.5 py-1 rounded-full bg-white/15 border border-white/25 backdrop-blur">${plan.name.toUpperCase()}</span>
      </div>
      <div class="mt-auto pt-6">
        <span class="pass-chip" aria-hidden="true"></span>
        <p class="mt-4 font-mono text-[15px] sm:text-[17px] tracking-[.22em] text-white/90">MB ${idDigits} · ${phone.slice(-4) || '0000'}</p>
        <div class="mt-3 flex items-end justify-between gap-4">
          <div><p class="text-[10px] uppercase tracking-[.18em] text-white/55">Member</p><p class="font-semibold">${DP.esc(s.name || '+91 ' + (s.phone || ''))}</p></div>
          <div class="text-right"><p class="text-[10px] uppercase tracking-[.18em] text-white/55">Valid thru</p><p class="font-semibold font-mono">${mm}</p></div>
        </div>
      </div>
    </div>`;
  };

  DP.tilt = function (root = document) {
    if (!window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return;
    root.querySelectorAll('[data-tilt]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 10}deg) rotateY(${(x - 0.5) * 12}deg) translateY(-2px)`;
        el.style.setProperty('--mx', x * 100 + '%');
        el.style.setProperty('--my', y * 100 + '%');
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  };

  /* Progress ring */
  DP.ring = function (value, total, { size = 96, stroke = 9, label = '', sub = '' } = {}) {
    const r = (size - stroke) / 2, c = 2 * Math.PI * r, k = total ? value / total : 0;
    return `<div class="relative shrink-0" style="width:${size}px;height:${size}px">
      <svg viewBox="0 0 ${size} ${size}" class="w-full h-full -rotate-90" aria-hidden="true">
        <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgb(var(--b100))" stroke-width="${stroke}"/>
        <circle class="ring-arc" cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgb(var(--b600))" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - k)}" style="--c:${c}"/>
      </svg>
      <div class="absolute inset-0 grid place-items-center text-center leading-tight"><div><p class="text-xl font-extrabold tnum">${label}</p><p class="text-[10px] font-semibold text-ink-4">${sub}</p></div></div>
    </div>`;
  };
  /* ---------- Payment sheet (Razorpay-style checkout, simulated) ---------- */
  DP.pay = function ({ amount, title, sub, onSuccess }) {
    const wrap = document.createElement('div');
    wrap.className = 'fixed inset-0 z-[70] flex items-end sm:items-center justify-center';
    wrap.innerHTML = `
      <div class="overlay" data-close></div>
      <div role="dialog" aria-modal="true" aria-labelledby="pay-title" class="sheet relative z-[71] w-full sm:max-w-md bg-white rounded-t-[28px] sm:rounded-[28px] shadow-sheet overflow-hidden" style="padding-bottom: max(16px, env(safe-area-inset-bottom, 0px))">
        <div class="sm:hidden mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-line"></div>
        <div class="px-6 pt-5 pb-4 flex items-start justify-between gap-4 border-b border-line">
          <div>
            <p class="text-xs font-semibold text-ink-4 uppercase tracking-[.1em]">Pay DinePass</p>
            <h2 id="pay-title" class="mt-1 text-[15px] font-semibold text-ink">${DP.esc(title)}</h2>
            <p class="text-xs text-ink-3">${DP.esc(sub || '')}</p>
          </div>
          <div class="text-right">
            <p class="text-2xl font-bold text-ink tnum">${DP.inr(amount)}</p>
            <button type="button" data-close class="text-xs font-semibold text-brand-600 hover:underline">Cancel</button>
          </div>
        </div>
        <div data-step="method" class="px-6 py-5">
          <div class="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-ground text-sm font-semibold" role="tablist">
            <button type="button" role="tab" aria-selected="true" data-m="UPI" class="press py-2.5 rounded-xl bg-white shadow-card text-ink">UPI</button>
            <button type="button" role="tab" aria-selected="false" data-m="Card" class="press py-2.5 rounded-xl text-ink-3">Card</button>
          </div>
          <div data-pane="UPI" class="mt-4 space-y-3">
            <p class="text-xs font-medium text-ink-3">Pay with an app</p>
            <div class="grid grid-cols-4 gap-2">
              ${['GPay', 'PhonePe', 'Paytm', 'BHIM'].map((a, i) => `<button type="button" data-app="${a}" class="press flex flex-col items-center gap-1.5 py-3 rounded-2xl border ${i === 0 ? 'border-brand-500 bg-brand-50' : 'border-line'} text-[11px] font-semibold text-ink-2"><span class="w-8 h-8 rounded-xl grid place-items-center text-white text-xs font-bold" style="background:${['#1A73E8', '#5F259F', '#00BAF2', '#00796B'][i]}">${a[0]}</span>${a}</button>`).join('')}
            </div>
            <label for="upi-id" class="block text-xs font-medium text-ink-3 pt-1">Or enter UPI ID</label>
            <input id="upi-id" type="text" inputmode="email" placeholder="name@okhdfcbank" class="w-full h-12 px-4 rounded-xl border border-line focus:border-brand-500 focus:shadow-focus outline-none text-[15px]">
          </div>
          <div data-pane="Card" class="mt-4 space-y-3" hidden>
            <label for="card-no" class="block text-xs font-medium text-ink-3">Card number</label>
            <input id="card-no" inputmode="numeric" placeholder="4111 1111 1111 1111" class="w-full h-12 px-4 rounded-xl border border-line focus:border-brand-500 focus:shadow-focus outline-none tnum">
            <div class="grid grid-cols-2 gap-3">
              <div><label for="card-exp" class="block text-xs font-medium text-ink-3 mb-1.5">Expiry</label><input id="card-exp" placeholder="MM / YY" class="w-full h-12 px-4 rounded-xl border border-line focus:border-brand-500 focus:shadow-focus outline-none tnum"></div>
              <div><label for="card-cvv" class="block text-xs font-medium text-ink-3 mb-1.5">CVV</label><input id="card-cvv" type="password" inputmode="numeric" maxlength="4" placeholder="•••" class="w-full h-12 px-4 rounded-xl border border-line focus:border-brand-500 focus:shadow-focus outline-none tnum"></div>
            </div>
          </div>
          <button type="button" data-paynow class="press mt-5 w-full h-14 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-[15px] flex items-center justify-center gap-2">${icon('lock', 'w-4 h-4', 2)} Pay ${DP.inr(amount)}</button>
          <p class="mt-3 text-center text-[11px] text-ink-4">Prototype checkout · no money moves · Payments by Razorpay</p>
        </div>
        <div data-step="wait" class="px-6 py-10 text-center" hidden>
          <div class="mx-auto w-14 h-14 rounded-full border-4 border-brand-100 border-t-brand-600 spin"></div>
          <p class="mt-5 font-semibold text-ink" data-waitmsg>Approve the request in your UPI app</p>
          <p class="mt-1 text-sm text-ink-3">Don't close this screen</p>
        </div>
      </div>`;
    document.body.appendChild(wrap);
    document.body.style.overflow = 'hidden';
    let method = 'UPI';
    const close = () => { wrap.remove(); document.body.style.overflow = ''; };
    wrap.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', close));
    wrap.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', () => {
      method = b.dataset.m;
      wrap.querySelectorAll('[data-m]').forEach((x) => { const on = x === b; x.setAttribute('aria-selected', on); x.className = 'press py-2.5 rounded-xl ' + (on ? 'bg-white shadow-card text-ink' : 'text-ink-3'); });
      wrap.querySelectorAll('[data-pane]').forEach((p) => (p.hidden = p.dataset.pane !== method));
    }));
    wrap.querySelectorAll('[data-app]').forEach((b) => b.addEventListener('click', () => {
      wrap.querySelectorAll('[data-app]').forEach((x) => x.className = x.className.replace('border-brand-500 bg-brand-50', 'border-line'));
      b.className = b.className.replace('border-line', 'border-brand-500 bg-brand-50');
    }));
    wrap.querySelector('[data-paynow]').addEventListener('click', () => {
      wrap.querySelector('[data-step="method"]').hidden = true;
      wrap.querySelector('[data-step="wait"]').hidden = false;
      if (method === 'Card') wrap.querySelector('[data-waitmsg]').textContent = 'Confirming with your bank';
      setTimeout(() => { close(); onSuccess && onSuccess({ method }); }, 1900);
    });
    document.addEventListener('keydown', function esc(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', esc); } });
  };

  /* Count-up for numbers marked data-count */
  DP.countUp = function (root = document) {
    root.querySelectorAll('[data-count]').forEach((el) => {
      const to = Number(el.dataset.count); const pre = el.dataset.prefix || ''; const dur = 900; const t0 = performance.now();
      const step = (t) => { const k = Math.min(1, (t - t0) / dur); const v = Math.round(to * (1 - Math.pow(1 - k, 3))); el.textContent = pre + v.toLocaleString('en-IN'); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
  };

  DP.fmtDate = (iso) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  DP.fmtDateTime = (iso) => new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
})();

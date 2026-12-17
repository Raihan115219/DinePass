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
    s.payments.unshift({ id: 'PAY-' + Math.random().toString(36).slice(2, 10).toUpperCase(), kind: 'membership', title: plan.name + ' membership', sub: plan.coupons + ' coupons for ' + plan.months + ' months', amount: plan.price, method: payment.method, at: start.toISOString(), ref: s.ref ? s.ref.code : null, gateway: 'pay_' + Math.random().toString(36).slice(2, 16) });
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
    s.payments.push({ id: 'PAY-' + Math.random().toString(36).slice(2, 10).toUpperCase(), kind: 'membership', title: 'Gold membership', sub: '30 coupons for 12 months', amount: 999, method: 'UPI', at: start.toISOString(), ref: 'AGT-RD07', gateway: 'pay_' + Math.random().toString(36).slice(2, 16) });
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

  /* ================= Customer UI kit (consumer look) ================= */

  /* Per-restaurant look for the customer app: food emoji, sample rating, cost for two */
  DP.look = {
    'SAF-KOL-014': { emoji: '🍖', rating: 4.5, ratings: 2140, forTwo: 1200, veg: 'both', km: 1.2, closes: 23 },
    'ILI-KOL-022': { emoji: '🐟', rating: 4.6, ratings: 1680, forTwo: 900, veg: 'both', km: 3.8, closes: 22.5 },
    'L7C-KOL-031': { emoji: '☕', rating: 4.3, ratings: 960, forTwo: 500, veg: 'veg', km: 4.5, closes: 22 },
    'BIR-KOL-008': { emoji: '🍛', rating: 4.4, ratings: 5210, forTwo: 700, veg: 'both', km: 2.4, closes: 23.5 },
    'MOM-KOL-040': { emoji: '🥟', rating: 4.2, ratings: 1320, forTwo: 400, veg: 'both', km: 1.6, closes: 22 },
    'TAN-KOL-019': { emoji: '🍢', rating: 4.1, ratings: 410, forTwo: 800, veg: 'both', km: 5.2, closes: 23 },
    'DOS-KOL-027': { emoji: '🫓', rating: 4.3, ratings: 870, forTwo: 350, veg: 'veg', km: 3.1, closes: 21.5 },
    'CHI-KOL-033': { emoji: '🍜', rating: 4.0, ratings: 640, forTwo: 800, veg: 'both', km: 6.4, closes: 23 },
  };
  /* dish-level veg marks for offers that name a dish; bill-level offers have none */
  DP.offerVeg = { 'OF-101': 'nonveg', 'OF-201': 'nonveg', 'OF-301': 'veg', 'OF-401': 'nonveg', 'OF-701': 'veg' };
  DP.lk = (r) => DP.look[r.id] || { emoji: '🍽️', rating: 4.2, ratings: 100, forTwo: 600, veg: 'both', km: 3, closes: 22 };

  /* Indian food-label marks: green dot in a green square for veg, brown triangle in a brown square for non-veg */
  DP.vegMark = (kind, cls = 'w-4 h-4') => kind === 'veg'
    ? `<svg class="${cls} shrink-0" viewBox="0 0 16 16" role="img" aria-label="Veg"><rect x="1" y="1" width="14" height="14" rx="2" fill="#fff" stroke="#0A8A3E" stroke-width="1.6"/><circle cx="8" cy="8" r="3.6" fill="#0A8A3E"/></svg>`
    : kind === 'nonveg'
    ? `<svg class="${cls} shrink-0" viewBox="0 0 16 16" role="img" aria-label="Non-veg"><rect x="1" y="1" width="14" height="14" rx="2" fill="#fff" stroke="#8B3A1A" stroke-width="1.6"/><path d="M8 4.2 12 11.4H4Z" fill="#8B3A1A"/></svg>`
    : '';
  DP.ratingCount = (n) => n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k' : String(n);
  const fmtHour = (h) => { const hh = Math.floor(h), mm = Math.round((h - hh) * 60); const ap = hh >= 12 ? 'pm' : 'am'; const h12 = ((hh + 11) % 12) + 1; return h12 + (mm ? ':' + String(mm).padStart(2, '0') : '') + ' ' + ap; };
  /* restaurants open 12 pm to their closing hour */
  DP.openState = (r) => { const lk = DP.lk(r); const now = new Date(); const h = now.getHours() + now.getMinutes() / 60; return h >= 12 && h < lk.closes ? { open: true, text: 'Open now, closes ' + fmtHour(lk.closes) } : { open: false, text: 'Opens at 12 pm' }; };
  /* days until an offer's own end date; only shown when it is close */
  DP.daysLeft = (o) => { const end = new Date(o.validity + ' 23:59'); return Math.ceil((end - Date.now()) / 864e5); };
  DP.endsSoon = (o) => { const d = DP.daysLeft(o); return d >= 0 && d <= 30 ? (d === 0 ? 'Ends today' : d === 1 ? 'Ends tomorrow' : `Ends in ${d} days`) : ''; };
  /* WhatsApp share without a fixed recipient: the person picks who gets it */
  DP.waLink = (text) => 'https://wa.me/?text=' + encodeURIComponent(text);
  DP.waIcon = (cls = 'w-5 h-5') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>`;

  /* "What are you craving?" shortcuts; q is matched against name, area and cuisine */
  DP.cats = [
    { label: 'Biryani', e: '🍛', q: 'Biryani', bg: '#FFF1E6' },
    { label: 'Bengali', e: '🐟', q: 'Bengali', bg: '#E8F6FA' },
    { label: 'Café', e: '☕', q: 'Café', bg: '#F3EDFF' },
    { label: 'Momos', e: '🥟', q: 'Momo', bg: '#EAF7EF' },
    { label: 'Mughlai', e: '🍖', q: 'Mughlai', bg: '#FFF4DE' },
    { label: 'Kebabs', e: '🍢', q: 'Kebab', bg: '#FDECEC' },
    { label: 'South Indian', e: '🫓', q: 'South Indian', bg: '#FFF8E1' },
    { label: 'Cold brew', e: '🧋', q: 'Café', bg: '#EEF2FF' },
  ];

  const initialsOf = (name) => (name ? name.split(' ').map((w) => w[0]).join('').slice(0, 2) : '');

  /* Top bar + bottom tab bar. opts: { search: true } adds the search row on phones;
     { back: 'page.html', title: '...' } turns the phone header into a back bar and hides the tab bar. */
  DP.header = function (active, opts = {}) {
    const s = DP.load();
    document.body.classList.add('c-app');
    const saved = (s.coupons || []).reduce((a, c) => a + (c.saved || 0), 0);
    const initials = initialsOf(s.name);
    const links = [
      ['wallet', 'Home', 'wallet.html'],
      ['explore', 'Restaurants', 'partners.html'],
      ['history', 'Payments', 'history.html'],
      ['plans', 'Plans', 'plans.html'],
    ];
    const searchForm = (cls) => `
      <form class="c-search ${cls}" action="partners.html" role="search">
        ${icon('search', 'w-5 h-5 shrink-0', 2)}
        <label class="sr-only" for="q-${cls.length}">Search restaurants and dishes</label>
        <input id="q-${cls.length}" name="q" data-rot-ph autocomplete="off" placeholder='Search "biryani"'>
      </form>`;
    const h = document.createElement('header');
    h.className = 'c-top';
    h.innerHTML = `
      <div class="mx-auto max-w-6xl px-4 sm:px-6 h-16 md:h-[72px] flex items-center gap-3 lg:gap-5">
        ${opts.back ? `<a href="${opts.back}" class="md:hidden -ml-2 w-11 h-11 grid place-items-center rounded-xl text-ink" aria-label="Back">${icon('chevronLeft', 'w-6 h-6', 2.2)}</a>
          <p class="md:hidden flex-1 min-w-0 font-semibold text-[18px] truncate">${opts.title || ''}</p>` : ''}
        <a href="wallet.html" class="hidden md:flex items-center gap-2 font-bold text-[22px] tracking-tight shrink-0 min-h-[44px]" aria-label="DinePass home">${logoMark('w-9 h-9')}<span>Dine<span class="text-brand-600">Pass</span></span></a>
        <button type="button" id="loc-btn" class="c-loc ${opts.back ? 'hidden lg:flex' : 'flex md:hidden lg:flex'} flex-1 lg:flex-none max-w-[60%] lg:max-w-[190px] min-h-[44px]" aria-label="Location: Kolkata, Park Street">
          <span class="pin">${icon('mapPin', 'w-[22px] h-[22px]', 2.2)}</span>
          <span class="min-w-0"><span class="flex items-center gap-0.5 font-bold text-[16px] leading-tight">Kolkata ${icon('chevronDown', 'w-4 h-4', 2.6)}</span><span class="block text-[13px] text-ink-3 truncate">Park Street</span></span>
        </button>
        ${searchForm('hidden lg:flex flex-1 max-w-sm')}
        <nav aria-label="Main" class="hidden md:flex items-center gap-0.5 md:ml-auto lg:ml-0">
          ${links.map(([id, label, href]) => `<a href="${href}" class="c-navlink" ${active === id ? 'aria-current="page"' : ''}>${label}</a>`).join('')}
        </nav>
        <div class="${opts.back ? 'hidden md:flex' : 'flex'} ml-auto md:ml-0 items-center gap-2">
          ${saved ? `<a href="history.html" class="md:hidden hit44 c-tag c-tag-leaf !rounded-full h-8 px-3 !text-[14px] tnum">${DP.inr(saved)} saved</a>` : ''}
          <a href="redeem.html" class="hidden md:inline-flex c-btn !h-11 !px-4 !text-[15px] !rounded-xl">${icon('scan', 'w-5 h-5', 2)} Scan &amp; Pay</a>
          <a href="profile.html" ${active === 'account' ? 'aria-current="page"' : ''} class="w-11 h-11 rounded-full grid place-items-center text-[15px] font-bold bg-brand-50 text-brand-700 shadow-[0_0_0_1px_#F1D3C4]" aria-label="Account">${initials || icon('user', 'w-5 h-5')}</a>
        </div>
      </div>
      ${opts.search ? `<div class="md:hidden px-4 pb-3">${searchForm('flex')}</div>` : ''}
      ${opts.search ? `<div class="hidden md:block lg:hidden px-6 pb-3 mx-auto max-w-6xl">${searchForm('flex')}</div>` : ''}`;
    document.body.prepend(h);
    const main = document.querySelector('main');
    if (main) {
      main.id = main.id || 'main'; main.tabIndex = -1; main.style.outline = 'none';
      const skip = document.createElement('a'); skip.href = '#' + main.id; skip.className = 'skip-link'; skip.textContent = 'Skip to main content';
      document.body.prepend(skip);
    }
    addEventListener('scroll', () => h.classList.toggle('scrolled', scrollY > 4), { passive: true });
    h.querySelector('#loc-btn').addEventListener('click', () => DP.toast('DinePass is live in Kolkata. More cities soon!'));

    /* rotating search hints, the way grocery and food apps do it */
    const hints = ['biryani', 'momos', 'cold brew', 'ilish thali', 'kebabs', 'dosa'];
    let k = 0;
    setInterval(() => { k = (k + 1) % hints.length; h.querySelectorAll('[data-rot-ph]').forEach((i) => { if (!i.value) i.placeholder = `Search "${hints[k]}"`; }); }, 2200);

    if (!opts.back) {
      const tabs = [
        ['wallet', 'Home', 'wallet.html', 'home'],
        ['explore', 'Explore', 'partners.html', 'store'],
        ['redeem', 'Scan & Pay', 'redeem.html', 'scan'],
        ['history', 'Payments', 'history.html', 'receipt'],
        ['account', 'Account', 'profile.html', 'user'],
      ];
      const t = document.createElement('nav');
      t.className = 'c-tabbar';
      t.setAttribute('aria-label', 'Tabs');
      t.innerHTML = `<div class="flex items-end">${tabs.map(([id, label, href, ic]) => id === 'redeem'
        ? `<a href="${href}" class="c-tab !justify-end pb-2" ${active === id ? 'aria-current="page"' : ''}><span class="c-fab">${icon(ic, 'w-6 h-6', 2.2)}</span><span>${label}</span></a>`
        : `<a href="${href}" class="c-tab" ${active === id ? 'aria-current="page"' : ''}>${icon(ic, 'w-[22px] h-[22px]', active === id ? 2.2 : 1.8)}<span>${label}</span></a>`).join('')}</div>`;
      document.body.appendChild(t);
      document.body.classList.add('has-tabbar');
    }
  };

  DP.footer = function () {
    const f = document.createElement('footer');
    f.className = 'mt-16 px-4 sm:px-6 pb-8';
    f.innerHTML = `
      <div class="mx-auto max-w-6xl pt-8 border-t border-[#E3E4E9] flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-[15px] text-ink-3">
        <span class="flex items-center gap-2">${logoMark('w-7 h-7')} <span><b class="text-ink font-semibold">DinePass.</b> Buy coupons. Eat out. Pay half.</span></span>
        <span>Never pay cash to anyone. Every payment happens in the app.</span>
        <span>Help: 033 4000 2210</span>
      </div>`;
    document.body.appendChild(f);
  };

  /* old names kept so nothing breaks */
  DP.tabbar = function (active) { DP.header(active); DP.footer(); };
  DP.rail = function () {};

  /* Restaurant cover: the restaurant's colour with its dish as the art */
  DP.art = (r) => `<span class="art emoji" aria-hidden="true">${DP.lk(r).emoji}</span>`;
  DP.cover = (r, inner = '', cls = '') => `<div class="cover ${cls}" style="--tone:${r.tone}">${DP.art(r)}${inner}</div>`;
  DP.logoBadge = (r, cls = 'w-9 h-9 text-[11px]') => `<span class="${cls} shrink-0 rounded-xl grid place-items-center font-extrabold text-white bg-white/20 backdrop-blur border border-white/30">${r.initials}</span>`;
  DP.emojiBadge = (r, cls = 'w-11 h-11 text-2xl rounded-xl') => `<span class="${cls} shrink-0 grid place-items-center emoji bg-white border border-[#EDE6DA]" aria-hidden="true">${DP.lk(r).emoji}</span>`;

  DP.cuisine = (r) => r.cuisine.replace(/ · /g, ', ');
  DP.offerValue = (o) => o.type === 'percent' ? { big: o.value + '%', small: 'OFF' } : o.type === 'flat' ? { big: '₹' + o.value, small: 'OFF' } : { big: '1+1', small: 'FREE' };
  DP.offerShort = (o) => o.type === 'percent' ? o.value + '% off' : o.type === 'flat' ? '₹' + o.value + ' off' : 'Buy 1 get 1';
  DP.offerLine = (o) => o.type === 'percent' ? `${o.value}% off up to ${DP.inr(o.cap)}` : o.type === 'flat' ? `${DP.inr(o.value)} off${o.minBill ? ' above ' + DP.inr(o.minBill) : ''}` : 'Buy 1 get 1 free';
  DP.offerTerms = (o) => o.type === 'percent' ? `Saves up to ${DP.inr(o.cap)}` : o.type === 'bogo' ? `Free item worth up to ${DP.inr(o.cap)}` : o.minBill ? `On bills of ${DP.inr(o.minBill)} or more` : 'One per visit';

  /* Coupon: coloured strip with the deal, details on the right */
  DP.ticket = function ({ o, r, count, coupon }) {
    const used = coupon && coupon.status === 'used';
    const expired = coupon && coupon.status === 'expired';
    const lk = DP.lk(r);
    const foot = used
      ? `<span class="text-[14px] text-ink-3">Used ${DP.fmtDate(coupon.usedAt)}</span><span class="c-tag c-tag-leaf tnum">${icon('check', 'w-3.5 h-3.5', 2.8)} Saved ${DP.inr(coupon.saved)}</span>`
      : expired
      ? `<span class="text-[14px] text-ink-3">Ended ${DP.fmtDate(coupon.expires)}</span><span class="text-[14px] font-semibold text-ink-3">Expired</span>`
      : `${DP.endsSoon(o) ? `<span class="c-tag bg-[#FDECEA] text-[#B42318]">${DP.endsSoon(o)}</span>` : `<span class="text-[14px] text-ink-3">Valid till ${o.validity}</span>`}<a href="redeem.html?r=${r.id}&o=${o.id}" class="cp-act">Use now</a>`;
    return `
    <li class="cp-wrap ${used ? 'is-used' : ''} ${expired ? 'is-off' : ''}">
      <div class="cp" style="--tone:${r.tone}">
        <div class="cp-strip"><span>${DP.offerShort(o)}</span></div>
        <div class="cp-body">
          <div class="flex items-start gap-3">
            ${DP.emojiBadge(r)}
            <div class="min-w-0 flex-1"><p class="font-semibold text-[17px] leading-tight truncate">${r.name}</p><p class="mt-0.5 text-[14px] text-ink-3 truncate">${r.area}</p></div>
            ${count ? `<span class="c-tag c-tag-sun shrink-0 tnum">${count} left</span>` : ''}
          </div>
          <p class="mt-3 text-[16px] font-semibold leading-snug flex items-start gap-1.5">${DP.offerVeg[o.id] ? `<span class="mt-[3px]">${DP.vegMark(DP.offerVeg[o.id])}</span>` : ''}<span>${o.title}</span></p>
          <p class="mt-0.5 text-[14px] text-ink-3">${DP.offerTerms(o)}</p>
          <div class="mt-auto pt-3 mt-3 border-t border-dashed border-[#E6DED0] flex items-center justify-between gap-3">${foot}</div>
        </div>
      </div>
    </li>`;
  };

  /* Restaurant card in the food-app style: big art, offer over the photo, rating pill */
  DP.restCard = function (r, { mine = 0, href } = {}) {
    const lk = DP.lk(r);
    const offers = DP.offers.filter((o) => o.active && o.restaurantId === r.id);
    const best = offers[0];
    const open = DP.openState(r);
    return `<a href="${href || 'redeem.html?r=' + r.id}" class="rc h-full">
      ${DP.cover(r, `
        ${mine ? `<span class="absolute top-3 left-3 c-tag bg-white text-ink tnum">${mine} coupon${mine === 1 ? '' : 's'} yours</span>` : ''}
        ${best ? `<div class="absolute left-4 right-[120px] bottom-3.5 text-white"><p class="offer-line">${DP.offerLine(best)}</p>${offers.length > 1 ? `<p class="text-[14px] text-white/90 mt-1">and ${offers.length - 1} more deal${offers.length > 2 ? 's' : ''}</p>` : ''}</div>` : ''}`, 'rc-cover h-[132px]')}
      <div class="p-4">
        <div class="flex items-start justify-between gap-2">
          <p class="font-semibold text-[18px] leading-tight min-w-0">${r.name}</p>
          <span class="shrink-0 text-right"><span class="c-rating">${lk.rating} ${icon('star', 'w-3 h-3', 2.6)}</span><span class="block text-[13px] text-ink-3 mt-0.5">${DP.ratingCount(lk.ratings)} ratings</span></span>
        </div>
        <p class="mt-0.5 text-[15px] text-ink-3 truncate">${lk.veg === 'veg' ? `<span class="inline-flex items-center gap-1 font-semibold text-[#0A7A38] mr-1">${DP.vegMark('veg', 'w-3.5 h-3.5')}Pure veg,</span>` : ''}${DP.cuisine(r)}</p>
        <div class="mt-0.5 flex justify-between gap-3 text-[15px] text-ink-3"><span class="truncate">${lk.km} km away, ${r.area}</span><span class="shrink-0">${DP.inr(lk.forTwo)} for two</span></div>
        <p class="mt-1.5 text-[14px] font-medium ${open.open ? 'text-[#087443]' : 'text-ink-3'}">${open.text}</p>
      </div>
    </a>`;
  };

  /* Offer banner for the home carousel */
  DP.banner = function (o, r) {
    return `<a href="redeem.html?r=${r.id}&o=${o.id}" class="c-banner w-[86%] sm:w-[400px] p-5 flex flex-col" style="--tone:${r.tone}">
      <span class="plate emoji" aria-hidden="true">${DP.lk(r).emoji}</span>
      <p class="text-[15px] font-medium text-white/90 pr-[130px]">${r.name}</p>
      <p class="mt-1 text-[40px] font-extrabold leading-none">${DP.offerShort(o)}</p>
      <p class="mt-1.5 text-[15px] text-white/90 pr-[130px] leading-snug">${o.title.replace(/^(\d+% off|Flat ₹\d+ off|Buy 1 get 1)\s*(on\s*)?/i, '') || o.title}</p>
      <span class="mt-auto pt-4"><span class="inline-flex items-center h-9 px-4 rounded-lg bg-white text-ink text-[15px] font-semibold">Use coupon</span></span>
    </a>`;
  };

  /* Membership card, coloured by tier */
  DP.pass = function (s) {
    const plan = DP.plans.find((p) => p.id === s.membership.plan);
    const medal = { silver: '🥈', gold: '🥇', family: '👨‍👩‍👧' }[plan.id] || '🎟️';
    const left = (s.coupons || []).filter((c) => c.status === 'available').length;
    return `
    <div class="c-pass ${plan.id === 'gold' ? '' : plan.id}" data-tilt>
      <div class="flex items-start justify-between gap-3">
        <span class="flex items-center gap-2 font-bold text-[16px]">${logoMark('w-7 h-7')} DinePass</span>
        <span class="inline-flex items-center gap-1.5 text-[14px] font-semibold px-2.5 py-1 rounded-full bg-white/45"><span class="emoji text-sm" aria-hidden="true">${medal}</span>${plan.name}</span>
      </div>
      <p class="mt-5 text-[13px] opacity-75">Member</p>
      <p class="text-[22px] font-bold leading-tight">${DP.esc(s.name || '+91 ' + (s.phone || ''))}</p>
      <div class="mt-auto pt-5 flex items-end justify-between gap-3">
        <div><p class="text-[13px] opacity-75">Coupons left</p><p class="text-[20px] font-bold tnum">${left}<span class="text-[14px] font-semibold opacity-70"> / ${(s.coupons || []).length}</span></p></div>
        <div class="text-right"><p class="text-[13px] opacity-75">Valid till</p><p class="font-semibold">${DP.fmtDate(s.membership.end)}</p><p class="text-[13px] opacity-75">${s.membership.id}</p></div>
      </div>
    </div>`;
  };

  DP.tilt = function (root = document) {
    if (!window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return;
    root.querySelectorAll('[data-tilt]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 8}deg) rotateY(${(x - 0.5) * 10}deg) translateY(-2px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  };

  /* Progress ring */
  DP.ring = function (value, total, { size = 96, stroke = 9, label = '', sub = '', color = 'rgb(var(--b500))', track = 'rgb(var(--b100))' } = {}) {
    const r = (size - stroke) / 2, c = 2 * Math.PI * r, k = total ? Math.min(1, value / total) : 0;
    return `<div class="relative shrink-0" style="width:${size}px;height:${size}px">
      <svg viewBox="0 0 ${size} ${size}" class="w-full h-full -rotate-90" aria-hidden="true">
        <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${track}" stroke-width="${stroke}"/>
        <circle class="ring-arc" cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - k)}" style="--c:${c}"/>
      </svg>
      <div class="absolute inset-0 grid place-items-center text-center leading-tight"><div><p class="text-xl font-bold tnum text-ink">${label}</p><p class="text-[12px] font-medium text-ink-3">${sub}</p></div></div>
    </div>`;
  };

  /* Confetti burst inside a positioned element */
  DP.confetti = function (host, n = 36) {
    const box = document.createElement('div');
    box.className = 'confetti';
    const colors = ['#FF5A1F', '#FFC93C', '#0B8F50', '#6C3CE1', '#E8336D', '#1A9BD7'];
    box.innerHTML = Array.from({ length: n }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${colors[i % colors.length]};animation-delay:${Math.random() * 0.5}s;transform:rotate(${Math.random() * 180}deg)"></i>`).join('');
    host.appendChild(box);
    setTimeout(() => box.remove(), 3400);
  };

  /* Modal focus: move focus in, keep Tab inside, close on Escape, give focus back to the opener */
  DP.dialog = function (root, onClose) {
    const opener = document.activeElement;
    const focusables = () => [...root.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter((el) => el.offsetParent !== null);
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); onClose(); return; }
      if (e.key !== 'Tab') return;
      const f = focusables(); if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    const target = root.querySelector('[data-autofocus]') || root.querySelector('[role="dialog"]') || root;
    if (!target.hasAttribute('tabindex') && target.matches('[role="dialog"], div')) target.tabIndex = -1;
    setTimeout(() => target.focus({ preventScroll: true }), 30);
    return function release() { document.removeEventListener('keydown', onKey); if (opener && opener.focus) opener.focus({ preventScroll: true }); };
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
            <p class="text-[14px] font-semibold text-ink-3">Pay DinePass</p>
            <h2 id="pay-title" class="mt-1 text-[15px] font-semibold text-ink">${DP.esc(title)}</h2>
            <p class="text-xs text-ink-3">${DP.esc(sub || '')}</p>
          </div>
          <div class="text-right">
            <p class="text-2xl font-bold text-ink tnum">${DP.inr(amount)}</p>
            <button type="button" data-close class="hit44 text-[15px] font-semibold text-brand-700 hover:underline">Cancel</button>
          </div>
        </div>
        <div data-step="method" class="px-6 py-5">
          <div class="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-ground text-sm font-semibold" role="group" aria-label="Payment method">
            <button type="button" aria-pressed="true" data-m="UPI" class="press py-3 rounded-xl bg-white shadow-card text-ink">UPI</button>
            <button type="button" aria-pressed="false" data-m="Card" class="press py-3 rounded-xl text-ink-3">Card</button>
          </div>
          <div data-pane="UPI" class="mt-4 space-y-3">
            <p class="text-xs font-medium text-ink-3">Pay with an app</p>
            <div class="grid grid-cols-4 gap-2">
              ${['GPay', 'PhonePe', 'Paytm', 'BHIM'].map((a, i) => `<button type="button" data-app="${a}" aria-pressed="${i === 0}" class="press flex flex-col items-center gap-1.5 py-3 rounded-2xl border ${i === 0 ? 'border-brand-500 bg-brand-50' : 'border-line'} text-[11px] font-semibold text-ink-2"><span class="w-8 h-8 rounded-xl grid place-items-center text-white text-xs font-bold" style="background:${['#1A73E8', '#5F259F', '#00BAF2', '#00796B'][i]}">${a[0]}</span>${a}</button>`).join('')}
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
          <p class="mt-3 text-center text-[11px] text-ink-4">Prototype checkout. No money moves.</p>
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
    let release = () => {};
    const close = () => { wrap.remove(); document.body.style.overflow = ''; release(); };
    wrap.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', close));
    wrap.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', () => {
      method = b.dataset.m;
      wrap.querySelectorAll('[data-m]').forEach((x) => { const on = x === b; x.setAttribute('aria-pressed', on); x.className = 'press py-3 rounded-xl ' + (on ? 'bg-white shadow-card text-ink' : 'text-ink-3'); });
      wrap.querySelectorAll('[data-pane]').forEach((p) => (p.hidden = p.dataset.pane !== method));
    }));
    wrap.querySelectorAll('[data-app]').forEach((b) => b.addEventListener('click', () => {
      wrap.querySelectorAll('[data-app]').forEach((x) => { x.className = x.className.replace('border-brand-500 bg-brand-50', 'border-line'); x.setAttribute('aria-pressed', 'false'); });
      b.className = b.className.replace('border-line', 'border-brand-500 bg-brand-50'); b.setAttribute('aria-pressed', 'true');
    }));
    wrap.querySelector('[data-paynow]').addEventListener('click', () => {
      wrap.querySelector('[data-step="method"]').hidden = true;
      wrap.querySelector('[data-step="wait"]').hidden = false;
      if (method === 'Card') wrap.querySelector('[data-waitmsg]').textContent = 'Confirming with your bank';
      wrap.querySelector('[data-step="wait"]').setAttribute('role', 'status');
      setTimeout(() => { close(); onSuccess && onSuccess({ method }); }, 1900);
    });
    release = DP.dialog(wrap, close);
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

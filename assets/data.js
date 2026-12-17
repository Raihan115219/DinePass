/* Sample data for the prototype. Every figure here is an example, not real business data. */
window.DP = window.DP || {};

DP.restaurants = [
  { id: 'SAF-KOL-014', name: 'Saffron Courtyard', area: 'Park Street', cuisine: 'Mughlai · North Indian', initials: 'SC', tone: '#B45309', kyc: 'verified', bank: 'HDFC ••4421', status: 'live', redemptions: 412, payout: 186420, hold: false },
  { id: 'ILI-KOL-022', name: 'Ilish Ghar', area: 'Gariahat', cuisine: 'Bengali', initials: 'IG', tone: '#0E7490', kyc: 'verified', bank: 'SBI ••0917', status: 'live', redemptions: 298, payout: 124880, hold: false },
  { id: 'L7C-KOL-031', name: 'Lane 7 Café', area: 'Salt Lake Sec V', cuisine: 'Café · Bakes', initials: 'L7', tone: '#7C3AED', kyc: 'verified', bank: 'ICICI ••3380', status: 'live', redemptions: 356, payout: 98410, hold: false },
  { id: 'BIR-KOL-008', name: 'The Biryani Room', area: 'New Market', cuisine: 'Biryani · Kebabs', initials: 'BR', tone: '#B91C1C', kyc: 'verified', bank: 'Axis ••7712', status: 'live', redemptions: 521, payout: 231760, hold: true },
  { id: 'MOM-KOL-040', name: 'Momo Junction', area: 'Camac Street', cuisine: 'Tibetan · Chinese', initials: 'MJ', tone: '#047857', kyc: 'verified', bank: 'Kotak ••2208', status: 'live', redemptions: 187, payout: 41260, hold: false },
  { id: 'TAN-KOL-019', name: 'Tandoor Tales', area: 'Ballygunge', cuisine: 'Tandoor · Punjabi', initials: 'TT', tone: '#C2410C', kyc: 'pending', bank: 'Pending', status: 'onboarding', redemptions: 0, payout: 0, hold: false },
  { id: 'DOS-KOL-027', name: 'Dosa Street', area: 'Lake Market', cuisine: 'South Indian', initials: 'DS', tone: '#A16207', kyc: 'verified', bank: 'Canara ••5531', status: 'live', redemptions: 143, payout: 28950, hold: false },
  { id: 'CHI-KOL-033', name: 'Chimney & Co.', area: 'Tangra', cuisine: 'Indo-Chinese', initials: 'CC', tone: '#9F1239', kyc: 'review', bank: 'PNB ••6610', status: 'paused', redemptions: 64, payout: 15200, hold: false },
  /* Beyond dining: hotels, airport lounges, flights and airport cabs across India. cat and city are read by the customer app. */
  { id: 'MRG-GOA-101', cat: 'stays', city: 'Goa', name: 'The Marigold Residency', area: 'Candolim, Goa', cuisine: 'Beach resort · Pool · Breakfast', initials: 'MR', tone: '#0F766E', kyc: 'verified', bank: 'HDFC ••5120', status: 'live', redemptions: 96, payout: 212400, hold: false },
  { id: 'LTS-DEL-102', cat: 'stays', city: 'Delhi NCR', name: 'Lotus Grand', area: 'Aerocity, New Delhi', cuisine: 'Business hotel · Near the airport', initials: 'LG', tone: '#7C2D12', kyc: 'verified', bank: 'ICICI ••8841', status: 'live', redemptions: 74, payout: 168900, hold: false },
  { id: 'SKY-CCU-201', cat: 'lounge', city: 'Kolkata', name: 'Sky Lounge', area: 'Kolkata Airport (CCU), domestic', cuisine: 'Airport lounge · Buffet · Wi-Fi', initials: 'SL', tone: '#1E3A8A', kyc: 'verified', bank: 'Axis ••3307', status: 'live', redemptions: 233, payout: 186400, hold: false },
  { id: 'HRZ-DEL-202', cat: 'lounge', city: 'Delhi NCR', name: 'Horizon Lounge', area: 'Delhi Airport (DEL), Terminal 3', cuisine: 'Airport lounge · Showers · Bar', initials: 'HL', tone: '#334155', kyc: 'verified', bank: 'SBI ••2290', status: 'live', redemptions: 188, payout: 150400, hold: false },
  { id: 'CST-BOM-203', cat: 'lounge', city: 'Mumbai', name: 'Coast Lounge', area: 'Mumbai Airport (BOM), Terminal 2', cuisine: 'Airport lounge · Buffet · Quiet zone', initials: 'CL', tone: '#155E75', kyc: 'verified', bank: 'Kotak ••6612', status: 'live', redemptions: 141, payout: 112800, hold: false },
  { id: 'FLY-IND-301', cat: 'flights', city: 'All India', name: 'FlyNow', area: 'Online, flights from every Indian airport', cuisine: 'Flight bookings · Domestic and international', initials: 'FN', tone: '#1D4ED8', kyc: 'verified', bank: 'HDFC ••0045', status: 'live', redemptions: 312, payout: 1420000, hold: false },
  { id: 'CRD-CCU-401', cat: 'cabs', city: 'Kolkata', name: 'CityRide Airport Cabs', area: 'Kolkata Airport (CCU)', cuisine: 'Airport pickups and drops', initials: 'CR', tone: '#3F6212', kyc: 'verified', bank: 'Canara ••7731', status: 'live', redemptions: 402, payout: 96500, hold: false },
  { id: 'CRD-BLR-402', cat: 'cabs', city: 'Bengaluru', name: 'CityRide Airport Cabs', area: 'Bengaluru Airport (BLR)', cuisine: 'Airport pickups and drops', initials: 'CR', tone: '#3F6212', kyc: 'verified', bank: 'Canara ••7740', status: 'live', redemptions: 268, payout: 71200, hold: false },
];
DP.restaurants.forEach((r) => { r.cat = r.cat || 'dining'; r.city = r.city || 'Kolkata'; });

/* Offer rules (admin "Coupon management"). One coupon in a member's wallet = one use of an offer. */
DP.offers = [
  { id: 'OF-101', restaurantId: 'SAF-KOL-014', title: '50% off Mutton Galouti platter', type: 'percent', value: 50, cap: 250, minBill: 0, perMember: 1, dailyCap: 40, validity: '31 Mar 2027', active: true },
  { id: 'OF-102', restaurantId: 'SAF-KOL-014', title: 'Flat ₹200 off on ₹1,200+', type: 'flat', value: 200, cap: 200, minBill: 1200, perMember: 2, dailyCap: 60, validity: '31 Mar 2027', active: true },
  { id: 'OF-201', restaurantId: 'ILI-KOL-022', title: '40% off Bhapa Ilish thali', type: 'percent', value: 40, cap: 220, minBill: 0, perMember: 1, dailyCap: 30, validity: '28 Feb 2027', active: true },
  { id: 'OF-301', restaurantId: 'L7C-KOL-031', title: 'Buy 1 get 1 on any cold brew', type: 'bogo', value: 100, cap: 180, minBill: 0, perMember: 2, dailyCap: 80, validity: '31 Jan 2027', active: true },
  { id: 'OF-401', restaurantId: 'BIR-KOL-008', title: '50% off Kolkata Chicken Biryani', type: 'percent', value: 50, cap: 200, minBill: 0, perMember: 2, dailyCap: 120, validity: '31 Mar 2027', active: true },
  { id: 'OF-402', restaurantId: 'BIR-KOL-008', title: 'Flat ₹150 off on ₹800+', type: 'flat', value: 150, cap: 150, minBill: 800, perMember: 1, dailyCap: 60, validity: '31 Mar 2027', active: true },
  { id: 'OF-501', restaurantId: 'MOM-KOL-040', title: 'Free steamed momo plate on ₹500+', type: 'flat', value: 160, cap: 160, minBill: 500, perMember: 1, dailyCap: 50, validity: '31 Dec 2026', active: true },
  { id: 'OF-701', restaurantId: 'DOS-KOL-027', title: '30% off family dosa combo', type: 'percent', value: 30, cap: 180, minBill: 0, perMember: 1, dailyCap: 40, validity: '30 Apr 2027', active: false },
  { id: 'OF-801', restaurantId: 'MRG-GOA-101', title: '20% off your room bill', type: 'percent', value: 20, cap: 2500, minBill: 0, perMember: 1, dailyCap: 10, validity: '31 May 2027', active: true },
  { id: 'OF-802', restaurantId: 'MRG-GOA-101', title: 'Flat ₹1,500 off a 2-night stay', type: 'flat', value: 1500, cap: 1500, minBill: 8000, perMember: 1, dailyCap: 10, validity: '31 May 2027', active: true },
  { id: 'OF-811', restaurantId: 'LTS-DEL-102', title: '15% off room nights', type: 'percent', value: 15, cap: 2000, minBill: 0, perMember: 2, dailyCap: 15, validity: '31 Mar 2027', active: true },
  { id: 'OF-901', restaurantId: 'SKY-CCU-201', title: 'Flat ₹1,000 off lounge entry', type: 'flat', value: 1000, cap: 1000, minBill: 1500, perMember: 2, dailyCap: 60, validity: '30 Jun 2027', active: true },
  { id: 'OF-911', restaurantId: 'HRZ-DEL-202', title: 'Buy 1 get 1 lounge entry', type: 'bogo', value: 100, cap: 1800, minBill: 0, perMember: 1, dailyCap: 40, validity: '30 Jun 2027', active: true },
  { id: 'OF-921', restaurantId: 'CST-BOM-203', title: 'Flat ₹1,000 off lounge entry', type: 'flat', value: 1000, cap: 1000, minBill: 1500, perMember: 2, dailyCap: 50, validity: '30 Jun 2027', active: true },
  { id: 'OF-951', restaurantId: 'FLY-IND-301', title: 'Flat ₹750 off domestic flights', type: 'flat', value: 750, cap: 750, minBill: 4000, perMember: 2, dailyCap: 200, validity: '31 Mar 2027', active: true },
  { id: 'OF-952', restaurantId: 'FLY-IND-301', title: '10% off international flights', type: 'percent', value: 10, cap: 3000, minBill: 0, perMember: 1, dailyCap: 100, validity: '31 Mar 2027', active: true },
  { id: 'OF-981', restaurantId: 'CRD-CCU-401', title: 'Flat ₹200 off airport rides', type: 'flat', value: 200, cap: 200, minBill: 500, perMember: 3, dailyCap: 120, validity: '31 Mar 2027', active: true },
  { id: 'OF-982', restaurantId: 'CRD-BLR-402', title: 'Flat ₹200 off airport rides', type: 'flat', value: 200, cap: 200, minBill: 500, perMember: 3, dailyCap: 120, validity: '31 Mar 2027', active: true },
];

DP.plans = [
  { id: 'silver', name: 'Silver', price: 499, months: 6, coupons: 12, note: 'For trying it out', perks: ['12 coupons across 6 partners', 'Valid for 6 months', 'One coupon per visit'] },
  { id: 'gold', name: 'Gold', price: 999, months: 12, coupons: 30, note: 'Most members pick this', popular: true, perks: ['30 coupons across all partners', 'Valid for 12 months', 'New partners added free', 'Priority support'] },
  { id: 'family', name: 'Family', price: 1499, months: 12, coupons: 48, note: 'Up to 4 numbers', perks: ['48 coupons, shared by 4 numbers', 'Valid for 12 months', 'Add family members any time'] },
];

DP.agents = [
  { code: 'AGT-RD07', name: 'Rahul Das', area: 'South Kolkata', phone: '98300 41127', joined: 'Mar 2026', sold: 142, rate: 15, paid: 17280, active: true },
  { code: 'AGT-PS14', name: 'Priya Sen', area: 'Salt Lake', phone: '90070 22815', joined: 'Apr 2026', sold: 167, rate: 15, paid: 21600, active: true },
  { code: 'AGT-AM03', name: 'Arif Mollah', area: 'Park Circus', phone: '87775 30196', joined: 'Jan 2026', sold: 121, rate: 15, paid: 15840, active: true },
  { code: 'AGT-SB12', name: 'Sourav Bose', area: 'Behala', phone: '96749 88230', joined: 'Jun 2026', sold: 94, rate: 12, paid: 8400, active: true, flag: '9 sign-ups from one device in 2 hours' },
  { code: 'AGT-NK21', name: 'Nandini Kar', area: 'Dum Dum', phone: '70440 18562', joined: 'Jul 2026', sold: 78, rate: 15, paid: 9180, active: true },
  { code: 'AGT-TG09', name: 'Tanmoy Ghosh', area: 'Howrah', phone: '83369 04471', joined: 'Feb 2026', sold: 59, rate: 12, paid: 6120, active: true },
  { code: 'AGT-MH18', name: 'Moumita Haldar', area: 'Garia', phone: '62897 55340', joined: 'Aug 2026', sold: 41, rate: 15, paid: 3600, active: true },
  { code: 'AGT-KD05', name: 'Kunal Dutta', area: 'Esplanade', phone: '98741 60023', joined: 'Jan 2026', sold: 12, rate: 12, paid: 1440, active: false },
];
/* revenue per agent assumes the mix below (avg ₹912 per membership) */
DP.avgTicket = 912;

DP.customerNames = ['Ananya Roy', 'Debjit Paul', 'Farhan Ali', 'Ishita Chatterjee', 'Rohan Mitra', 'Sneha Banerjee', 'Arjun Saha', 'Pooja Agarwal', 'Ritam Sarkar', 'Zoya Khan', 'Amit Dey', 'Kavya Iyer', 'Subhro Nandi', 'Meghna Pal', 'Nikhil Jain'];

/* Deterministic pseudo-random so the sample looks the same on every load */
DP.rand = (function () { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();

DP.redemptions = (function () {
  const out = [];
  const offers = DP.offers.filter((o) => o.active);
  const statuses = ['settled', 'settled', 'settled', 'settled', 'pending', 'settled', 'disputed', 'settled', 'refunded', 'settled'];
  for (let i = 0; i < 46; i++) {
    const o = offers[Math.floor(DP.rand() * offers.length)];
    const r = DP.restaurants.find((x) => x.id === o.restaurantId);
    const bill = Math.round((400 + DP.rand() * 1800) / 10) * 10;
    let disc = o.type === 'percent' ? Math.min(Math.round((bill * o.value) / 100), o.cap) : (bill >= o.minBill ? o.value : 0);
    if (o.type === 'bogo') disc = Math.min(o.cap, 140 + Math.round(DP.rand() * 40));
    const minsAgo = i * 37 + Math.floor(DP.rand() * 30);
    const d = new Date(Date.now() - minsAgo * 60000);
    const name = DP.customerNames[Math.floor(DP.rand() * DP.customerNames.length)];
    const phone = '9' + String(Math.floor(100000000 + DP.rand() * 899999999)).slice(0, 9);
    out.push({
      id: 'RD-' + (884210 - i),
      coupon: 'DP-' + DP.rand().toString(36).slice(2, 6).toUpperCase() + '-' + (10 + Math.floor(DP.rand() * 89)),
      restaurantId: r.id, restaurant: r.name, offer: o.title, customer: name,
      phone: phone.slice(0, 5) + ' ' + phone.slice(5),
      bill, discount: disc, paid: bill - disc, method: DP.rand() > 0.25 ? 'UPI' : 'Card',
      at: d, status: i < 3 ? 'pending' : statuses[i % statuses.length],
    });
  }
  return out;
})();

/* Daily memberships sold, last 30 days */
DP.daily = (function () {
  const out = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const weekend = d.getDay() === 0 || d.getDay() === 6;
    const base = 18 + (29 - i) * 0.55;
    const n = Math.round(base + (weekend ? 9 : 0) + DP.rand() * 8);
    out.push({ date: d, sold: n, revenue: n * DP.avgTicket });
  }
  return out;
})();

DP.disputes = [
  { id: 'DS-3104', type: 'Refund request', customer: 'Debjit Paul', phone: '98311 20457', ref: 'RD-884206', restaurant: 'Ilish Ghar', amount: 680, reason: 'Paid twice; second UPI debit not reversed', opened: '2h ago', status: 'open' },
  { id: 'DS-3103', type: 'Coupon not honoured', customer: 'Zoya Khan', phone: '90513 77028', ref: 'RD-884199', restaurant: 'The Biryani Room', amount: 200, reason: 'Staff said offer not valid on weekends', opened: '5h ago', status: 'open' },
  { id: 'DS-3101', type: 'Membership refund', customer: 'Nikhil Jain', phone: '87770 11946', ref: 'MB-55120', restaurant: '—', amount: 999, reason: 'Bought by mistake, no coupon used', opened: '1d ago', status: 'open' },
  { id: 'DS-3098', type: 'Wrong discount', customer: 'Meghna Pal', phone: '96350 82214', ref: 'RD-884171', restaurant: 'Saffron Courtyard', amount: 90, reason: 'Cap applied twice on split bill', opened: '2d ago', status: 'resolved' },
];

/* Formatting helpers */
DP.inr = (n, dec = 0) => '₹' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: dec, maximumFractionDigits: dec });
DP.compact = (n) => n >= 1e7 ? '₹' + (n / 1e7).toFixed(2) + ' Cr' : n >= 1e5 ? '₹' + (n / 1e5).toFixed(2) + ' L' : DP.inr(n);
DP.time = (d) => d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
DP.date = (d) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
DP.ago = (d) => {
  const m = Math.round((Date.now() - d.getTime()) / 60000);
  if (m < 1) return 'just now'; if (m < 60) return m + ' min ago';
  const h = Math.round(m / 60); if (h < 24) return h + 'h ago'; return Math.round(h / 24) + 'd ago';
};
DP.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
DP.code = () => { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 4; i++) s += a[Math.floor(Math.random() * a.length)]; return 'DP-' + s + '-' + (10 + Math.floor(Math.random() * 89)); };
DP.restaurant = (id) => DP.restaurants.find((r) => r.id === id);
DP.offer = (id) => DP.offers.find((o) => o.id === id);
DP.discountFor = (offer, bill) => {
  if (!offer || !bill) return 0;
  if (offer.type === 'percent') return Math.min(Math.round((bill * offer.value) / 100), offer.cap);
  if (offer.type === 'flat') return bill >= offer.minBill ? Math.min(offer.value, bill) : 0;
  if (offer.type === 'bogo') return Math.min(offer.cap, Math.round(bill / 2));
  return 0;
};

/* CSV export used by admin pages */
DP.csv = function (filename, rows) {
  if (!rows.length) return;
  const cols = Object.keys(rows[0]);
  const q = (v) => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const body = [cols.map(q).join(',')].concat(rows.map((r) => cols.map((c) => q(r[c])).join(','))).join('\n');
  const blob = new Blob(['﻿' + body], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = filename; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
};

/* Small shared toast */
DP.toast = function (msg, kind = 'ok') {
  let host = document.getElementById('toast-host');
  if (!host) {
    host = document.createElement('div'); host.id = 'toast-host';
    host.className = 'fixed z-[90] left-1/2 -translate-x-1/2 bottom-6 flex flex-col items-center gap-2 pointer-events-none w-[calc(100%-32px)] max-w-sm';
    host.setAttribute('role', 'status'); host.setAttribute('aria-live', 'polite');
    document.body.appendChild(host);
  }
  const t = document.createElement('div');
  const tone = kind === 'warn' ? 'text-amber-100' : kind === 'err' ? 'text-rose-100' : 'text-mint-100';
  const ic = kind === 'ok' ? 'check' : 'alert';
  t.className = 'toast pointer-events-auto flex items-center gap-2.5 bg-ink text-white text-sm font-medium px-4 py-3 rounded-2xl shadow-lift w-full';
  t.innerHTML = `<span class="${tone}">${icon(ic, 'w-4 h-4', 2.2)}</span><span>${DP.esc(msg)}</span>`;
  host.appendChild(t);
  setTimeout(() => { t.style.transition = 'opacity .3s, transform .3s'; t.style.opacity = '0'; t.style.transform = 'translateY(8px)'; }, 2600);
  setTimeout(() => t.remove(), 3000);
};

DP.copy = function (text, label = 'Copied') {
  const done = () => DP.toast(label);
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, () => DP.toast('Copy failed — select and copy manually', 'warn'));
  else DP.toast('Copy not available here', 'warn');
};

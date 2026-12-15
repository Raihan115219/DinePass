# DinePass

Clickable UI prototype for a dining-coupon membership platform. Field staff sell memberships, but every payment happens online, every coupon is tied to one restaurant's QR, and every sale is credited to the person who made it.

Built with HTML, Tailwind (play CDN) and plain JavaScript. There is no backend: data is sample data, and the customer's state is kept in the browser's localStorage.

## Run it

```bash
python -m http.server 5317
```

Then open:

- Customer website: http://localhost:5317/app/login.html (use "Open a demo account with history" for a member with past activity)
- Admin panel: http://localhost:5317/admin/login.html (prototype: any email and password)

## What's inside

```
index.html            entry page linking both sides
app/                  customer website
  login.html          sign in with mobile number + OTP, field-partner referral
  plans.html          choose and pay for a membership
  wallet.html         my coupons: membership card, savings, coupon tickets
  redeem.html         scan restaurant QR -> pick coupon + bill -> pay -> live code
  partners.html       partner restaurants and their offers
  history.html        payments and receipts
  profile.html        account, membership, number recovery
admin/                admin panel
  login.html          staff sign in
  index.html          overview: memberships, revenue, commissions, payouts
  sales.html          field partners, referral codes, commissions
  restaurants.html    onboarding (bank/KYC), counter QR codes
  coupons.html        offer rules and limits
  redemptions.html    redemption log and customers, search by mobile
  settlements.html    restaurant payouts, holds, refunds and disputes
assets/
  tw.js               Tailwind config (brand colors come from CSS variables)
  theme.js            theme presets: Cobalt, Emerald, Saffron, Graphite
  app.css             shared styles and motion
  data.js             sample data and helpers
  customer.js         customer UI kit, session, simulated checkout
  admin.js            admin shell, charts, CSV export, QR codes
  icons.js            inline SVG icons
```

## Simulated in this prototype

OTP, Razorpay checkout and the camera scan are not real. The scan screen lets you pick a restaurant to simulate a scan.

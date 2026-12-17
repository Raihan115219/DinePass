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

## Photo credits

Food and dining photos are loaded from [Pexels](https://www.pexels.com/license/) (free to use, no attribution required; credited here anyway). Each ID opens at `https://www.pexels.com/photo/<id>/`.

| Used for | Pexels photo ID |
| --- | --- |
| The Biryani Room, login plate | 9609868 |
| Saffron Courtyard | 29173114 |
| Ilish Ghar | 36885763 |
| Lane 7 Café | 18997241 |
| Momo Junction | 18803174 |
| Dosa Street | 28107046 |
| Tandoor Tales | 12312104 |
| Chimney & Co. | 28445830 |
| Cuisine circles | 4224314, 40986378, 17576001, 19787913, 30749027, 9738994, 35351659, 4921595 |
| Plans hero, home stats card | 8818660 |

Photos are hot-linked from the Pexels CDN, so the prototype needs internet to show them. If one fails to load, the card falls back to the restaurant colour and its dish emoji.

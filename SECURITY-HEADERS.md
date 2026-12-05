# Security headers, bot protection and DNS (Cloudflare)

GitHub Pages cannot send security headers. Cloudflare can add them, **but only for traffic it proxies**.
Since Dec 4, 2026 the four apex `A` records and the `www` CNAME are **Proxied** (orange cloud), SSL/TLS mode
**Full**. Sections 1 and 2 are live. Undo: set those five records back to DNS only.
This file is the record of what is set in the Cloudflare dashboard for **pan-american.org**.
Change Cloudflare first, then update this file in the same pull request.

## 1. Response headers (Rules → Transform Rules → Modify Response Header)

Rule name: **PAMA security headers** · When: *All incoming requests* · Action: **Set static**

| Header | Value |
|---|---|
| `Strict-Transport-Security` | `max-age=31536000` |
| `X-Content-Type-Options` | `nosniff` |
| `X-Frame-Options` | `SAMEORIGIN` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=(), payment=(), usb=()` |
| `Content-Security-Policy-Report-Only` | see below |

Content-Security-Policy (one line in Cloudflare). **Live since Dec 4 without `https://analytics.google.com` and
`https://www.google.com`**; Google Analytics 4 also sends to those two hosts, so add them before enforcing:

```
default-src 'self'; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://*.google-analytics.com https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https://script.google.com https://script.googleusercontent.com https://*.google-analytics.com https://analytics.google.com https://*.analytics.google.com https://www.google.com https://www.googletagmanager.com https://cloudflareinsights.com; frame-src 'none'; frame-ancestors 'self'; form-action 'self' https://www.paypal.com https://script.google.com; base-uri 'self'; object-src 'none'; upgrade-insecure-requests
```

**Why these sources:** Google Analytics (googletagmanager / google-analytics), Google Fonts, the Apps Script
backend for forms, the member portal and Ask PAMA (script.google.com, which answers from script.googleusercontent.com),
PayPal for donations, Cloudflare Web Analytics. Images may come from any https site (Guidestar seal, PayPal,
Drive). `'unsafe-inline'` is needed because pages use inline analytics setup, font-loading `onload` handlers
and the 404 redirect script.

**Rollout:** the policy starts as `Content-Security-Policy-Report-Only` (browsers only log violations).
After two weeks with no violations in the browser console on Home, Donate, Ask PAMA, Member portal, Contact
and a translated page, rename the header to `Content-Security-Policy` to enforce it.
**If you add a new outside service** (a video embed, a new donation tool, a chat widget), add its domain here first.

## 2. Bot protection

Security → Settings → Bot traffic → **Bot fight mode: On** (turned on Dec 4, 2026). After turning it on, test Donate, Contact form, Ask PAMA and the
member portal sign-in.

## 3. DNS records (DNS → Records) — status Dec 4, 2026

| Type | Name | Content | Status |
|---|---|---|---|
| CAA | `pan-american.org` | `0 issue "letsencrypt.org"` | **Set** (GitHub Pages certificates) |
| CAA | `pan-american.org` | `0 issue "pki.goog"` | **Set** (Google Trust Services: `chart.` subdomain on Google hosting, and Cloudflare) |
| CAA | `pan-american.org` | `0 iodef "mailto:admin@pan-american.org"` | Optional, not set: emails reports of refused certificate requests |
| TXT | `_dmarc` | `v=DMARC1; p=none; rua=mailto:admin@pan-american.org` | **Set** Dec 4. Move to `p=quarantine` after 2–3 weeks of clean reports. |

CAA limits which companies may issue HTTPS certificates for the domain. When Cloudflare proxies a host it
adds its own certificate authorities automatically, so no extra record is needed for that. Do not remove
`letsencrypt.org` while the site is on GitHub Pages, or certificate renewal fails.

Squarespace's `_domainconnect` CNAME (which let Squarespace offer automatic DNS changes) was deleted Dec 4, 2026.

## 4. Turning on the Cloudflare proxy (decision for the owner)

Needed for sections 1 and 2. Steps: SSL/TLS → Overview → **Full (strict)** first; then set the four apex
`A` records and `www` CNAME to **Proxied**; then check https://www.pan-american.org and http:// redirects.
Risk: GitHub Pages renews its own certificate through Let's Encrypt; while proxied, renewal can fail
silently. Full (strict) keeps working until that certificate expires (~90 days), so check
Settings → Pages in GitHub after 60 days, or switch to **Full** (not strict) to avoid the dependency.
To undo: set the records back to DNS only.

## 5. Third-party tracking injected by Cloudflare

Both of these run only on proxied traffic, so they switched back on when the records were proxied on Dec 4, 2026.

- **Zaraz** (Tag setup): TikTok, Google Ads, Pinterest and a second copy of GA4 `G-9LFSWGRWF2` (double
  counting). **Turned off Dec 4, 2026:** all four tools disabled and Settings → Auto-inject script off.
- **Google tag gateway** (Web tag management → Google Tag Gateway): serves Google Tag Manager container
  `GTM-NBMRSBCD` from `/metrics`. That container loads the TikTok pixel, Pinterest tag (2614104733124) and
  Google Ads (AW-11549804552). Status Dec 4: **still on**, waiting for the owner to switch off
  "Turn on Google tag gateway" and Save.

The ad pixels send visitor data to TikTok, Pinterest and Google Ads; the privacy policy does not mention
them and there is no consent banner. Re-add only deliberately (for example Google Ads conversion tracking for
Ad Grants), with a privacy-policy update. They are not in the CSP on purpose.

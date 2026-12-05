# Security headers, bot protection and DNS (Cloudflare)

GitHub Pages cannot send security headers, so Cloudflare adds them to every response.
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

Content-Security-Policy (one line in Cloudflare):

```
default-src 'self'; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://*.google-analytics.com https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https://script.google.com https://script.googleusercontent.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://cloudflareinsights.com; frame-src 'none'; frame-ancestors 'self'; form-action 'self' https://www.paypal.com https://script.google.com; base-uri 'self'; object-src 'none'; upgrade-insecure-requests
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

Security → Bots → **Bot Fight Mode: On**. After turning it on, test Donate, Contact form, Ask PAMA and the
member portal sign-in.

## 3. DNS records (DNS → Records)

| Type | Name | Content | Why |
|---|---|---|---|
| CAA | `pan-american.org` | `0 issue "letsencrypt.org"` | GitHub Pages certificates |
| CAA | `pan-american.org` | `0 issue "pki.goog"` | Cloudflare edge certificates (Google Trust Services) |
| CAA | `pan-american.org` | `0 issue "ssl.com"` | Cloudflare backup certificate authority |
| CAA | `pan-american.org` | `0 iodef "mailto:admin@pan-american.org"` | Report refused certificate requests |
| TXT | `_dmarc` | `v=DMARC1; p=none; rua=mailto:admin@pan-american.org` | Stop others sending mail as @pan-american.org. Move to `p=quarantine` after 2–3 clean weeks. |

CAA limits which companies may issue HTTPS certificates for the domain. Cloudflare's Universal SSL uses
Let's Encrypt, Google Trust Services and SSL.com, and GitHub Pages uses Let's Encrypt. Do not add a CAA
record that leaves one of these out, or certificate renewal fails.

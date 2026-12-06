# WebDoc: a free checkup for any website

**Live:** [iblox-webdoc.vercel.app](https://iblox-webdoc.vercel.app) · **Demo login:** `demo@webdoc.example` / `WebDocDemo2026` (or tap **Try demo** on the sign-in page)

Paste any website address and WebDoc examines up to 25 pages in about 30 seconds: speed, Google search basics, broken links, accessibility and best practices. Every problem comes with a **plain-English fix written by AI**. With a free account you can save reports, compare before and after, share a public link with a client, and **watch up to 3 sites 24/7** with email alerts when they go down.

![Landing page](docs/screenshots/landing.jpg)

## What it does

| | |
|---|---|
| **Checkup report** | Scores out of 100 for speed, SEO, accessibility, best practices and links. Issues are grouped across pages and sorted critical to minor. |
| **AI fixes** | One Gemini request per scan writes a short, specific fix for every issue type. |
| **Speed data** | Google PageSpeed Insights (Lighthouse) runs in parallel with WebDoc's own crawler. |
| **Accounts** | Google or email sign-in, saved history, score trends, before-and-after comparison, and revocable public share links with view counts. |
| **24/7 monitoring** | Checks every 30 minutes, confirms failures twice to avoid false alarms, opens and closes incidents, and emails the owner on down and recovery. |
| **Admin control room** | Users, checkups, monitor health, scheduler status, free-tier usage meters, privacy-friendly traffic stats, plus block, delete and stop controls. |

<p>
  <img src="docs/screenshots/report.jpg" width="66%" alt="Checkup report" />
  <img src="docs/screenshots/report-phone.jpg" width="30%" alt="Report on a phone" />
</p>

<p>
  <img src="docs/screenshots/dashboard.jpg" width="66%" alt="Dashboard" />
  <img src="docs/screenshots/dashboard-phone.jpg" width="30%" alt="Dashboard on a phone" />
</p>

![Monitor](docs/screenshots/monitor.jpg)
![Admin](docs/screenshots/admin.jpg)

## How it works

```mermaid
flowchart LR
  U[Visitor] -->|paste URL| N[Next.js on Vercel]
  N -->|create scan row| DB[(Supabase Postgres)]
  N -->|after response| S[Scanner]
  S -->|crawl up to 25 pages| W[Target website]
  S -->|parallel| PS[Google PageSpeed API]
  S -->|one prompt| G[Gemini]
  S -->|pages, issues, scores| DB
  U -->|polls every 2.5s| N
  C[Supabase pg_cron every 5 min] -->|pg_net POST + shared secret| M[/api/cron/monitor/]
  M -->|check due sites| W
  M -->|incidents| DB
  M -->|down / back up| B[Brevo email]
```

- **Scans run in the background** with Next.js `after()`, so the request returns instantly and the report page polls for progress.
- **Scheduling without paid servers:** Supabase `pg_cron` calls a Vercel route every 5 minutes through `pg_net`. The shared secret is kept in Supabase Vault and compared in constant time.
- **One SQL round-trip for the admin page:** `wd_admin_stats()` builds every metric as JSON inside Postgres.

## Tech stack

Next.js 15 (App Router, Server Components, TypeScript) · Tailwind CSS v4 · Supabase (Postgres, Auth, Row Level Security, pg_cron, pg_net, Vault) · Vercel · Google PageSpeed Insights API · Gemini API · Brevo · Cheerio · lucide-react

Everything runs on free tiers.

## Security

- **Row Level Security** on every table: users only read their own scans and monitors, and admins are checked with a `SECURITY DEFINER` helper. The secret key is server-only (`import "server-only"`).
- **SSRF protection:** every scanned or monitored URL is DNS-resolved and rejected if it points to a private, loopback or link-local address.
- **Rate limits:** 8 checkups an hour for guests (by a hashed IP, so raw IPs are never stored) and 20 for accounts. Monitors are capped at 3 by a database trigger.
- **Access rules:** guest reports are reachable only by unguessable ID. Account reports are visible only to their owner (or through a revocable share token). Guests can claim a report they ran within 24 hours.
- **Demo account** is protected by a database trigger: its password and email can't be changed, it can't be made an admin, and it can't delete data or receive alert emails.
- **Privacy-friendly analytics:** no cookies, and a daily-rotating visitor hash.

## Project structure

```
src/
  app/                 routes: landing, /new, /scan, /report/[id], /r/[token], /dashboard,
                       /monitors, /monitors/[id], /compare, /admin, /login, api/*
  components/          design system pieces (ScoreRing, ScanForm, TabBar, monitor/*, admin/*)
  lib/scanner/         crawler, on-page analysis, PageSpeed, Gemini fixes, SSRF guard
  lib/monitor/         uptime checks, incidents, stats
  lib/supabase/        browser, server, admin and offline mock clients
```

## Run it locally

```bash
npm install
cp .env.example .env.local   # Supabase URL + keys, PAGESPEED_API_KEY, GEMINI_API_KEY, BREVO_API_KEY, ALERT_FROM_EMAIL, CRON_SECRET
npm run dev
```

**Offline mode:** set `WEBDOC_MOCK_FILE=path/to/fixture.json` to run every page against in-memory fixture data, with no database needed. It's used for screenshots and UI work.

## Built by

Abiola Oluyole · IBlox. Designed and built as a portfolio product.

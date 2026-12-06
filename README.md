# WebDoc

A checkup for any website. Paste an address and get a scored health report: speed, Google search basics, broken links and accessibility, with plain-English fixes. Sign up to save reports, compare scans and monitor sites 24/7.

**Stack:** Next.js 15 (App Router, TypeScript, Tailwind CSS v4) · Supabase (Postgres, Auth, Row Level Security, Cron) · Vercel · Google PageSpeed Insights API · Gemini API · Brevo

## Status

- [x] Phase 1: Foundation (app shell, landing page, database schema with RLS, deploy)
- [x] Phase 2: Scanner and report page
- [x] Phase 3: AI fix explanations
- [x] Phase 4: Accounts, history, comparison, share links
- [x] Phase 5: Uptime monitoring and email alerts
- [x] Phase 6: Admin dashboard
- [ ] Phase 7: Launch polish and docs (redesign done)

## Local setup

```bash
npm install
cp .env.example .env.local   # fill in the values
npm run dev
```

# Texas Attorney Finder

A Next.js directory website for finding attorneys and law firms across Texas. Built with Next.js 14+ (App Router), TypeScript, Tailwind CSS, Supabase, and shadcn/ui.

**Live site:** [texasattorneyfinder.com](https://texasattorneyfinder.com)

---

## Quick Start

```bash
cd texas-attorney-finder
npm install
cp .env.local.example .env.local   # fill in Supabase keys
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the public site and [http://localhost:3000/admin/login](http://localhost:3000/admin/login) for the admin dashboard.

---

## 1. Supabase Setup

Supabase is your hosted PostgreSQL database and authentication provider.

### Create a project

1. Go to [supabase.com](https://supabase.com) and sign up (free tier works).
2. Click **New project**.
3. Name it `texas-attorney-finder`.
4. Choose a **Region** close to Texas (e.g. US East).
5. Set a strong **Database password** and save it somewhere safe.
6. Wait ~2 minutes for provisioning.

### Get API keys

1. Open **Project Settings → API**.
2. Copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role** key → `SUPABASE_SERVICE_ROLE_KEY` (never expose in browser)

### Run the database schema

1. Open **SQL Editor** in Supabase.
2. Paste the contents of `supabase/schema.sql`.
3. Click **Run**.

This creates `attorneys`, `cities`, `categories`, `site_settings`, and `admin_users` tables with Row Level Security.

### Create an admin user

1. Go to **Authentication → Users → Add user**.
2. Enter email + password.
3. Use these credentials at `/admin/login`.

---

## 2. Environment Variables

Create `.env.local` in the project root:

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Public anon key (safe for browser) |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Server-only key (admin import, bypasses RLS) |
| `NEXT_PUBLIC_SITE_URL` | Yes | Production URL, e.g. `https://texasattorneyfinder.com` |
| `NEXT_PUBLIC_GA_ID` | No | Google Analytics 4 ID (`G-XXXXXXXX`) |
| `NEXT_PUBLIC_ADSENSE_ID` | No | AdSense publisher ID (`ca-pub-XXXXXXXX`) |
| `NEXTAUTH_SECRET` | No | Random string: `openssl rand -base64 32` |

---

## 3. Import Your CSV

Your CSV must include these columns:

`place_id`, `name`, `description`, `link`, `reviews`, `rating`, `website`, `phone`, `featured_image`, `main_category`, `categories`, `workday_timing`, `closed_on`, `address`, `reviews_per_rating`, `reviews_link`, `coordinates`, `plus_code`, `detailed_address`, `cid`, `about`, `hours`, `most_popular_times`, `popular_times`, `image_count`, `images`, `featured_images`, `featured_reviews`, `query`, `detailed_reviews`

### Steps

1. Sign in at `/admin/login`.
2. Go to **Listings → Import CSV**.
3. Drag and drop your CSV file.
4. Preview the first 5 parsed rows.
5. Click **Import** — rows are saved as **draft**.
6. Go to **Listings → All Listings** and **Publish** rows you want live.

Re-importing the same CSV updates existing rows (matched by `place_id`).

---

## 4. Deploy to Vercel (Recommended)

Vercel is the easiest host for Next.js with SSR, API routes, and Supabase.

### Step-by-step

1. Push your code to GitHub.
2. Go to [vercel.com](https://vercel.com) and sign in with GitHub.
3. Click **Add New → Project** and import your repository.
4. Framework preset: **Next.js** (auto-detected).
5. Add **Environment Variables** (same as `.env.local` table above).
6. Click **Deploy**.
7. After deploy, set your custom domain:
   - **Project Settings → Domains** → add `texasattorneyfinder.com`.
   - Point DNS A/CNAME records as Vercel instructs.
8. Update `NEXT_PUBLIC_SITE_URL` to your production URL and redeploy.

`vercel.json` in this repo sets the region to **iad1** (US East) and redirects `www` → non-www.

---

## 5. Deploy to Netlify

1. Push code to GitHub.
2. Go to [netlify.com](https://netlify.com) → **Add new site → Import from Git**.
3. Build command: `npm run build`
4. The `@netlify/plugin-nextjs` plugin (in `netlify.toml`) handles Next.js SSR.
5. Add environment variables under **Site settings → Environment variables**.
6. Connect custom domain under **Domain management**.

---

## 6. Self-Host / Static ZIP Export

Static export has **important limitations**:

- No admin dashboard, CSV import, or API routes
- No server-side Supabase queries at request time
- Only suitable for fully pre-rendered snapshots

To attempt static export:

1. Uncomment `output: "export"` in `next.config.ts`.
2. Run `npm run export` (runs `next build`).
3. Run `npm run export:zip` to zip the `/out` folder.
4. Upload `/out` contents to any static host (S3, Nginx, Apache).

**Recommended:** use Vercel or Netlify instead for full functionality.

---

## 7. Admin Settings Guide

| Admin Page | What to configure |
|------------|-------------------|
| **SEO Settings** | Meta title/description templates, robots.txt, Search Console verification |
| **Analytics** | GA4 measurement ID, Bing/GSC verification tags |
| **Google AdSense** | Publisher ID + ad slot IDs (header, sidebar, infeed, footer) |
| **Sitemap** | Generate sitemap, ping Google/Bing, enable auto-generation |
| **IndexNow** | API key (auto-generate), submit URLs on publish |
| **Ads.txt** | AdSense ads.txt line for Google crawler |
| **Site Settings** | Site name, contact info, logo, custom scripts, social links |

All settings save to the `site_settings` table in Supabase.

---

## 8. SEO Infrastructure

| File | Purpose |
|------|---------|
| `src/lib/seo.ts` | `generateAttorneyMeta`, `generateCityMeta`, `generateCategoryMeta`, `generateHomeMeta` |
| `src/lib/schema.ts` | JSON-LD: `attorneySchema`, `citySchema`, `faqSchema`, etc. |
| `/sitemap.xml` | Dynamic sitemap with priority, changefreq, lastmod |
| `/robots.txt` | Blocks `/admin/`, points to sitemap |
| `/ads.txt` | AdSense authorization file |
| `next-sitemap.config.js` | Backup static sitemap generated on `postbuild` |

### IndexNow

1. Admin → **IndexNow** → generate a key and save.
2. Key verification file is served at `https://yoursite.com/{key}.txt` (via rewrite).
3. Submit URLs from admin or `POST /api/indexnow` with `{ "urls": [...] }`.

---

## 9. Project Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build (+ postbuild sitemap backup) |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run export` | Static export (requires `output: "export"`) |
| `npm run export:zip` | Zip `/out` folder after static export |

---

## 10. Pre-Launch Checklist

- [ ] Supabase schema applied
- [ ] Admin user created in Supabase Auth
- [ ] `.env.local` / Vercel env vars configured
- [ ] CSV imported and listings published
- [ ] `/sitemap.xml` loads with all published URLs
- [ ] `/robots.txt` blocks `/admin/`
- [ ] Google Search Console property verified
- [ ] GA4 tracking ID added in admin
- [ ] Custom domain connected with HTTPS
- [ ] `NEXT_PUBLIC_SITE_URL` matches production domain

---

## Tech Stack

- **Next.js 16** (App Router)
- **TypeScript**
- **Tailwind CSS v4**
- **Supabase** (PostgreSQL + Auth)
- **shadcn/ui**
- **papaparse** (CSV import)
- **next-sitemap** (backup sitemap)

---

## License

Private project — all rights reserved.

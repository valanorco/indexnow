# IndexNow Submitter

A Next.js app to fetch sitemaps and submit URLs to search engines via the [IndexNow](https://www.indexnow.org) protocol.

## Stack

- Next.js 16 (App Router)
- shadcn/ui components (manual setup, Tailwind v4 compatible)
- TypeScript

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Usage

1. **Domain** — enter the domain you're submitting URLs for (e.g. `valanor.co`)
  - You can enter either a hostname (`valanor.co`) or full URL (`https://valanor.co/...`); the app normalizes to host automatically before submit.
2. **API Key** — generate a random key or paste an existing one
3. **Key file** — deploy `{key}.txt` to the root of your domain containing only the key string
4. **Sitemap** — paste your sitemap URL and click Fetch; sitemap index files are handled automatically
5. **URLs** — review or manually edit the URL list
6. **Engine** — choose IndexNow (distributes to all engines) or a specific one
7. **Submit** — batches up to 10,000 URLs per request per the IndexNow spec
  - Failed batches now display engine response details (when available) to help diagnose issues like key verification errors.

## Notes on 403 errors

For IndexNow, `403 Forbidden` usually means ownership verification failed.

- Ensure the key file is reachable at `https://<host>/<key>.txt`.
- Ensure the file content is exactly the key (UTF-8 plain text, no extra characters).
- Ensure URLs in the batch belong to the submitted host.
- If using a non-root key location, ensure `keyLocation` scope matches the submitted URLs.

The app now normalizes `host` server-side and client-side before submission and includes upstream response details in batch results to make troubleshooting easier.

## API routes

| Route | Method | Description |
|---|---|---|
| `/api/sitemap?url=...` | GET | Server-side sitemap proxy (avoids CORS) |
| `/api/submit` | POST | Forwards submission to IndexNow engine and returns status + optional upstream details |

## Project structure

```
src/
  app/
    api/
      sitemap/route.ts   # Sitemap proxy
      submit/route.ts    # IndexNow POST relay
    page.tsx
    layout.tsx
    globals.css          # shadcn CSS variables + Tailwind v4
  components/
    indexnow-form.tsx    # Main form (client component)
    ui/                  # shadcn components
      button.tsx
      input.tsx
      label.tsx
      textarea.tsx
      select.tsx
      badge.tsx
      separator.tsx
  lib/
    utils.ts             # cn() helper
    indexnow.ts          # Key gen, URL parsing, sitemap helpers
```

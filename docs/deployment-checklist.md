# Vercel deployment checklist

Nothing here has been run. Deploying, changing DNS and submitting to Search Console each need Rohit's explicit go-ahead.

> **Current state (checked 2026-12-14):** the GitHub repository is already connected to a Vercel project, and **every push to `main` redeploys `https://www.rohitpokhariya.in`**. That deployment has no `SITE_ENV=production`, so it is `noindex` with an empty sitemap. Vercel makes `www` primary (the apex 308s to `www`), and Cloudflare sits in front of `www` serving its own managed robots.txt. To stop pushes from deploying before launch, set an Ignored Build Step in Vercel (Project → Settings → Git) or pause the Git integration.

## 1. Project setup

- [ ] Import `rohitpokhariya10/rohitpokhariya.in` into Vercel with the Next.js preset, production branch `main`.
- [ ] Node.js version 20.x or newer. The build command is `npm run build`; leave the output directory at its default.
- [ ] Add no `vercel.json` unless a real redirect is needed (see section 5).

## 2. Environment variables, scoped by environment

| Variable | Production | Preview | Development |
| --- | --- | --- | --- |
| `SITE_ENV` | `production` | **unset** | **unset** |
| `GITHUB_TOKEN` | read-only token (no scopes) | optional | optional |
| `MAIL_PROVIDER` / `MAIL_FROM` / `RESEND_API_KEY` | `resend`, verified sender on rohitpokhariya.in, key | unset (mailto fallback) or a test key | unset |
| `CONTACT_RATE_LIMIT` | `3` (default) | default | default |
| `NEXT_PUBLIC_RESUME_PDF` | unset until the PDF is approved | unset | unset |

- [ ] Mark `GITHUB_TOKEN` and `RESEND_API_KEY` as **Sensitive**. Never give them a `NEXT_PUBLIC_` prefix.
- [ ] Verify the sending domain in Resend (SPF and DKIM records) before setting `MAIL_PROVIDER=resend`.

## 3. Preview deployment checks

On the preview URL:

- [ ] Every page has `<meta name="robots" content="noindex, nofollow">` (preview leaves `SITE_ENV` unset).
- [ ] `/robots.txt` allows crawling and lists **no** sitemap.
- [ ] The contact form shows "Open email app" when mail is unset. With a test key, send exactly one test message to Rohit's own inbox.
- [ ] `/does-not-exist` returns HTTP 404.

## 4. Production verification (right after promoting)

- [ ] `curl -sI https://rohitpokhariya.in/` returns 200 over HTTPS. The `www` host and `http://` both 308 to `https://rohitpokhariya.in/`.
- [ ] The home page has **no** robots `noindex`. `<link rel="canonical" href="https://rohitpokhariya.in">` is present.
- [ ] `/robots.txt` lists `Sitemap: https://rohitpokhariya.in/sitemap.xml`. Every sitemap URL returns 200 and is canonical.
- [ ] `/opengraph-image` and `/twitter-image` return 1200×630 PNGs at absolute URLs (check with a social card validator).
- [ ] JSON-LD on `/` and `/projects/bidarena` passes the Schema.org validator and Google's Rich Results Test.
- [ ] The GitHub heatmap shows real data, or the linked fallback if the token is missing.
- [ ] Run Lighthouse mobile on `/`, `/projects` and `/contact` and compare with `docs/seo-audit.md`.

## 5. DNS and the existing site

- [ ] Before switching, list the current rohitpokhariya.in public paths, sitemap, canonical host and any verification files (for example `google*.html`, and DNS TXT records). Keep the verification files: copy them into `public/` or keep the TXT records.
- [ ] Add redirects only for old URLs that have a real equivalent here (for example an old `/projects/<slug>`). Never redirect everything to the home page.
- [ ] Review the DNS records Vercel asks for (apex `A`, `www` `CNAME`). Lower the TTL a day before the switch. Leave MX and TXT records untouched so email keeps working.
- [ ] Choose `rohitpokhariya.in` (apex) as the primary domain and redirect `www` to it.
- [ ] Cloudflare: decide whether to keep its managed robots.txt (it blocks AI training crawlers and replaces this app's robots.txt). If it stays, confirm the served file still lists `Sitemap: https://rohitpokhariya.in/sitemap.xml`.

## 6. After launch (manual, needs permission)

- [ ] Google Search Console: verify the domain property (DNS TXT), submit `https://rohitpokhariya.in/sitemap.xml`, and use URL Inspection on `/` and the two project pages.
- [ ] Optional: Bing Webmaster Tools, which can import from Search Console.
- [ ] Indexing and rankings are not guaranteed. Recheck coverage after about two weeks.

## 7. Rollback

- [ ] If something breaks, open Vercel → Deployments → the previous production deployment → **Instant Rollback**. Nothing needs rebuilding.
- [ ] If DNS was changed, restore the previous records, which were noted in step 5 before the switch.
- [ ] Fix the problem on a branch, check it on a preview deployment, then promote again.

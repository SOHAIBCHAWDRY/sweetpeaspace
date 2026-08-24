# Sweetpea Space — SEO-Optimised Static Website

This build keeps the Sweetpea Space visual design while replacing the old hash-only primary routes with crawlable static URLs for search engines.

## Main URLs

- `/` — homepage
- `/about/` — about page
- `/services/` — services hub
- `/services/*/` — 8 service-specific Leeds landing pages
- `/faq/` — FAQs
- `/contact/` — quote/contact page
- `/sitemap.xml` — XML sitemap
- `/robots.txt` — crawler rules

## Deployment

Upload the contents of this folder to the web root for `https://www.sweetpeaspace.uk/`. Directory URLs rely on each folder's `index.html`, which is supported by GitHub Pages and most static hosts.

After deployment, submit `https://www.sweetpeaspace.uk/sitemap.xml` in Google Search Console and inspect the priority pages for indexing.

See `SEO_REPORT.md` for the implementation summary and ongoing local/off-page SEO work.

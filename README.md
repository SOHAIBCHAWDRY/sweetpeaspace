# Sweetpea Space — GitHub-ready split build

This folder was generated from `index_n8n_retell_reviews_webhook_v5.html`.

## Structure

- `index.html` — page markup only
- `css/styles.css` — all original inline CSS, in the same order
- `js/` — original inline JavaScript split into logical files
- `assets/images/` — embedded/base64 images extracted to normal image files
- `assets/icons/` — embedded SVG assets extracted to normal SVG files
- `assets/videos/hero-video.mp4` — embedded hero video extracted from the HTML
- `assets/remote-media.txt` / `.json` — images that were already remote URLs (Pexels/Unsplash/Google)
- `tools/localize_remote_media.py` — optional helper to download remote images on a machine with internet access and rewrite `index.html`

## What changed

Only asset organization changed. The page content, forms, n8n review webhook, navigation, review form behavior, and Retell setup were preserved.

The original file was about 9.43 MB because images/video were embedded directly inside the HTML. The new `index.html` is much smaller and is suitable for normal GitHub/VS Code editing.

## GitHub Pages

Upload the *contents* of this folder to the repository root. Keep `index.html`, `css`, `js`, and `assets` together.

## Remote images

The Pexels/Unsplash images in the original HTML were already separate internet-hosted files, so they are left as URLs to avoid changing the visual output. If you want every one of those copied into the repo too, run:

```bash
pip install beautifulsoup4
python tools/localize_remote_media.py
```

on your own computer while connected to the internet, then commit the newly downloaded files.

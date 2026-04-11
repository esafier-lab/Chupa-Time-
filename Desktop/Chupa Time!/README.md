# Chuppah Time! Website

This is a static website with:
- 7 pages (`index`, `about`, `schedule`, `vendors`, `gallery`, `faq`, `contact`)
- Left sidebar navigation on every page
- Logo support (`logo.svg`)
- Home button on every page
- English/Hebrew toggle
- Installable app support (PWA via `manifest.json` + `sw.js`)

## Edit your content

Open each page file and replace the placeholder text:
- `index.html`
- `about.html`
- `schedule.html`
- `vendors.html`
- `gallery.html`
- `faq.html`
- `contact.html`

Each page has:
- `.lang-en` content block (English)
- `.lang-he` content block (Hebrew)

## Free deployment option (GitHub Pages)

1. Create a new GitHub repository.
2. Upload all files from this folder.
3. In GitHub, go to **Settings -> Pages**.
4. Under **Build and deployment**, set:
   - Source: `Deploy from a branch`
   - Branch: `main` (root)
5. Save, then wait 1-2 minutes.
6. Your free public URL will look like:
   - `https://YOUR-USERNAME.github.io/YOUR-REPO/`

This can be visited by 100+ people (and much more).

## Optional custom `www` domain

A custom domain is usually **not free** (you buy a domain, then connect it).

If you buy a domain:
1. In **GitHub Pages settings**, set your custom domain, e.g. `www.chupatime.com`.
2. Add DNS records at your domain provider as GitHub requests.
3. Turn on HTTPS in Pages settings.

## Google indexing

1. Replace `YOUR-DOMAIN` inside:
   - `robots.txt`
   - `sitemap.xml`
2. Go to [Google Search Console](https://search.google.com/search-console/about).
3. Add your site property.
4. Submit `https://YOUR-DOMAIN/sitemap.xml`.

## Make it feel like an app (free)

Already included:
- `manifest.json`
- `sw.js`

Users can install it from browser:
- Mobile Chrome: "Add to Home Screen"
- Desktop Chrome/Edge: install icon in address bar

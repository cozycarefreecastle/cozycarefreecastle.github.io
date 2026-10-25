# Cozy Carefree Castle

Static site for [cozycarefreecastle.com](https://cozycarefreecastle.com), built with Astro and published to GitHub Pages.

## Pages

- `/` — introduction
- `/house` — rooms, yards, and amenities
- `/area` — nearby places by drive time
- `/seasons` — seasonal stays
- `/stay` — how a term works, and the Zillow application link
- `/faq` — public questions

Every control labeled Book opens the same Zillow property page. That listing is the application page when the house is offered again. The site does not claim a current vacancy.

Old Drupal addresses are HTML redirect stubs (a meta refresh and `location.replace`), not HTTP 301 responses. GitHub Pages serves those files as 200. Paths the crawl missed fall through to `404.html`, which sends known prefixes to the new page. `/user/login` is not redirected.

`src/content/NOTES.md` records public sentences that disagreed on parking counts.

## Local

Requires Node.js 22.23.4 or newer.

```bash
npm install
npm run dev
npm run check
npm run build
npm run check:routes
```

`npm run build` writes `dist/` and then the redirect stubs.

## GitHub Pages

This repository does not enable Pages or change DNS on its own.

1. Create a GitHub repository and push this project.
2. Under Settings → Pages, set the source to GitHub Actions.
3. Set the custom domain to `cozycarefreecastle.com`. `public/CNAME` already contains that name.
4. Point the apex at GitHub Pages (A records `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`, and the matching AAAA records if you use IPv6) and point `www` at `<owner>.github.io`.
5. After the new site is serving the domain, retire the Drupal host.

DNS and the Drupal host were not changed by the build.

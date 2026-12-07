# Cozy Carefree Castle

Static site for [cozycarefreecastle.com](https://cozycarefreecastle.com), built with Astro and published to GitHub Pages.

## Pages

- `/` — introduction
- `/interior` — rooms and amenities
- `/exterior` — yards, balcony, and parking
- `/nearby` — nearby places by drive time
- `/faq` — public questions
- `/privacy` — what the site collects and which outside services it uses

Every control labeled Book opens the same Zillow property page. That listing is the application page when the house is offered again. The site does not claim a current vacancy.

Old Drupal addresses are HTML redirect stubs (a meta refresh and `location.replace`), not HTTP 301 responses. GitHub Pages serves those files as 200. Paths the crawl missed fall through to `404.html`, which sends known prefixes to the new page. `/user/login` is not redirected.

`src/content/NOTES.md` records public sentences that disagreed on parking counts.

## Run it locally

You need Node.js 22.23.4 or newer and npm. Check with `node -v`. With [nvm](https://github.com/nvm-sh/nvm):

```bash
nvm install 22.23.4
nvm use 22.23.4
```

Then, from the project root:

```bash
npm ci          # install the locked dependencies
npm run dev     # start the dev server
```

Open <http://localhost:4321/>. Pages reload as you edit. Stop the server with Ctrl+C. If port 4321 is busy, Astro prints the address it used instead.

The dev server does not serve the old-URL redirect stubs, because they are written after the build. To see the site as it will be deployed:

```bash
npm run build
npm run preview
```

## Check before pushing

```bash
npm run check          # type and content checks
npm run build          # writes dist/, then the redirect stubs
npm run check:routes   # checks the built output
```

`npm run check:routes` fails on a missing page or redirect, a Book link that does not point to Zillow, a dollar amount, tenant-only wording such as a password, a door code, or a trash pickup day, a broken local link or image, a canonical or sitemap address off the domain, or a changed `CNAME`.

The sitemap is `dist/sitemap-index.xml`, served at `https://cozycarefreecastle.com/sitemap-index.xml`. It lists the pages above, not the redirect stubs.

## Analytics

The pages load Google Analytics 4 with the measurement id `GA_MEASUREMENT_ID` in `src/lib/site.ts`. Only the production build includes it, so `npm run dev` sends nothing. The 404 page and the redirect pages do not load it. After a deploy, visit the live site and check that the visit appears under Reports → Realtime in Google Analytics.

## Editing content

| What | Where |
|------|-------|
| Interior and exterior sections | `src/content/house/` (`side` picks the page, `weight` the order) |
| Nearby places | `src/content/places/` |
| FAQ | `src/content/faq/` |
| Home text | `src/pages/index.astro` |
| Booking link and nav | `src/lib/site.ts` (the link is also in `public/404.html` and `scripts/check-public-routes.mjs`) |
| Booking summary at the top of the side column; the season it names comes from `src/lib/season.ts` (spring Mar–May, summer Jun–Aug, fall Sep–Nov, winter Dec–Feb, by the date in Colorado) | `src/components/BookBlock.astro` |
| LittleTown.Pro ad below the Book block | `src/components/LittleTownAd.astro` |
| Booking banner on narrow screens | `src/components/BookBanner.astro` |
| Home side column (About Pagosa Springs) | `src/components/AboutPagosa.astro` |
| Colors and fonts | `src/styles/global.css` and the font link in `src/layouts/Base.astro` (`public/404.html` repeats them) |
| Logo and icons | `src/assets/brand/logo.png`, `public/favicon.png`, `public/apple-touch-icon.png` |
| Old-URL redirects | `src/content/redirects.json` |

## Deploy to GitHub Pages

The site is deployed to GitHub Pages by `.github/workflows/deploy.yml`. On every push to `main` or `dev` and on every pull request it runs `npm ci`, `npm run check`, `npm run build` and `npm run check:routes`. Only a push to `main` goes on to publish `dist/`; it can also be run by hand from the Actions tab.

Besides the page and redirect checks, `npm run check:routes` verifies the Pages output: every local link and image in `dist/` resolves to a file, the canonical and sitemap addresses are on `https://cozycarefreecastle.com`, `dist/CNAME` is `cozycarefreecastle.com`, `dist/.nojekyll` exists, and `robots.txt` names the sitemap.

First-time setup, in this order:

1. Create a GitHub repository, add it as `origin`, and push `main` and `dev`. Pages on a private repository needs a paid GitHub plan.
2. Verify `cozycarefreecastle.com` in your GitHub account's Pages settings before pointing DNS at GitHub, so nobody else can claim the domain.
3. Under the repository's Settings → Pages, set the source to GitHub Actions and the custom domain to `cozycarefreecastle.com`. `public/CNAME` contains the same name.
4. Lower the DNS TTL a day ahead. Then point the apex at GitHub Pages (A records `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`, and, if you use IPv6, AAAA records `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`) and point `www` at `<owner>.github.io`. Leave any MX and TXT records as they are, so mail keeps working.
5. Once the certificate is issued, turn on Enforce HTTPS.
6. After the new site is serving the domain, retire the Drupal host.

The site is built for the custom domain. At `<owner>.github.io/<repo>/`, without the domain, its links and assets will not resolve.

Building the project does not enable Pages. DNS and the Drupal host have not been changed.

# Changelog

## [Unreleased]

### Added

- A Privacy page at `/privacy` covering Google Analytics, Google Fonts, the newsletter and outside links, with a Privacy link in every page footer; `npm run check:routes` requires the footer link and the page contents.
- Google Analytics 4 on the Interior, Exterior, Nearby, FAQ and home pages, in production builds only, with a one-line notice in the footer; `npm run check:routes` requires one script with a real measurement id on each page and none on the redirect pages.
- The deploy workflow runs the type check, build and route checks on pushes to `main` and `dev` and on pull requests, and publishes only from `main`; `robots.txt` names the sitemap; `npm run check:routes` also verifies internal links and assets, the canonical and sitemap host, `CNAME` and `.nojekyll`.
- A LittleTown.Pro ad below the Book block in the side column.
- A Book summary at the top of the side column, and on narrow screens a sticky "Book Cozy Carefree Castle today!" banner in place of the header's Book button.
- Look matched to the previous site: gray header with the round logo, spaced uppercase headings, Roboto Condensed and Open Sans, a side column for the newsletter sign-up (plus About Pagosa Springs on the home page), a dark footer, and a favicon.
- Static Astro site for cozycarefreecastle.com with Interior, Exterior, Nearby, and FAQ pages.
- Nearby places with drive times and photos; room photos and furnishings.
- Outbound Pagosa Springs links on the home page.
- Book links open the Zillow property page.
- `npm run check:routes` rejects tenant-only wording, dollar amounts, and Book links that do not go to Zillow.
- HTML redirects from the old public Drupal paths, plus a 404 prefix fallback.
- GitHub Actions workflow that builds `dist/` and deploys to GitHub Pages.

### Changed

- The Area page is now Nearby, at `/nearby`. The old `/area` address redirects to it.
- The FAQ says the minimum stay is 30 days with no maximum, replacing the one-season limit.
- The Book block now states the 30-day minimum and, using the date in Colorado, suggests a stay for the current season. It no longer mentions a maximum stay.

### Removed

- The Stay page. The Book block in the side column says how to apply, and old Stay, Book, season and activity addresses now go to the home page.

### Fixed

- Updated Astro to 7.4.14 to clear a moderate security advisory.
- Removed links that did not resolve or returned 404; the names and photos stay.
- Pointed the Chimney Rock link at the Colorado monument's interpretive association instead of a North Carolina park.
- Corrected the altitude in meters and restored the Wikipedia credit on the Wolf Creek snowfall quotation.

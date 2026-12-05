# Cozy Carefree Castle is a static site

The public site is now an Astro project built for GitHub Pages. Guests get a short set of pages: the house interior, the exterior, the surrounding area, seasons and activities, how a stay works, and the FAQ.

Booking opens the same Zillow property page the old site used. That page is where an application goes when the house is listed again.

Older Drupal addresses send people to the new page with an HTML redirect. GitHub Pages does not emit an HTTP 301 for those files.

DNS and the previous Drupal host are unchanged until the domain is pointed at Pages.

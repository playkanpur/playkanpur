# PlayKanpur

A Kanpur-first sports venue discovery and booking website concept. Cricket-inspired design in forest green, cream and lime.

## Run locally

No dependencies or build step are required.

```sh
python3 -m http.server 5173
```

Then open http://localhost:5173 in your browser.

## Features

- Responsive cricket-inspired homepage with an original illustrated hero.
- Sport and neighbourhood filters for Kanpur.
- Six clearly labelled sample venues, price sorting and saved favourites.
- Date selection and one-hour demo slots in IST.
- Booking review, browser-local persistence and cancellation.
- Squad cost splitting with exact allocation for uneven totals.
- Sample community game joining and leaving.
- Venue-owner enquiry form stored in the browser.
- Keyboard-accessible dialogs, form validation and reduced-motion support.

## Important: prototype scope

All venue names, prices, availability and community games are sample content. No venue partnership or live availability is represented. Bookings, favourites, squads and enquiries are saved only in localStorage on the visitor's browser. No payment, message, reservation or enquiry is transmitted.

Before a real launch, add verified venue inventory, authentication, shared server-side booking storage with atomic reservations, an operator dashboard, payment integration and notifications.

## Project files

```text
index.html              Homepage structure
styles.css              Responsive styles
app.js                  Filters and demo interactions
assets/                 Website imagery
brand/                  Horizontal logo, round DP logo and generation prompts
```

## Branding

Working brand name: **PlayKanpur**.

- [Horizontal logo](brand/playkanpur-logo.png)
- [Round profile-picture logo](brand/playkanpur-round-dp.png)

The current website header uses its original lightweight CSS wordmark. The newly created image logos are included in `brand/` for use across the website and social profiles.

## Static hosting

This folder is the publish directory. It can be hosted directly on a static host; no build command is required. To use GitHub Pages, select this repository's main branch and `/ (root)` in the repository's Pages settings. Pages publishing is a separate step from uploading the source repository.

## Validation

Checked on desktop and mobile: neighbourhood search, slot booking, exact squad splits, persistence after reload, cancellation, favourites, empty results, squad joining and leaving, venue-owner form and image loading. JavaScript syntax was checked with Node. Browser checks found no console errors or horizontal overflow at 390px and 1440px.

## Design and image credits

Independent concept inspired by [TurfBuddie](https://www.turfbuddie.com/) and the supplied cricket design reference.

Hero illustration and logo assets were created with the built-in image generator. Logo prompts are saved in `brand/`.

Hero prompt: Original adult Indian cricketer in cream shirt and trousers, confident relaxed three-quarter pose, cropped mid-thigh, wooden cricket bat down at his side. Fine sports manga ink contours, warm brown skin, charcoal hair, ivory fabric and beige highlights with deep green shadows. Transparent cutout; no text, logos, scenery or watermark.

Illustrative stock photography from Unsplash; these are not photographs of the sample Kanpur venues:

- [Turf](https://images.unsplash.com/photo-1459865264687-595d652de67e)
- [Football](https://images.unsplash.com/photo-1574629810360-7efbbe195018)
- [Cricket](https://images.unsplash.com/photo-1540747913346-19e32dc3e97e)
- [Badminton](https://images.unsplash.com/photo-1626224583764-f87db24ac4ea)

Typography: Barlow Condensed and DM Sans served through Google Fonts, with system fallbacks.

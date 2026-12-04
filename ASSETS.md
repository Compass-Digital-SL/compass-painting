# Asset checklist

All images are WebP except `assets/og.jpg` and `assets/favicon.svg`. Sources and licences: see [CREDITS.md](CREDITS.md).

## Paintings: `assets/art/`

Each work has `<id>-1800.webp` (long edge 1800 px, used in the close-up view) and `<id>-900.webp` (gallery walls, cards, cart). The aspect ratio of every file matches the painting's stated size.

| No. | id | Title | Size (cm) | Style |
|---|---|---|---|---|
| 01 | tidewater-hymn | Tidewater Hymn | 150 × 100 | Contemporary landscape |
| 02 | blue-hour-turning | Blue Hour, Turning | 60 × 90 | Atmospheric portrait |
| 03 | red-weather-rising | Red Weather Rising | 120 × 100 | Abstract expressionist |
| 04 | the-reader-at-noon | The Reader at Noon | 80 × 100 | Figurative |
| 05 | the-long-afternoon | The Long Afternoon | 200 × 100 | Statement canvas |
| 06 | night-garden-peonies | Night Garden, Peonies | 90 × 110 | Botanical |
| 07 | quiet-field-no-4 | Quiet Field No. 4 | 90 × 120 | Minimalist |
| 08 | carnival-of-small-hours | Carnival of Small Hours | 100 × 100 | Colourful modern |
| 09 | strata-salt-and-iron | Strata, Salt & Iron | 120 × 90 | Textured mixed media |
| 10 | understory-after-rain | Understory, After Rain | 80 × 100 | Nature-inspired |
| 11 | measure-for-rooms | Measure for Rooms | 90 × 90 | Geometric abstract |
| 12 | lemon-grove-pattern | Lemon Grove Pattern | 75 × 100 | Contemporary decorative |

To regenerate: `cd tools/painting-generator && python3 works.py 1800` (numpy and Pillow), then `python3 compose.py <repo path>`. `compose.py` expects the Unsplash originals listed in CREDITS.md in `../photos/big/`.

## Site imagery: `assets/img/`

| Files | Section | Notes |
|---|---|---|
| artist-hand-1600/900, studio-corner-1600/900 | Meet the artist | Unsplash; no face shown, so no real person stands in for the fictional artist |
| macro-*.webp (640²) | Behind the canvas | 1:1 crops from the original paintings |
| limewash.webp (2048 × 1536, tileable) | Gallery walls (desktop corridor and mobile walk) | Original limewash plaster texture, generated with `tools/painting-generator/limewash.py` (`python3 limewash.py 1.0 out.webp`) |
| process-brush / process-brushes / process-palette-2 (1600/900) | Behind the canvas | Unsplash; no third-party artworks shown |
| space-living / bedroom / office / gallery (1600/900) | Art for your space | Unsplash rooms with an original painting placed digitally, labelled on the page as a visualisation |

## Gallery environment

The walk-through corridor (walls, floor, ceiling lights, spotlights, reflections) is built in CSS 3D, with no image assets.

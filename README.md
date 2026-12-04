# Salle Varenne: immersive painting gallery (Compass Digital concept)

A walk-through digital exhibition and order-request store for a fictional painter, Ilse Varenne. It is an illustrative Compass Digital portfolio concept, not a real art store.

- **Walk the room** (desktop and tablet): a CSS 3D gallery corridor driven by GSAP ScrollTrigger. Scrolling moves the visitor forward; the camera eases to a stop in front of each painting and turns toward its wall. You can also navigate with the Prev/Next buttons, the arrow keys or "All works".
- **Mobile / reduced motion**: a swipeable full-width wall of paintings with Prev/Next controls and natural vertical scrolling.
- **Close-up view**: selecting a painting flies it forward into an editorial detail view with medium, size, year, price, stock, a quantity selector (capped at stock), Add to Cart and Buy Now.
- **Cart**: saved in localStorage; change quantities, remove items, see the subtotal.
- **Checkout**: an honest order request. It validates the visitor's details, builds an editable message and hands it off to WhatsApp, with an email fallback. No payment is taken and nothing is shown as confirmed.

## Configure before launch

Edit `CONFIG` at the top of `script.js`:

- `whatsappNumber`: international digits only. When empty, WhatsApp asks the visitor to choose a chat (demo).
- `email`: currently a placeholder (`emailIsPlaceholder: true`).
- `currency` / `locale`.
- `checkoutEndpoint`: optional. Point it at a server route (for example one that creates a Stripe Checkout Session) that accepts the JSON from `buildOrder()`. The site reports success only after a 2xx response.

The collection lives in `ARTWORKS` in `script.js`.

## Stack

`index.html`, `style.css` and `script.js` (vanilla), with GSAP and ScrollTrigger from jsDelivr. There is no build step. The artwork generator is in `tools/painting-generator/` (Python with numpy and Pillow). It is not needed at runtime.

How the gallery works:

- Tablet and desktop (768px and up, motion allowed): a CSS 3D corridor driven by a pinned ScrollTrigger. The visitor walks one straight path with both walls in view and glances slightly toward the painting ahead. Every painting on either wall is a button that opens the product view.
  - Rendering: wall strips, paintings, glows and reflections are drawn at reduced size and scaled up. Strips behind the camera are hidden with `visibility`, not `display`, so they never force a layout. This keeps Chrome within its GPU tile budget. If you add large 3D layers, test mid-scroll in a real browser, not only at rest.
  - Scroll response: there is no snap, and the scrub is short (0.35s). The camera follows the visitor's own scroll; Prev / Next glide between works. All drawing happens in one `gsap.ticker` callback that runs only while something changes.
- Phones (under 768px, motion allowed): a vertical scroll story. The visitor walks into a small 3D room, then each painting gets its own sticky scene, alternating left and right walls. In each scene the wall swings in, the light comes up, the painting comes closer, then its label, price and actions appear. The timelines are scrubbed 1:1 with native scrolling (no smoothing, pinning or scroll locking), and artwork is decoded ahead of time so a fast flick never waits on images.
- Smooth anchor scrolling is done in JS, not CSS. CSS `scroll-behavior: smooth` turns ScrollTrigger's programmatic scrolling into competing native animations.
- With `prefers-reduced-motion`, both layouts fall back to the same scenes shown as a static, fully visible sequence.

## Deploy

Static site. The Vercel project is `compass-painting` (team `nuvira2`), deployed with `vercel deploy --prod`.

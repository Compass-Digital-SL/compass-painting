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

- Tablet and desktop (768px and up, motion allowed): a CSS 3D corridor driven by a pinned ScrollTrigger. Wall strips, paintings, glows and reflections are drawn at reduced size and scaled up, and strips beyond the camera are hidden, so Chrome stays within its GPU tile budget. If you add large 3D layers, test mid-scroll in a real browser, not only at rest.
- Phones (under 768px, motion allowed): a vertical scroll story. The visitor walks into a small 3D room, then each painting gets its own sticky scene: the wall swings in, the light comes up, the painting comes closer, then its label, price and actions appear. It uses scrubbed ScrollTrigger timelines on sticky elements, with no pinning or scroll locking.
- With `prefers-reduced-motion`, both layouts fall back to the same scenes shown as a static, fully visible sequence.

## Deploy

Static site. The Vercel project is `compass-painting` (team `nuvira2`), deployed with `vercel deploy --prod`.

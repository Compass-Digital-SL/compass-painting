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

How the gallery works (the same on every screen size):

- The visitor walks straight into a small 3D room with paintings on both walls. The room widens to fit the screen's shape, so a phone sees a corridor and a desktop sees a wider hall.
- Each painting then gets its own sticky scene, alternating left and right walls. The wall swings in, the light comes up and the painting comes closer, then its label, price and actions appear. On phones the caption sits below the painting; from 768px up it sits beside it.
- Every painting and its Details button open the product view; Add to cart confirms in the cart drawer.
- Timelines are scrubbed 1:1 with native scrolling: no smoothing, snapping, pinning or scroll locking. Artwork is decoded ahead of time so a fast flick never waits on images.
- An earlier desktop version used a full CSS 3D corridor. It was removed because it rendered unreliably on some GPUs: walls dropped out and paintings floated in the dark.
- Smooth anchor scrolling is done in JS, not CSS, because CSS `scroll-behavior: smooth` fights ScrollTrigger.
- With `prefers-reduced-motion`, both layouts fall back to the same scenes shown as a static, fully visible sequence.

## Deploy

Static site. The Vercel project is `compass-painting` (team `nuvira2`), deployed with `vercel deploy --prod`.

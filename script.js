/* ------------------------------------------------------------------
   Salle Varenne — immersive gallery, artwork focus, cart and order request.
   CONFIG: replace with the artist's real details before launch.
   ------------------------------------------------------------------ */
const CONFIG = {
  artistName: 'Ilse Varenne',
  galleryName: 'Salle Varenne',
  whatsappNumber: '',   // international digits only, e.g. '94771234567'. Empty = demo: WhatsApp asks the visitor to choose a chat
  email: 'studio@sallevarenne.example', // PLACEHOLDER, cannot receive mail
  emailIsPlaceholder: true,
  currency: 'USD',
  locale: 'en-US',
  // Future payments: point this at a server route (e.g. one that creates a Stripe Checkout Session)
  // that accepts the JSON from buildOrder(). It is only called when set, and success is shown
  // only after a 2xx response. Leave empty to use the WhatsApp / email order request.
  checkoutEndpoint: ''
};

/* Fictional collection, in exhibition order. Sizes in cm (width × height). */
const ARTWORKS = [
  { id: 'tidewater-hymn', title: 'Tidewater Hymn', year: 2025, medium: 'Oil on linen', w: 150, h: 100, price: 6400, stock: 1, cat: 'Contemporary landscape', frame: ['#1d1b18', 16],
    desc: 'A salt marsh at the last minute of daylight. Peach light settles on the water while the far hills dissolve into violet; the reeds in the foreground are laid in with quick upward strokes.' },
  { id: 'blue-hour-turning', title: 'Blue Hour, Turning', year: 2024, medium: 'Oil on panel', w: 60, h: 90, price: 3600, stock: 1, cat: 'Atmospheric portrait', frame: ['#2a2620', 14],
    desc: 'A portrait about the moment before someone speaks. Cool blues carry most of the panel, and a thin edge of warm window light describes the profile.' },
  { id: 'red-weather-rising', title: 'Red Weather Rising', year: 2024, medium: 'Oil and cold wax on canvas', w: 120, h: 100, price: 5200, stock: 1, cat: 'Abstract expressionist', frame: ['#ece7dd', 12],
    desc: 'One cadmium mass pushed and dragged across a bone-white ground, cut through with black gestures made in a single standing pass. Painted fast, revised slowly.' },
  { id: 'the-reader-at-noon', title: 'The Reader at Noon', year: 2024, medium: 'Oil on canvas', w: 80, h: 100, price: 4600, stock: 1, cat: 'Figurative', frame: ['#8a6a45', 16],
    desc: 'A reader in a green armchair, half in shadow, half in the light from a tall window. The room is simplified to warm planes so the stillness of the figure does the talking.' },
  { id: 'the-long-afternoon', title: 'The Long Afternoon', year: 2025, medium: 'Oil on linen', w: 200, h: 100, price: 9800, stock: 1, cat: 'Statement canvas', frame: ['#1d1b18', 18],
    desc: 'Two metres of terracotta, ochre and olive fields under a low sun. Made to hold a long wall on its own, with a row of small cypresses that you only notice on the second look.' },
  { id: 'night-garden-peonies', title: 'Night Garden, Peonies', year: 2025, medium: 'Oil on canvas', w: 90, h: 110, price: 4400, stock: 1, cat: 'Botanical', frame: ['#ece7dd', 14],
    desc: 'Three peonies opening in the dark of a June garden: one crimson, one blush, one cream. Each petal is a single loaded stroke, set against a deep green ground.' },
  { id: 'quiet-field-no-4', title: 'Quiet Field No. 4', year: 2025, medium: 'Oil on canvas', w: 90, h: 120, price: 3800, stock: 1, cat: 'Minimalist composition', frame: ['#ece7dd', 10],
    desc: 'Two fields of sage and clay held apart by one drawn line. Built from many thin layers, so the colour seems to sit slightly behind the surface and shifts with the light in the room.' },
  { id: 'carnival-of-small-hours', title: 'Carnival of Small Hours', year: 2025, medium: 'Acrylic on canvas', w: 100, h: 100, price: 4200, stock: 1, cat: 'Colourful modern', frame: ['#1d1b18', 14],
    desc: 'Magenta, saffron and teal shapes tumbling across an ultramarine night. A loud, joyful painting about the hours after a party, when everything still hums.' },
  { id: 'strata-salt-and-iron', title: 'Strata, Salt & Iron', year: 2024, medium: 'Oil, marble dust and metal leaf on canvas', w: 120, h: 90, price: 5600, stock: 1, cat: 'Textured mixed media', frame: ['#3a3631', 14],
    desc: 'Built up and scraped back with a palette knife, band by band: rust, slate, salt white and a few fragments of metal leaf. Up close it reads like a cliff face; from across a room, like weather.' },
  { id: 'understory-after-rain', title: 'Understory, After Rain', year: 2025, medium: 'Oil on linen', w: 80, h: 100, price: 3900, stock: 1, cat: 'Nature-inspired', frame: ['#8a6a45', 14],
    desc: 'A forest interior just after a shower, when the light comes back green and the trunks step forward one by one out of the mist.' },
  { id: 'measure-for-rooms', title: 'Measure for Rooms', year: 2025, medium: 'Acrylic and graphite on canvas', w: 90, h: 90, price: 2900, stock: 2, cat: 'Geometric abstract', frame: ['#ece7dd', 10],
    desc: 'Overlapping planes of teal, ochre and rust held in place by a few graphite lines, like a floor plan remembered. Painted as two hand-made variants; each is unique and differs slightly in colour.' },
  { id: 'lemon-grove-pattern', title: 'Lemon Grove Pattern', year: 2025, medium: 'Acrylic on canvas', w: 75, h: 100, price: 2400, stock: 3, cat: 'Contemporary decorative', frame: ['#8a6a45', 14],
    desc: 'Lemons, leaves and small white blossoms repeated across a terracotta ground and framed with a hand-painted border. Painted in a small series of three; no two are identical.' }
];

(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const BY_ID = Object.fromEntries(ARTWORKS.map((a, i) => [a.id, { ...a, index: i }]));
  const N = ARTWORKS.length;
  const money = new Intl.NumberFormat(CONFIG.locale, { style: 'currency', currency: CONFIG.currency, maximumFractionDigits: 0 });
  const pad2 = (n) => String(n).padStart(2, '0');
  const src = (id, size = 900) => `assets/art/${id}-${size}.webp`;
  const dims = (a) => `${a.w} × ${a.h} cm (${(a.w / 2.54).toFixed(1)} × ${(a.h / 2.54).toFixed(1)} in)`;
  const imgSize = (a, long = 900) => (a.w >= a.h ? [long, Math.round(long * a.h / a.w)] : [Math.round(long * a.w / a.h), long]);
  const reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hasGsap = () => typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';

  /* ---------------- Cart state ---------------- */
  const CART_KEY = 'salle-varenne-cart-v1';
  let cart = {};
  try { cart = JSON.parse(localStorage.getItem(CART_KEY) || '{}') || {}; } catch (_) { cart = {}; }
  // sanitise anything stored by an older version
  Object.keys(cart).forEach((id) => { if (!BY_ID[id]) delete cart[id]; else cart[id] = Math.max(0, Math.min(BY_ID[id].stock, cart[id] | 0)); if (!cart[id]) delete cart[id]; });
  const saveCart = () => { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (_) { /* private mode */ } };
  const inCart = (id) => cart[id] || 0;
  const cartCount = () => Object.values(cart).reduce((s, n) => s + n, 0);
  const subtotal = () => Object.entries(cart).reduce((s, [id, n]) => s + BY_ID[id].price * n, 0);
  function setQty(id, n) {
    const a = BY_ID[id];
    n = Math.max(0, Math.min(a.stock, n));
    if (n) cart[id] = n; else delete cart[id];
    saveCart(); renderCart();
  }

  /* ---------------- Layers (dialogs) ---------------- */
  const layers = [];
  const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select, [tabindex]:not([tabindex="-1"])';
  function pushLayer(el, close, returnTo) {
    layers.push({ el, close, returnTo });
    root.classList.add('is-locked');
  }
  function popLayer(el) {
    const i = layers.findIndex((l) => l.el === el);
    if (i < 0) return null;
    const [l] = layers.splice(i, 1);
    if (!layers.length) root.classList.remove('is-locked');
    return l;
  }
  document.addEventListener('keydown', (e) => {
    const top = layers[layers.length - 1];
    if (!top) return;
    if (e.key === 'Escape') { e.preventDefault(); top.close(); return; }
    if (e.key === 'Tab') {
      const f = $$(FOCUSABLE, top.el).filter((x) => x.offsetParent !== null || x === document.activeElement);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href').length < 2) return;
    const t = document.getElementById(a.getAttribute('href').slice(1));
    if (!t) return;
    e.preventDefault();
    t.scrollIntoView({ behavior: reduceMQ.matches ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', a.getAttribute('href'));
  });

  // Fetch and decode artwork before the walk reaches it, so a fast scroll never waits on image decoding
  const predecode = (imgs) => imgs.forEach((im) => { im.loading = 'eager'; if (im.decode) im.decode().catch(() => {}); });

  /* ---------------- Header ---------------- */
  const header = $('.site-header');
  const onScrollHeader = () => header.classList.toggle('is-solid', window.scrollY > 40);
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  /* ---------------- Mobile exhibition: scroll story (also the reduced-motion / no-3D gallery) ---------------- */
  const flat = $('[data-flat]');
  const track = $('[data-flat-track]');
  track.innerHTML = ARTWORKS.map((a, i) => {
    const [w, h] = imgSize(a);
    const side = i % 2 ? 'r' : 'l';
    return `<li class="scene scene--${side}" data-scene="${i}">
      <div class="scene__stage">
        <div class="scene__room" aria-hidden="true"></div>
        <div class="scene__wall" data-s-wall>
          <span class="scene__plaster" data-s-plaster></span>
          <span class="scene__smudge" data-s-smudge></span>
          <span class="scene__beam" data-s-beam></span>
          <span class="scene__skirt"></span>
          <div class="scene__art" data-s-art>
            <button class="scene__btn" type="button" data-open="${a.id}" aria-label="Step closer to ${a.title}" style="--ar:${(a.w / a.h).toFixed(4)}">
              <span class="work__frame" style="--fc:${a.frame[0]};--fw:${Math.max(6, Math.round(a.frame[1] * .55))}px"><img src="${src(a.id)}" alt="${a.title}, ${a.medium.toLowerCase()}, ${a.year}" width="${w}" height="${h}" loading="lazy" decoding="async"><span class="scene__veil" data-s-veil></span></span>
            </button>
          </div>
        </div>
        <div class="scene__cap" data-s-cap>
          <p class="label scene__no" data-s-line>No. ${pad2(i + 1)} / ${N} · ${side === 'l' ? 'Left' : 'Right'} wall</p>
          <h3 class="scene__title" data-s-line>${a.title}</h3>
          <p class="scene__artist" data-s-line><em>${CONFIG.artistName}</em>, ${a.year}</p>
          <p class="scene__meta" data-s-line>${a.medium} · ${dims(a)}</p>
          <p class="scene__desc" data-s-line>${a.desc}</p>
          <div class="scene__buy" data-s-line>
            <span class="scene__price">${money.format(a.price)}</span>
            <button class="btn btn--line scene__more" type="button" data-open="${a.id}">Details</button>
            <button class="btn btn--brass scene__add" type="button" data-quick-add="${a.id}">Add to cart</button>
          </div>
        </div>
        <span class="scene__dim" data-s-dim aria-hidden="true"></span>
      </div>
    </li>`;
  }).join('');

  const setCap = () => $$('.scene', track).forEach((sc) => sc.style.setProperty('--cap', `${$('[data-s-cap]', sc).offsetHeight}px`));
  setCap();
  let capW = window.innerWidth;
  window.addEventListener('resize', () => { if (window.innerWidth !== capW) { capW = window.innerWidth; setCap(); } }, { passive: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { setCap(); if (hasGsap()) ScrollTrigger.refresh(); });

  // Opening room: a small CSS 3D corridor the visitor walks into
  const room = $('[data-room]');
  const RM = { HW: 240, top: -330, bot: 370, SEG: 600, n: 4, z0: -200, PERSP: 600 };
  (() => {
    const H = RM.bot - RM.top, FW = 2 * RM.HW - 8, R = 2, midY = (RM.top + RM.bot) / 2;
    const pl = (x, y, z, extra = '') => `transform:translate3d(${x}px,${y}px,${z}px) ${extra} translate(-50%,-50%)`;
    let html = '';
    for (let k = 0; k < RM.n; k++) {
      const near = RM.z0 - k * RM.SEG, zc = near - RM.SEG / 2, len = RM.SEG + 1;
      const shade = (k / RM.n * .55).toFixed(2);
      [-1, 1].forEach((s) => {
        html += `<span class="rw" data-near="${near}" style="width:${len / R}px;height:${H / R}px;--sh:${shade};background-position:0 0,0 0,${(-k * RM.SEG / R).toFixed(1)}px 0;${pl(s * RM.HW, midY, zc, `rotateY(${s * -90}deg) scale(${R})`)}"></span>`;
      });
      html += `<span class="rf" data-near="${near}" style="width:${FW}px;height:${len}px;${pl(0, RM.bot, zc, 'rotateX(90deg)')}"></span>`;
      html += `<span class="rc" data-near="${near}" style="width:${FW}px;height:${len}px;${pl(0, RM.top, zc, 'rotateX(-90deg)')}"></span>`;
    }
    const zEnd = RM.z0 - RM.n * RM.SEG;
    html += `<span class="re" style="width:${FW}px;height:${H - 8}px;${pl(0, midY, zEnd)}"></span>`;
    ARTWORKS.slice(0, 6).forEach((a, i) => {
      const s = i % 2 ? 1 : -1, z = RM.z0 - 380 - Math.floor(i / 2) * 640;
      const ph = 150, pw = Math.round(ph * a.w / a.h);
      html += `<span class="rp" data-near="${z + pw / 2}" style="width:${pw}px;height:${ph}px;--fc:${a.frame[0]};${pl(s * (RM.HW - 6), -10, z, `rotateY(${s * -90}deg)`)}"><img src="${src(a.id)}" alt="" width="${pw}" height="${ph}" loading="lazy" decoding="async"></span>`;
    });
    room.innerHTML = html;
  })();
  const roomParts = $$('[data-near]', room).map((el) => ({ el, near: +el.dataset.near, hidden: false }));
  function setWalk(walk) {
    const sc = Math.max(.8, Math.min(1.6, room.parentElement.clientWidth / 390));
    for (const p of roomParts) {
      const hide = p.near + walk > RM.PERSP - 90;
      if (hide !== p.hidden) { p.hidden = hide; p.el.style.visibility = hide ? 'hidden' : ''; }
    }
    room.style.transform = `scale3d(${sc},${sc},${sc}) translate3d(0,0,${walk}px)`;
  }
  setWalk(0);
  window.addEventListener('resize', () => { if (!root.classList.contains('is-story')) setWalk(0); }, { passive: true });

  // Quick add from a scene caption, confirmed in the cart drawer
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-quick-add]');
    if (!b) return;
    const id = b.getAttribute('data-quick-add');
    if (inCart(id) < BY_ID[id].stock) { setQty(id, inCart(id) + 1); bumpCount(); }
    openCart(b);
  });

  function initStory() {
    root.classList.add('is-story');
    predecode($$('img', track).concat($$('img', room)));
    const triggers = [];
    // Opening: walk into the room
    const intro = $('[data-story-intro]');
    const introText = $('[data-intro-text]');
    const walkObj = { w: 0 };
    const tl0 = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: intro, start: 'top top', end: 'bottom bottom', scrub: true } });
    tl0.to(walkObj, { w: 1650, duration: 1, ease: 'power1.inOut', onUpdate: () => setWalk(walkObj.w) }, 0)
      .to(introText, { autoAlpha: 0, y: -50, duration: .3 }, .12)
      .fromTo('[data-intro-cue]', { autoAlpha: 1 }, { autoAlpha: 0, duration: .1 }, 0)
      .to('[data-intro-dark]', { opacity: 1, duration: .22 }, .78);
    triggers.push(tl0.scrollTrigger);

    $$('.scene', track).forEach((scene) => {
      const left = scene.classList.contains('scene--l');
      const q = (s) => $(s, scene);
      const wall = q('[data-s-wall]'), art = q('[data-s-art]'), cap = q('[data-s-cap]');
      const lines = $$('[data-s-line]', scene);
      const capShift = () => cap.offsetHeight / 2;
      gsap.set(wall, { transformOrigin: left ? '0% 50%' : '100% 50%' });
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: scene, start: 'top bottom', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true } });
      // 1. arrival: the wall swings round from the side of the room as you walk up to it
      tl.fromTo(wall, { rotateY: left ? 38 : -38 }, { rotateY: left ? 7 : -7, duration: .34, ease: 'power1.out' }, 0)
        .fromTo(q('[data-s-plaster]'), { xPercent: left ? -14 : 14 }, { xPercent: left ? 10 : -10, duration: 1 }, 0)
        .fromTo(q('[data-s-smudge]'), { xPercent: left ? 18 : -18, opacity: .62 }, { xPercent: left ? -16 : 16, opacity: .34, duration: 1 }, 0)
        .fromTo(art, { scale: .82, y: () => capShift() }, { scale: .96, y: () => capShift(), duration: .34, ease: 'power1.out' }, 0)
        .fromTo(q('[data-s-veil]'), { opacity: .72 }, { opacity: 0, duration: .3 }, .1)
        .fromTo(q('[data-s-beam]'), { opacity: 0 }, { opacity: 1, duration: .26 }, .14)
      // 2. closer inspection: the wall squares up and the painting comes towards you
        .to(wall, { rotateY: 0, duration: .2, ease: 'sine.inOut' }, .34)
        .to(art, { scale: 1.1, duration: .2, ease: 'sine.inOut' }, .34)
      // 3. the label: painting settles above its caption, which arrives line by line
        .to(art, { scale: 1, y: 0, duration: .22, ease: 'sine.inOut' }, .56)
        .fromTo(lines, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: .1, stagger: .03, ease: 'power2.out' }, .6);
      // 4. a held pause (.86 → 1), then the next wall slides over this one
      triggers.push(tl.scrollTrigger);
      // exit touches only properties the arrival timeline never animates, so scrolling back cannot jump
      const ex = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: scene, start: 'bottom bottom', end: 'bottom 20%', scrub: true } });
      ex.fromTo(q('[data-s-dim]'), { opacity: 0 }, { opacity: .82, duration: 1 }, 0).fromTo(wall, { scale: 1 }, { scale: .95, duration: 1 }, 0);
      triggers.push(ex.scrollTrigger);
    });
    return () => {
      triggers.forEach((t) => t && t.kill());
      root.classList.remove('is-story');
      gsap.set([introText, '[data-intro-cue]', '[data-intro-dark]', ...$$('[data-s-wall], [data-s-art], [data-s-plaster], [data-s-smudge], [data-s-veil], [data-s-beam], [data-s-line], [data-s-dim]', track)], { clearProps: 'all' });
      setWalk(0);
    };
  }

  /* ---------------- Index of all works ---------------- */
  $('[data-index-grid]').innerHTML = ARTWORKS.map((a, i) => `<li><button type="button" data-open="${a.id}" data-from-index>
      <span class="thumb"><img src="${src(a.id)}" alt="" loading="lazy" decoding="async" width="${imgSize(a)[0]}" height="${imgSize(a)[1]}"></span>
      <span class="label">No. ${pad2(i + 1)}</span><b>${a.title}</b><span>${a.w} × ${a.h} cm · ${money.format(a.price)}</span></button></li>`).join('');
  const indexEl = $('[data-index]');
  function openIndex(trigger) {
    indexEl.hidden = false;
    pushLayer(indexEl, closeIndex, trigger);
    $('[data-index-close].close-btn', indexEl).focus();
  }
  function closeIndex(restore = true) {
    const l = popLayer(indexEl); indexEl.hidden = true;
    if (restore && l && l.returnTo) l.returnTo.focus({ preventScroll: true });
  }
  $$('[data-open-index]').forEach((b) => b.addEventListener('click', () => openIndex(b)));
  $$('[data-index-close]').forEach((b) => b.addEventListener('click', () => closeIndex()));

  /* ---------------- Corridor (desktop / tablet) ---------------- */
  const stage = $('[data-stage]');
  const world = $('[data-world]');
  const view = $('[data-view]');
  const hud = { idx: $('[data-hud-index]'), title: $('[data-hud-title]'), meta: $('[data-hud-meta]'), bar: $('[data-hud-bar]') };
  $('[data-hud-total]').textContent = pad2(N);
  const intro = $('[data-intro]');
  const corr = { active: false, st: null, snaps: [], current: 0, els: [] };

  function buildCorridor(wide) {
    const K = 4.2;                    // world px per cm (architecture)
    const KA = wide ? 5.6 : 5.0;      // world px per cm (paintings, shown generously)
    const HW = (wide ? 190 : 160) * K; // half corridor width
    const floorY = 160 * K;           // eye height above floor
    const ceilY = -200 * K;
    const cy = 30;                    // painting centre line, slightly below eye level
    const SP = wide ? 1150 : 1000;    // distance between consecutive works (alternating walls)
    const z0 = 1900;
    const VIEW = wide ? 1650 : 1500;  // how far before a work it is 'in view' (walking straight, both walls visible)
    const works = ARTWORKS.map((a, i) => ({ a, i, side: i % 2 === 0 ? -1 : 1, z: -(z0 + i * SP), pw: a.w * KA, ph: a.h * KA }));
    const zEnd = works[N - 1].z - 1500;
    const zStart = 700;
    const L = zStart - zEnd;
    const H = floorY - ceilY;
    const midY = (floorY + ceilY) / 2;
    const D = -(zEnd + 1750);         // total walking distance
    works.forEach((w) => { w.v = w.z + VIEW; w.p = -w.v / D; });

    const pl = (x, y, z, extra = '') => `translate3d(${x}px, ${y}px, ${z}px) ${extra} translate(-50%, -50%)`;
    const f = (n) => n.toFixed(1);
    /* Rendering budget. Browsers rasterise every perspective-transformed layer at its full CSS
       size × device pixel ratio, however far away it is, so a long textured corridor quickly
       exhausts the GPU tile budget; tiles then arrive late as blank or grey blocks.
       - Walls are drawn at 1/R resolution and scaled up: the plaster and light washes are soft,
         so nothing is lost, and the cost drops by R².
       - Floor and ceiling are plain colours, which cost no tiles at all.
       - Paintings are their own full-resolution layers, set a few px off the wall.
       - Floor, ceiling and end wall stop short of the side walls: planes that share an edge are
         split and depth-sorted badly (dark slabs across the walls). */
    const R = 3;
    const FW = 2 * HW - 8;
    const shadeAt = (z) => Math.min(.5, Math.max(0, (zStart - z - 2600) / 20000));
    const SEG = 500;
    let html = '';

    const wallBg = (side, cur, nxt) => {
      // all values in the wall's own (1/R) pixels; positions are in corridor coordinates so
      // neighbouring strips join without a seam
      const lx = (z) => (side < 0 ? cur - z : z - nxt) / R;
      const u0 = (side < 0 ? zStart - cur : nxt - zEnd) / R;
      const near = works.filter((w) => w.side === side && w.z - w.pw / 2 - 1700 < cur && w.z + w.pw / 2 + 1700 > nxt);
      const wash = near.map((w) => {
        const x = f(lx(w.z)), top = (cy - ceilY - w.ph / 2) / R;
        return `radial-gradient(${f((w.pw * .62 + 170) / R)}px ${f((w.ph * .5 + 150) / R)}px at ${x}px ${f(top - 40 / R)}px, rgba(255,240,214,.6), rgba(255,236,204,.2) 55%, rgba(255,236,204,0) 100%), `
             + `radial-gradient(${f((w.pw * 1.05 + 420) / R)}px ${f((w.ph * 1.25 + 360) / R)}px at ${x}px ${f(top + w.ph * .35 / R)}px, rgba(255,232,196,.34), rgba(255,232,196,0) 100%)`;
      });
      const a0 = shadeAt(cur).toFixed(3), a1 = shadeAt(nxt).toFixed(3);
      const shade = side < 0 ? `linear-gradient(90deg, rgba(14,12,10,${a0}), rgba(14,12,10,${a1}))` : `linear-gradient(90deg, rgba(14,12,10,${a1}), rgba(14,12,10,${a0}))`;
      const nL = 2 + near.length * 2;
      return {
        style: `background-image:${[shade, ...wash, 'var(--wall-occl)', 'var(--wall-plaster)'].join(', ')};`
          + `background-position:${[...Array(nL).fill('0 0'), `${f(-u0)}px 0`].join(', ')};`
          + `background-repeat:${[...Array(nL).fill('no-repeat'), 'repeat'].join(', ')};`
          + `background-size:${[...Array(nL).fill('100% 100%'), `${f(2048 / R)}px ${f(1536 / R)}px`].join(', ')};`
      };
    };

    for (let cur = zStart; cur > zEnd + 1; cur -= SEG) {
      const nxt = Math.max(zEnd, cur - SEG), len = cur - nxt, zc = (cur + nxt) / 2;
      for (const side of [-1, 1]) {
        const bg = wallBg(side, cur, nxt);
        html += `<div class="wall" data-fade data-far="${f(nxt)}" data-near="${f(cur)}" data-kind="${side < 0 ? 'l' : 'r'}" style="width:${f((len + 1) / R)}px;height:${f(H / R)}px;${bg.style}transform:${pl(side * HW, midY, zc, (side < 0 ? 'rotateY(90deg)' : 'rotateY(-90deg)') + ` scale(${R})`)}"></div>`;
      }
      html += `<div class="floor" data-fade data-far="${f(nxt)}" data-near="${f(cur)}" data-kind="f" style="width:${FW}px;height:${len + 1}px;transform:${pl(0, floorY, zc, 'rotateX(90deg)')}"></div>`;
      html += `<div class="ceiling" data-fade data-far="${f(nxt)}" data-near="${f(cur)}" data-kind="f" style="width:${FW}px;height:${len + 1}px;transform:${pl(0, ceilY, zc, 'rotateX(-90deg)')}"></div>`;
      for (const lx of [-.62 * HW, .62 * HW]) {
        html += `<div class="ceiling__light" data-fade data-far="${f(nxt)}" data-near="${f(cur)}" data-kind="f" style="width:10px;height:${len - 40}px;transform:${pl(lx, ceilY + 2, zc, 'rotateX(-90deg)')}"></div>`;
      }
    }
    html += `<div class="endwall" style="width:${FW}px;height:${H - 8}px;transform:${pl(0, midY, zEnd)}"><div><p class="endwall__label">${CONFIG.galleryName}</p><p class="endwall__text">Thank you for<br>walking the room</p></div></div>`;
    // Paintings stand 24 px (about a frame depth) off the wall: planes only a few px apart are
    // depth-sorted unreliably at these distances, and the wall would cut into the painting.
    works.forEach((w) => {
      const a = w.a;
      const rot = w.side < 0 ? 'rotateY(90deg)' : 'rotateY(-90deg)';
      const x = w.side * (HW - 24);
      // spotlight bloom: its own low-resolution layer between wall and painting, so brightening
      // it is a pure compositor opacity change (no repaint while walking)
      const gw = w.pw * 1.24 + 380, gh = w.ph * 1.8 + 420, k = w.side < 0 ? 'l' : 'r', RG = 6, RP = 1.6, RR = 4;
      html += `<div class="glow" data-glow="${w.i}" data-far="${f(w.z - gw / 2)}" data-near="${f(w.z + gw / 2)}" data-kind="${k}" style="width:${f(gw / RG)}px;height:${f(gh / RG)}px;transform:${pl(w.side * (HW - 12), cy - w.ph * .1 + 20, w.z, rot + ` scale(${RG})`)}"></div>`;
      html += `<button class="work work--${w.side < 0 ? 'l' : 'r'}" type="button" tabindex="-1" data-open="${a.id}" data-work="${w.i}" data-far="${f(w.z - w.pw / 2 - 330)}" data-near="${f(w.z + w.pw / 2 + 10)}" data-kind="${w.side < 0 ? 'l' : 'r'}" aria-label="View ${a.title}" style="width:${f(w.pw / RP)}px;height:${f(w.ph / RP)}px;transform:${pl(x, cy, w.z, rot + ` scale(${RP})`)}">
        <span class="work__frame" style="--fc:${a.frame[0]};--fw:${f(a.frame[1] / RP)}px"><img src="${src(a.id)}" alt="" width="${imgSize(a)[0]}" height="${imgSize(a)[1]}" decoding="async"></span>
        <span class="work__plaque" style="zoom:${(1 / RP).toFixed(4)}"><span>No. ${pad2(w.i + 1)}</span><b>${a.title}</b>${a.medium}, ${a.year}<i>${money.format(a.price)}</i></span>
      </button>`;
      // reflection below the (semi-transparent) floor, where no wall is
      html += `<div class="work-ref" data-ref="${w.i}" aria-hidden="true" data-far="${f(w.z - w.pw / 2)}" data-near="${f(w.z + w.pw / 2)}" data-kind="${w.side < 0 ? 'l' : 'r'}" style="width:${f(w.pw / RR)}px;height:${f(w.ph / RR)}px;transform:${pl(x, 2 * floorY - cy, w.z, rot + ` scale(${RR}, -${RR})`)}"><img src="${src(a.id)}" alt="" decoding="async"></div>`;
    });
    world.innerHTML = html;

    corr.geo = { HW, FW };
    corr.els = ARTWORKS.map((_, i) => $(`.work[data-work="${i}"]`, world));
    corr.glows = ARTWORKS.map((_, i) => $$(`[data-glow="${i}"]`, world));
    corr.fog = ARTWORKS.map((_, i) => [corr.els[i], $(`[data-ref="${i}"]`, world)]);
    predecode($$('img', world));
    corr.segs = $$('[data-far]', world).map((el) => ({ el, far: +el.dataset.far, near: +el.dataset.near, kind: el.dataset.kind, fade: el.hasAttribute('data-fade'), op: 1, hidden: false }));
    return { works, D };
  }

  function initCorridor(wide) {
    const { works, D } = buildCorridor(wide);
    const cam = { p: 0 };
    const YAW = wide ? 13 : 12, SIG = 900;  // a gentle glance toward the work in view; the path itself stays straight
    const PERSP = 950, EYE_GAP = 90, FAR = 9500, FADE = 3500;
    let scale = 1;
    const sizeStage = () => {
      scale = Math.max(.62, Math.min(1.45, window.innerWidth / 1440));
      view.style.perspective = `${PERSP * scale}px`;
    };
    sizeStage();
    let lastIdx = -1;
    const lit = new Array(N).fill(-1), fogged = new Array(N).fill(-1);
    // Gentle "presence": the head moves a few px with walking speed, then settles at each stop.
    let prevC = 0, sway = 0, dirty = true;
    function render() {
      const c = -cam.p * D;
      let yaw = 0, best = 0, bw = -1;
      for (const w of works) {
        const d = (c - w.v) / SIG;
        const wt = Math.exp(-d * d);
        yaw += w.side * wt;
        if (wt > bw) { bw = wt; best = w.i; }
        const dist = c - w.z;
        const fo = Math.round(Math.max(0, Math.min(.85, (dist - 2600) / 7000)) * 100) / 100;
        if (fo !== fogged[w.i]) { fogged[w.i] = fo; corr.fog[w.i][0].style.opacity = 1 - fo; corr.fog[w.i][1].style.opacity = (1 - fo) * .16; }
        // spotlight blooms as the visitor arrives in front of the work, and eases off when leaving
        const g = Math.round((.2 + .8 * wt) * (1 - fo) * 100) / 100;
        if (g !== lit[w.i]) { lit[w.i] = g; corr.glows[w.i].forEach((el) => { el.style.opacity = g; }); }
      }
      if (bw < .2) { // between stops: nearest work ahead
        best = works.reduce((b, w) => (Math.abs(c - w.v) < Math.abs(c - works[b].v) ? w.i : b), 0);
      }
      yaw *= Math.min(1, Math.max(0, -c / 700)); // walk in straight, then start turning to the walls
      const speed = Math.min(1, Math.abs(c - prevC) / 60); prevC = c;
      sway += (speed - sway) * .12;
      const bob = Math.sin(c / 260) * 7 * sway;
      const camX = 0;
      // No plane may reach the eye: browsers project such planes incorrectly (stretched slabs,
      // blank panels). The eye sits PERSP behind the camera origin, so for each surface find the
      // corridor depth z where it comes within EYE_GAP of the eye plane and hide strips nearer
      // than that. Strips are short enough that the stretch they leave is always off-screen.
      const th = yaw * YAW * Math.PI / 180, sn = Math.sin(th), cs = Math.cos(th);
      const cut = (x) => (PERSP - EYE_GAP + (x - camX) * sn) / cs + c;
      const { HW: hw, FW: fw } = corr.geo;
      const lim = { l: cut(-hw), r: cut(hw), f: Math.min(cut(-fw / 2), cut(fw / 2)) };
      // Far architecture fades into the dark by layer opacity (compositor only), which also
      // keeps the number of rasterised layers within the browser's tile budget.
      for (const sg of corr.segs) {
        const ahead = c - sg.near;
        const op = sg.fade ? Math.round(Math.max(0, Math.min(1, (FAR - ahead) / FADE)) * 20) / 20 : 1;
        const hide = sg.near > lim[sg.kind] || op <= 0;
        if (hide !== sg.hidden) { sg.hidden = hide; sg.el.style.visibility = hide ? 'hidden' : ''; }
        if (op !== sg.op) { sg.op = op; sg.el.style.opacity = op < 1 ? op : ''; }
      }
      world.style.transform = `scale3d(${scale}, ${scale}, ${scale}) rotateX(${(sway * -.6).toFixed(3)}deg) rotateY(${(yaw * YAW).toFixed(3)}deg) translate3d(${(-camX).toFixed(1)}px, ${bob.toFixed(1)}px, ${(-c).toFixed(1)}px)`;
      hud.bar.style.transform = `scaleX(${cam.p.toFixed(4)})`;
      intro.style.opacity = Math.max(0, 1 - cam.p / .035).toFixed(3);
      if (best !== lastIdx) { lastIdx = best; corr.current = best; updateHud(best); }
    }
    const kick = () => {
      world.style.transform += ' translateZ(0.01px)';
      requestAnimationFrame(() => requestAnimationFrame(render));
    };
    corr.snaps = works.map((w) => w.p);
    const tween = gsap.to(cam, {
      p: 1, ease: 'none', onUpdate: () => { dirty = true; },
      scrollTrigger: {
        trigger: stage, start: 'top top', end: () => `+=${Math.round(window.innerHeight * 10)}`,
        pin: true, scrub: .35, anticipatePin: 1, invalidateOnRefresh: true,
        // pinning switches the stage to position:fixed; Chrome can keep a stale 3D composite
        // (flat slabs near the eye) until the view transform changes, so nudge it once
        onToggle: () => kick(), onRefresh: () => kick()
        // no snap: the walk follows the visitor's own scroll; Prev / Next glide between works
      }
    });
    corr.st = tween.scrollTrigger;
    corr.active = true;
    render();
    // keep the head-sway settling after the scroll stops
    // one render per frame at most, only while something changes
    const settle = () => { if (dirty || sway > .002) { dirty = false; render(); } };
    gsap.ticker.add(settle);
    const onResize = () => { sizeStage(); render(); };
    window.addEventListener('resize', onResize);
    return () => {
      gsap.ticker.remove(settle);
      window.removeEventListener('resize', onResize);
      corr.active = false; corr.st = null; world.innerHTML = ''; corr.els = []; view.style.perspective = '';
    };
  }
  function updateHud(i) {
    const a = ARTWORKS[i];
    hud.idx.textContent = pad2(i + 1);
    hud.title.textContent = a.title;
    hud.meta.textContent = `${a.medium} · ${a.w} × ${a.h} cm · ${money.format(a.price)}`;
  }
  function corridorGo(i) {
    if (!corr.st) return;
    i = Math.max(0, Math.min(N - 1, i));
    const st = corr.st;
    const y = Math.round(st.start + corr.snaps[i] * (st.end - st.start));
    const pos = { y: window.scrollY };
    if (corr.goTween) corr.goTween.kill();
    corr.going = true; corr.current = i; updateHud(i);
    corr.goTween = gsap.to(pos, { y, duration: Math.min(1.8, .7 + Math.abs(y - pos.y) / 2500), ease: 'power2.inOut',
      onUpdate: () => window.scrollTo({ top: pos.y, behavior: 'instant' }),
      onComplete: () => { setTimeout(() => { corr.going = false; }, 1400); } });
  }
  $('[data-prev]').addEventListener('click', () => corridorGo(corr.current - 1));
  $('[data-next]').addEventListener('click', () => corridorGo(corr.current + 1));
  $('[data-view-current]').addEventListener('click', (e) => openFocus(ARTWORKS[corr.current].id, corr.els[corr.current], e.currentTarget));
  updateHud(0);
  document.addEventListener('keydown', (e) => {
    if (layers.length || !corr.active || !corr.st || !corr.st.isActive) return;
    if (e.target.closest('input, textarea')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); corridorGo(corr.current + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); corridorGo(corr.current - 1); }
  });

  function setMode(mode) { root.classList.toggle('is-corridor', mode === 'corridor'); }

  if (hasGsap()) {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    const mm = gsap.matchMedia();
    mm.add({ corridor: '(min-width: 768px) and (prefers-reduced-motion: no-preference)', wide: '(min-width: 1101px)' }, (ctx) => {
      if (!ctx.conditions.corridor) { setMode('flat'); return undefined; }
      setMode('corridor');
      return initCorridor(ctx.conditions.wide);
    });
    mm.add('(max-width: 767px) and (prefers-reduced-motion: no-preference)', () => initStory());
    // Opening + section reveals (motion only)
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from('.opening__title .line', { yPercent: 40, opacity: 0, duration: 1.1, stagger: .12 })
        .from('.opening .label, .opening__lede, .opening__ctas', { y: 20, opacity: 0, duration: .9, stagger: .1 }, '-=.7')
        .from('.hang img', { y: 30, opacity: 0, duration: 1.2, stagger: .15 }, .2)
        .from('.hang__light', { opacity: 0, duration: 1.6, stagger: .2 }, .8);
      gsap.utils.toArray('.feature, .section-head, .artist__text, .pcard, .space, .final__title').forEach((el) => {
        gsap.from(el, { y: 40, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
      });
    });
  } else {
    setMode('flat');
  }

  /* ---------------- Artwork focus view ---------------- */
  const focus = $('[data-focus]');
  const F = {
    frame: $('[data-focus-frame]'), img: $('[data-focus-img]'), info: $('[data-focus-info]'),
    num: $('[data-focus-num]'), cat: $('[data-focus-cat]'), title: $('[data-focus-title]'), medium: $('[data-focus-medium]'),
    dims: $('[data-focus-dims]'), year: $('[data-focus-year]'), stock: $('[data-focus-stock]'), desc: $('[data-focus-desc]'),
    price: $('[data-focus-price]'), qty: $('[data-qty-value]'), minus: $('[data-qty-minus]'), plus: $('[data-qty-plus]'),
    add: $('[data-add]'), buy: $('[data-buy]'), note: $('[data-buy-note]')
  };
  let cur = null, qty = 1, sourceEl = null, sourceId = null;
  const maxQty = (id) => BY_ID[id].stock - inCart(id);
  function syncBuy() {
    const m = maxQty(cur.id);
    if (m <= 0) qty = 1; else qty = Math.max(1, Math.min(qty, m));
    F.qty.textContent = m <= 0 ? '0' : String(qty);
    F.minus.disabled = m <= 0 || qty <= 1;
    F.plus.disabled = m <= 0 || qty >= m;
    F.add.disabled = m <= 0;
    const left = cur.stock;
    F.stock.textContent = left === 1 ? 'Original, 1 available' : `${left} available, each hand-painted`;
    if (m <= 0) F.note.textContent = inCart(cur.id) ? (cur.stock === 1 ? 'This original is already in your cart.' : `All ${cur.stock} available pieces are already in your cart.`) : '';
  }
  function fillFocus(id) {
    cur = BY_ID[id]; qty = 1;
    const [w, h] = imgSize(cur, 1800);
    F.img.width = w; F.img.height = h;
    F.img.src = src(id, 900);
    F.img.alt = `${cur.title}, ${cur.medium.toLowerCase()}, ${cur.year}, by ${CONFIG.artistName}`;
    const hi = new Image(); hi.onload = () => { if (cur && cur.id === id) F.img.src = hi.src; }; hi.src = src(id, 1800);
    F.frame.style.borderColor = cur.frame[0]; F.frame.style.background = cur.frame[0];
    F.num.textContent = pad2(cur.index + 1); F.cat.textContent = cur.cat; F.title.textContent = cur.title;
    F.medium.textContent = cur.medium; F.dims.textContent = dims(cur); F.year.textContent = cur.year;
    F.desc.textContent = cur.desc; F.price.textContent = money.format(cur.price);
    F.note.textContent = '';
    syncBuy();
  }
  const visibleRect = (el) => {
    if (!el || !el.isConnected) return null;
    const r = el.getBoundingClientRect();
    if (r.width < 30 || r.height < 30 || r.right < 0 || r.bottom < 0 || r.left > innerWidth || r.top > innerHeight) return null;
    return r;
  };
  const sourceFor = (id, el) => {
    if (el && el.matches('.work')) return $('.work__frame', el);
    if (el && el.matches('[data-open]')) return $('img', el) || el;
    if (corr.active) return $('.work__frame', corr.els[BY_ID[id].index]);
    return null;
  };
  function openFocus(id, fromEl, returnTo) {
    if (!BY_ID[id]) return;
    if (!focus.hidden) { switchFocus(id); return; }
    fillFocus(id);
    sourceEl = sourceFor(id, fromEl); sourceId = id;
    const srcRect = visibleRect(sourceEl);
    focus.hidden = false;
    pushLayer(focus, closeFocus, returnTo || fromEl);
    $('.close-btn', focus).focus({ preventScroll: true });
    if (!hasGsap() || reduceMQ.matches) return;
    const tgt = F.frame.getBoundingClientRect();
    const tl = gsap.timeline();
    tl.fromTo('.focus__veil', { opacity: 0 }, { opacity: 1, duration: .55, ease: 'power2.out' }, 0);
    if (srcRect && tgt.width) {
      const s = Math.sqrt((srcRect.width / tgt.width) * (srcRect.height / tgt.height));
      const dx = (srcRect.left + srcRect.width / 2) - (tgt.left + tgt.width / 2);
      const dy = (srcRect.top + srcRect.height / 2) - (tgt.top + tgt.height / 2);
      const side = fromEl && fromEl.matches('.work') ? (BY_ID[id].index % 2 === 0 ? 1 : -1) : 0;
      tl.fromTo(F.frame, { x: dx, y: dy, scale: s, rotationY: side * 38, transformPerspective: 1400 },
        { x: 0, y: 0, scale: 1, rotationY: 0, duration: 1.05, ease: 'expo.inOut' }, 0);
    } else {
      tl.fromTo(F.frame, { scale: .92, opacity: 0 }, { scale: 1, opacity: 1, duration: .8, ease: 'power3.out' }, .1);
    }
    tl.fromTo('.focus__light', { opacity: 0 }, { opacity: 1, duration: 1.2 }, .45)
      .fromTo(F.info.children, { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: .7, stagger: .05, ease: 'power3.out' }, .5)
      .fromTo('.focus__nav, .focus .close-btn', { opacity: 0 }, { opacity: 1, duration: .5 }, .7);
  }
  function switchFocus(id) {
    if (!hasGsap() || reduceMQ.matches) { fillFocus(id); return; }
    gsap.timeline()
      .to([F.frame, F.info], { opacity: 0, y: 10, duration: .25, ease: 'power2.in' })
      .add(() => fillFocus(id))
      .to([F.frame, F.info], { opacity: 1, y: 0, duration: .45, ease: 'power3.out' });
  }
  function closeFocus() {
    const l = popLayer(focus);
    const done = () => {
      focus.hidden = true;
      if (hasGsap()) gsap.set([F.frame, F.info, '.focus__veil', '.focus__light', '.focus__nav', '.focus .close-btn', F.info.children], { clearProps: 'all' });
      const back = l && l.returnTo;
      if (back && back.isConnected && back.getAttribute('tabindex') !== '-1') back.focus({ preventScroll: true });
      else { const v = $('[data-view-current]'); if (corr.active && v) v.focus({ preventScroll: true }); }
    };
    if (!hasGsap() || reduceMQ.matches) { done(); return; }
    const el = corr.active ? $('.work__frame', corr.els[cur.index]) : (cur.id === sourceId ? sourceEl : null);
    const r = visibleRect(el);
    const tgt = F.frame.getBoundingClientRect();
    const tl = gsap.timeline({ onComplete: done });
    tl.to([F.info, '.focus__nav', '.focus .close-btn', '.focus__light'], { opacity: 0, duration: .25 }, 0);
    if (r && tgt.width) {
      const s = Math.sqrt((r.width / tgt.width) * (r.height / tgt.height));
      tl.to(F.frame, { x: (r.left + r.width / 2) - (tgt.left + tgt.width / 2), y: (r.top + r.height / 2) - (tgt.top + tgt.height / 2), scale: s, duration: .8, ease: 'expo.inOut' }, 0)
        .to(F.frame, { opacity: 0, duration: .2 }, .62);
    } else {
      tl.to(F.frame, { scale: .94, opacity: 0, duration: .45, ease: 'power2.in' }, 0);
    }
    tl.to('.focus__veil', { opacity: 0, duration: .5 }, .3);
  }
  $$('[data-focus-close]').forEach((b) => b.addEventListener('click', closeFocus));
  $('[data-focus-prev]').addEventListener('click', () => switchFocus(ARTWORKS[(cur.index - 1 + N) % N].id));
  $('[data-focus-next]').addEventListener('click', () => switchFocus(ARTWORKS[(cur.index + 1) % N].id));
  focus.addEventListener('keydown', (e) => {
    if (e.target.closest('input, textarea')) return;
    if (e.key === 'ArrowRight') switchFocus(ARTWORKS[(cur.index + 1) % N].id);
    if (e.key === 'ArrowLeft') switchFocus(ARTWORKS[(cur.index - 1 + N) % N].id);
  });
  F.minus.addEventListener('click', () => { qty--; syncBuy(); });
  F.plus.addEventListener('click', () => { qty++; syncBuy(); });
  F.add.addEventListener('click', () => {
    const m = maxQty(cur.id); if (m <= 0) return;
    const n = Math.min(qty, m);
    setQty(cur.id, inCart(cur.id) + n);
    bumpCount();
    F.note.textContent = `Added ${n} × ${cur.title} to your cart.`;
    syncBuy();
    if (maxQty(cur.id) <= 0) F.note.textContent = cur.stock === 1 ? 'Added. This original is now in your cart.' : `Added. All ${cur.stock} available pieces are now in your cart.`;
  });
  F.buy.addEventListener('click', () => {
    const m = maxQty(cur.id);
    if (m > 0) setQty(cur.id, inCart(cur.id) + Math.min(qty, m));
    closeFocusInstant();
    openCheckout($('[data-open-cart]'));
  });
  function closeFocusInstant() {
    popLayer(focus); focus.hidden = true;
    if (hasGsap()) gsap.set([F.frame, F.info, '.focus__veil', '.focus__light', '.focus__nav', '.focus .close-btn', F.info.children], { clearProps: 'all' });
  }

  // Any [data-open] opens the focus view
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-open]');
    if (!t) return;
    const id = t.getAttribute('data-open');
    if (t.hasAttribute('data-from-index')) { closeIndex(false); openFocus(id, null, $('[data-open-index]')); return; }
    openFocus(id, t, t);
  });

  /* ---------------- Cart drawer ---------------- */
  const cartEl = $('[data-cart]');
  const C = { list: $('[data-cart-list]'), empty: $('[data-cart-empty]'), foot: $('[data-cart-foot]'), sub: $('[data-cart-subtotal]'), status: $('[data-cart-status]') };
  const countEls = $$('[data-cart-count]');
  function bumpCount() { countEls.forEach((c) => { c.classList.add('is-bump'); setTimeout(() => c.classList.remove('is-bump'), 260); }); }
  function renderCart() {
    const n = cartCount();
    countEls.forEach((c) => { c.textContent = n; c.setAttribute('aria-label', `${n} ${n === 1 ? 'item' : 'items'}`); });
    const ids = Object.keys(cart);
    C.empty.hidden = ids.length > 0;
    C.foot.hidden = ids.length === 0;
    C.sub.textContent = money.format(subtotal());
    C.list.innerHTML = ids.map((id) => {
      const a = BY_ID[id], q = cart[id];
      return `<li class="citem" data-id="${id}">
        <span class="citem__img"><img src="${src(id)}" alt="" loading="lazy"></span>
        <div>
          <b>${a.title}</b>
          <span class="citem__meta">${a.medium}, ${a.w} × ${a.h} cm · ${money.format(a.price)} each</span>
          <div class="citem__row">
            <div class="qty" role="group" aria-label="Quantity of ${a.title}">
              <button type="button" data-c-minus aria-label="Decrease quantity of ${a.title}" ${q <= 1 ? 'disabled' : ''}>−</button>
              <output>${q}</output>
              <button type="button" data-c-plus aria-label="Increase quantity of ${a.title}" ${q >= a.stock ? 'disabled' : ''}>+</button>
            </div>
            <button class="citem__remove" type="button" data-c-remove>Remove</button>
            <span class="citem__price">${money.format(a.price * q)}</span>
          </div>
          ${q >= a.stock ? `<span class="citem__meta">${a.stock === 1 ? 'Original, only 1 available' : `Maximum available: ${a.stock}`}</span>` : ''}
        </div>
      </li>`;
    }).join('');
    if (cur && !focus.hidden) syncBuy();
  }
  C.list.addEventListener('click', (e) => {
    const li = e.target.closest('.citem'); if (!li) return;
    const id = li.dataset.id, a = BY_ID[id];
    let msg = '';
    if (e.target.closest('[data-c-minus]')) { setQty(id, inCart(id) - 1); msg = `${a.title}: quantity ${inCart(id)}.`; }
    else if (e.target.closest('[data-c-plus]')) { setQty(id, inCart(id) + 1); msg = `${a.title}: quantity ${inCart(id)}.`; }
    else if (e.target.closest('[data-c-remove]')) { setQty(id, 0); msg = `${a.title} removed from your cart.`; }
    else return;
    C.status.textContent = msg;
    const again = $(`.citem[data-id="${id}"] ${e.target.closest('[data-c-minus]') ? '[data-c-minus]' : '[data-c-plus]'}`, C.list);
    if (again && !again.disabled) again.focus(); else $('.close-btn', cartEl).focus();
  });
  function openCart(trigger) {
    renderCart();
    cartEl.hidden = false;
    pushLayer(cartEl, closeCart, trigger);
    $('.close-btn', cartEl).focus();
    if (hasGsap() && !reduceMQ.matches) gsap.fromTo($('.sheet__panel', cartEl), { xPercent: 100 }, { xPercent: 0, duration: .5, ease: 'power3.out' });
  }
  function closeCart(restore = true) {
    const l = popLayer(cartEl); cartEl.hidden = true;
    if (restore && l && l.returnTo && l.returnTo.isConnected) l.returnTo.focus({ preventScroll: true });
  }
  $$('[data-open-cart]').forEach((b) => b.addEventListener('click', () => openCart(b)));
  $$('[data-cart-close]').forEach((b) => b.addEventListener('click', () => closeCart()));
  $('[data-checkout]').addEventListener('click', () => { const back = layers[0] && layers[0].returnTo; closeCart(false); openCheckout(back); });

  /* ---------------- Checkout request ---------------- */
  const co = $('[data-checkout-sheet]');
  const form = $('[data-form]');
  const handoff = $('[data-handoff]');
  const H = { text: $('[data-handoff-text]'), wa: $('[data-wa]'), mail: $('[data-mail]'), note: $('[data-config-note]'), status: $('[data-handoff-status]') };
  function renderSummary() {
    $('[data-summary-list]').innerHTML = Object.entries(cart).map(([id, q]) => {
      const a = BY_ID[id];
      return `<li><img src="${src(id)}" alt=""><span><b>${a.title}</b>${q} × ${money.format(a.price)}</span><span>${money.format(a.price * q)}</span></li>`;
    }).join('') || '<li>Your cart is empty.</li>';
    $('[data-summary-subtotal]').textContent = money.format(subtotal());
  }
  function openCheckout(trigger) {
    if (!cartCount()) { openCart(trigger); return; }
    renderSummary();
    form.hidden = false; handoff.hidden = true; H.status.textContent = '';
    co.hidden = false;
    pushLayer(co, closeCheckout, trigger);
    $('#f-name').focus();
  }
  function closeCheckout() {
    const l = popLayer(co); co.hidden = true;
    if (l && l.returnTo && l.returnTo.isConnected) l.returnTo.focus({ preventScroll: true });
  }
  $$('[data-checkout-close]').forEach((b) => b.addEventListener('click', closeCheckout));
  const val = (n) => (form.elements[n].value || '').trim();
  const RULES = {
    name: (v) => (v.length >= 2 ? '' : 'Please enter your full name.'),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Please enter a valid email address.'),
    phone: (v) => (v.replace(/\D/g, '').length >= 7 ? '' : 'Please enter a phone number with at least 7 digits.'),
    address: (v) => (v.length >= 4 ? '' : 'Please enter a delivery address.'),
    city: (v) => (v ? '' : 'Please enter your city.'),
    country: (v) => (v ? '' : 'Please enter your country.')
  };
  function validate() {
    let first = null;
    Object.entries(RULES).forEach(([n, rule]) => {
      const msg = rule(val(n)); const input = form.elements[n]; const err = $(`#f-${n}-err`);
      err.textContent = msg;
      if (msg) { input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', `f-${n}-err`); first = first || input; }
      else { input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby'); }
    });
    if (first) first.focus();
    return !first;
  }
  function buildOrder() {
    return {
      gallery: CONFIG.galleryName,
      items: Object.entries(cart).map(([id, q]) => ({ id, title: BY_ID[id].title, unitPrice: BY_ID[id].price, quantity: q, lineTotal: BY_ID[id].price * q })),
      currency: CONFIG.currency, subtotal: subtotal(),
      customer: { name: val('name'), email: val('email'), phone: val('phone'), address: val('address'), city: val('city'), country: val('country') },
      notes: val('notes')
    };
  }
  function buildMessage(o) {
    const L = [`Order request: ${CONFIG.galleryName}`, '', '*Artworks*'];
    o.items.forEach((it, i) => {
      const a = BY_ID[it.id];
      L.push(`${i + 1}. ${a.title} (${a.year}), ${a.medium}, ${a.w} × ${a.h} cm`);
      L.push(`   ${it.quantity} × ${money.format(it.unitPrice)} = ${money.format(it.lineTotal)}`);
    });
    L.push('', `Subtotal: ${money.format(o.subtotal)} (artwork only; delivery to be confirmed)`, '', '*My details*');
    L.push(`Name: ${o.customer.name}`, `Email: ${o.customer.email}`, `Phone: ${o.customer.phone}`, `Delivery address: ${o.customer.address}, ${o.customer.city}, ${o.customer.country}`);
    if (o.notes) L.push(`Notes: ${o.notes}`);
    L.push('', 'I understand this is an order request, not a payment. Please contact me to confirm availability, payment and delivery.');
    return L.join('\n');
  }
  const waUrl = (t) => `https://wa.me/${(CONFIG.whatsappNumber || '').replace(/\D/g, '')}?text=${encodeURIComponent(t)}`;
  const mailUrl = (t) => `mailto:${CONFIG.email}?subject=${encodeURIComponent(`Order request from ${val('name')}`)}&body=${encodeURIComponent(t)}`;
  function refreshLinks() { H.wa.href = waUrl(H.text.value); H.mail.href = mailUrl(H.text.value); }
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validate()) return;
    const order = buildOrder();
    if (CONFIG.checkoutEndpoint) {
      try {
        const res = await fetch(CONFIG.checkoutEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(order) });
        if (res.ok) { H.status.textContent = 'The studio has received your request and will contact you to confirm.'; }
      } catch (_) { /* fall back to the message handoff below */ }
    }
    H.text.value = buildMessage(order);
    refreshLinks();
    const notes = [];
    if (!CONFIG.whatsappNumber) notes.push('Demo: no studio WhatsApp number is configured yet, so WhatsApp will ask you to choose a chat.');
    if (CONFIG.emailIsPlaceholder) notes.push(`Demo: ${CONFIG.email} is a placeholder address and cannot receive mail.`);
    H.note.textContent = notes.join(' ');
    form.hidden = true; handoff.hidden = false;
    H.text.focus();
  });
  H.text.addEventListener('input', refreshLinks);
  H.wa.addEventListener('click', () => { H.status.textContent = 'WhatsApp opened in a new tab. The studio receives your request only after you press send there.'; });
  H.mail.addEventListener('click', () => { H.status.textContent = 'Your email app should open with the request. It is sent only when you press send.'; });
  $('[data-edit]').addEventListener('click', () => { handoff.hidden = true; form.hidden = false; $('#f-name').focus(); });

  renderCart();
})();

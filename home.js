/* Kelter home page: the shelf, the Kards and the rabbit hole. The magnets load on their own when you reach them. */
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const $ = (s, r = document) => r.querySelector(s);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const SAY = JSON.parse($('#words').textContent), RTL = document.documentElement.dir === 'rtl'; // the page's own words, in its own language

/* ------------------------------------------------------------------ the shelf
   Four icons on a line. Tip it and they slide to the low end; let go and
   everything finds its place again. */
(function shelf() {
  const hero = $('.hero'), rack = $('.rack'), vial = $('.vial'), bubble = $('.bubble'), reading = $('.reading');
  if (!hero) return;
  const tiles = [...rack.querySelectorAll('a')].map((a, n) => ({ a, n, el: $('.tile', a), at: 0, x: 0, v: 0, y: 0, vy: 0, lean: 0, lv: 0, wait: 0 }));
  if (RTL) tiles.reverse(); // kept left to right, whichever way the page reads
  const MAX = 12, LOW = RTL ? 1 : -1, touch = matchMedia('(pointer: coarse)').matches;
  let W = 1, S = 1, tilt = 0, spin = 0, goal = 0, bub = 0, bv = 0;
  let running = false, last = 0, visible = true, holding = null, phone = false, opening = 0, said = '';

  const measure = () => {
    const w = rack.clientWidth, k = w / W; W = w; S = tiles[0].el.offsetWidth;
    for (const t of tiles) { t.at = parseFloat(getComputedStyle(t.a).getPropertyValue('--at')); if (RTL) t.at = 1 - t.at; t.x = t.placed ? t.x * k : (t.placed = true, t.at * W); }
  };
  const paint = () => {
    hero.style.setProperty('--tilt', tilt.toFixed(3) + 'deg');
    hero.style.setProperty('--word', (tilt * LOW > 0 ? LOW * Math.min(Math.abs(tilt), 6.2) : tilt * .2).toFixed(3) + 'deg'); // the headline follows until it leans on the line above, and never onto the text below
    for (const t of tiles) {
      t.el.style.setProperty('--dx', (t.x - t.at * W).toFixed(2) + 'px');
      t.el.style.setProperty('--dy', (-t.y).toFixed(2) + 'px');
      t.el.style.setProperty('--lean', t.lean.toFixed(2) + 'deg');
    }
    bubble.style.setProperty('--bubble', bub.toFixed(2) + 'px');
    const home = tiles.every(t => Math.abs(t.x - t.at * W) < 3);
    const now = Math.abs(tilt) > 1 || !home ? SAY.level.out : opening ? '' : invite();
    if (now && now !== said) reading.textContent = said = now;
    vial.setAttribute('aria-valuenow', Math.round(tilt));
    vial.setAttribute('aria-valuetext', Math.abs(tilt) < 1 ? SAY.level.flat : SAY.level[tilt < 0 ? 'left' : 'right'].replace('{n}', Math.abs(Math.round(tilt))));
  };
  let canFeel = touch && !calm.matches && 'DeviceOrientationEvent' in window;
  const invite = () => phone ? SAY.level.tilt : canFeel ? SAY.level.tap : SAY.level.tip;

  function step(h) {
    // the shelf itself: a springy beam that wants to be level
    const k = holding || phone ? 260 : 58, c = holding || phone ? 30 : 6.6;
    spin += ((goal - tilt) * k - spin * c) * h; tilt += spin * h;
    // the bubble runs to the high side, a little late
    const want = clamp(-tilt / MAX, -1, 1) * 54;
    bv += ((want - bub) * 120 - bv * 13) * h; bub += bv * h;
    const slope = Math.sin(tilt * Math.PI / 180), settling = !holding && !(phone && Math.abs(goal) > 1.5) && goal === 0 && Math.abs(tilt) < 2.4;
    for (const t of tiles) {
      if (t.wait > 0) { t.wait -= h; continue; }
      if (t.y > 0 || t.vy !== 0) { // still falling onto the shelf
        t.vy -= 3400 * h; t.y += t.vy * h;
        if (t.y <= 0) { t.y = 0; t.vy = t.vy < -190 ? -t.vy * .26 : 0; }
      }
      const before = t.v;
      if (holding && holding.tile === t) { t.v = clamp((holding.to - t.x) * 22, -4200, 4200); }
      else if (t.y < 4) {
        if (settling) t.v += ((t.at * W - t.x) * 34 - t.v * 9.5) * h;
        else if (Math.abs(tilt) > 1.2 || Math.abs(t.v) > 6) { t.v += slope * W * 8.2 * h; t.v *= Math.exp(-.7 * h); }
        else t.v *= Math.exp(-9 * h);
      }
      t.x += t.v * h;
      // lean back against the slide, like anything standing on a moving shelf
      const push = clamp(-(t.v - before) / Math.max(h, .001) * .0016, -9, 9);
      t.lv += ((push - t.lean) * 210 - t.lv * 17) * h; t.lean += t.lv * h;
    }
    // they bump into each other and the ends, and never pass
    const gap = S + Math.max(3, S * .05);
    for (let n = 0; n < 3; n++) {
      const a = tiles[0], z = tiles[3];
      if (a.x < S / 2) { a.x = S / 2; if (a.v < 0) a.v *= -.22; }
      if (z.x > W - S / 2) { z.x = W - S / 2; if (z.v > 0) z.v *= -.22; }
      for (let i = 0; i < 3; i++) {
        const l = tiles[i], r = tiles[i + 1], over = gap - (r.x - l.x);
        if (over > 0) {
          l.x -= over / 2; r.x += over / 2;
          if (l.v > r.v) { const m = (l.v + r.v) / 2, d = (l.v - r.v) / 2 * .3; l.v = m - d; r.v = m + d; }
        }
      }
    }
  }
  const quiet = () => !holding && !opening && Math.abs(goal - tilt) < .02 && Math.abs(spin) < .05 && Math.abs(bv) < .4 &&
    tiles.every(t => t.wait <= 0 && t.y === 0 && t.vy === 0 && Math.abs(t.v) < .8 && Math.abs(t.lean) < .05 && Math.abs(t.lv) < .4);
  function frame(now) {
    if (!running) return;
    let dt = Math.min(.04, (now - last) / 1000 || .016); last = now;
    if (opening && (opening -= dt) <= 0) { opening = 0; goal = 0; } // counted in shelf time, so a slow phone never rights the shelf before they land
    for (const n = Math.ceil(dt / .006), h = dt / n; dt > 1e-6; dt -= h) step(h);
    if (quiet()) {
      running = false;
      if (goal === 0) { tilt = spin = bub = bv = 0; for (const t of tiles) { t.x = t.at * W; t.v = t.lean = t.lv = 0; } }
    }
    paint();
    if (running) requestAnimationFrame(frame);
  }
  const wake = () => { if (!running && visible) { running = true; last = performance.now(); requestAnimationFrame(frame); } };

  measure();
  const root = document.documentElement;
  if (root.classList.contains('crooked') && !calm.matches) {
    // the opening: they land on a crooked shelf, slide, and it rights itself
    tilt = goal = 6 * LOW; bub = -27 * LOW; opening = 1.75;
    for (const t of tiles) { t.y = S * 1.5 + innerHeight * .16; t.wait = .1 + t.n * .085; }
    paint(); root.classList.remove('crooked'); wake();
  } else { root.classList.remove('crooked'); paint(); }

  // grab the ground and lift, or push an icon along
  const pivot = () => { const r = hero.querySelector('.shelf').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top }; };
  let moved = 0;
  hero.querySelector('.ground').addEventListener('pointerdown', e => {
    if (e.button || calm.matches) return;
    const link = e.target.closest('a'), tile = tiles.find(t => t.a === link && e.target.closest('.tile')), inVial = e.target.closest('.vial');
    if (link && !tile) return;
    const p = pivot(); moved = 0; opening = 0; if (!phone) goal = 0;
    holding = { id: e.pointerId, x0: e.clientX, y0: e.clientY, tile, to: tile ? tile.x : 0, tx: tile ? tile.x : 0, from: tilt, mouse: e.pointerType === 'mouse' && !inVial, a0: Math.atan2(e.clientY - p.y, e.clientX - p.x), side: e.clientX < p.x ? -1 : 1, vial: !!inVial };
    hero.classList.add('held'); wake();
  });
  addEventListener('pointermove', e => {
    if (!holding || e.pointerId !== holding.id) return;
    const dx = e.clientX - holding.x0, dy = e.clientY - holding.y0; moved = Math.max(moved, Math.hypot(dx, dy));
    if (holding.tile) holding.to = clamp(holding.tx + dx, S / 2, W - S / 2);
    else if (holding.mouse) goal = clamp(holding.from + Math.atan2(dy * holding.side, Math.max(170, Math.abs(holding.x0 - pivot().x))) * 57.3, -MAX, MAX);
    else goal = clamp(holding.from + dx / (holding.vial ? 5.5 : W / 26), -MAX, MAX);
    wake();
  });
  const drop = e => {
    if (!holding || (e && e.pointerId !== holding.id)) return;
    holding = null; hero.classList.remove('held'); if (!phone) goal = 0; wake();
  };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  rack.addEventListener('click', e => { if (moved > 7) { e.preventDefault(); moved = 0; } });
  rack.addEventListener('dragstart', e => e.preventDefault());
  hero.querySelector('.ground').addEventListener('mousedown', e => e.preventDefault()); // no text selection, no runaway scrolling

  vial.addEventListener('keydown', e => {
    const by = { ArrowLeft: -2, ArrowDown: -2, ArrowRight: 2, ArrowUp: 2 }[e.key];
    if (by) goal = clamp(goal + by, -MAX, MAX); else if (e.key === 'Home' || e.key === 'Escape') goal = 0; else return;
    e.preventDefault(); if (calm.matches) { tilt = goal; bub = -tilt / MAX * 54; paint(); } else wake();
  });
  vial.addEventListener('blur', () => { if (!phone) { goal = 0; if (calm.matches) { tilt = bub = 0; paint(); } else wake(); } });

  // on a phone, a tap on the level lets the phone be the level
  let feeling = false;
  vial.addEventListener('click', () => { if (moved < 7) feel(); });
  async function feel() {
    if (!canFeel) return;
    if (feeling) { feeling = phone = false; removeEventListener('deviceorientation', lean); goal = 0; wake(); return; }
    try { if (typeof DeviceOrientationEvent.requestPermission === 'function' && await DeviceOrientationEvent.requestPermission() !== 'granted') return cannot(); } catch { return cannot(); }
    feeling = true; addEventListener('deviceorientation', lean);
    setTimeout(() => { if (feeling && !phone) { removeEventListener('deviceorientation', lean); feeling = false; cannot(); } }, 1500); // said yes, but nothing came
  }
  const cannot = () => { canFeel = false; paint(); }; // back to tipping it by hand, and the label says so
  function lean(e) {
    if (e.gamma == null) return;
    const turned = screen.orientation?.angle ?? window.orientation ?? 0, g = turned === 90 ? e.beta : turned === 270 || turned === -90 ? -e.beta : turned === 180 ? -e.gamma : e.gamma;
    phone = true; if (Math.abs(g) > 60) return;
    goal = Math.abs(g) < 1.4 ? 0 : clamp(g * .7, -MAX, MAX); wake();
  }

  addEventListener('resize', () => { measure(); paint(); wake(); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); else running = false; }).observe(hero);
})();

/* ------------------------------------------------------------------ the Kards
   One page of a lecture and the Kards the app made from it. Each highlighted line lifts off the
   page as its Kard. "Not yet" comes round again, as it does in the app. */
(function kards() {
  const desk = $('#desk'), pack = $('.pack'), card = $('#kcard'); if (!card) return;
  const T = SAY.kard, DECK = T.deck, side = RTL ? -1 : 1;
  const lines = DECK.map((_, k) => $(`.sheet mark[data-k="${k}"]`, desk));
  const all = () => [T.first, ...DECK.keys()].filter((k, i, a) => a.indexOf(k) === i);
  let queue = all(), got = new Set(), busy = false;
  const h = (tag, cls, ...kids) => { const n = document.createElement(tag); if (cls) n.className = cls; n.append(...kids); return n; };
  const button = (cls, text, fn) => { const b = h('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const rich = (tag, cls, s) => h(tag, cls, ...s.replace(' — ', ' — ').split(/(\*\*.+?\*\*|H₀)/).map(t => t === 'H₀' ? h('span', '', 'H', h('sub', '', '0')) : t.startsWith('**') ? h('mark', '', t.slice(2, -2)) : t));
  const count = () => h('p', 'count', h('span', '', T.count.replace('{n}', got.size + 1).replace('{m}', DECK.length)), h('span', '', T.page));
  const title = s => { const q = rich('p', 'q', s); q.id = 'kq'; return q; };
  card.setAttribute('role', 'group'); card.setAttribute('aria-labelledby', 'kq');

  function put(kids, focus) {
    card.replaceChildren(...kids); lines.forEach((m, k) => { m.classList.toggle('on', queue[0] === k); m.classList.toggle('got', got.has(k)); m.setAttribute('aria-current', queue[0] === k); });
    if (focus) focus.focus({ preventScroll: true });
    pack.style.setProperty('--high', card.offsetHeight + 'px'); // a tall answer moves up a little, so its buttons stay on the screen
  }
  function front(focus) {
    const b = button('show', T.show, back); put([count(), title(DECK[queue[0]].q), h('div', 'mark'), h('div', 'rate', b)], focus && b);
  }
  function back() {
    const { q, a } = DECK[queue[0]], good = button('good', T.good, () => next(true));
    const ans = h('div', a.length > 2 || a.join('').length > 110 ? 'answer list' : 'answer', h('p', 'seam', T.answer), ...a.map(l => h('p', 'line', rich('span', '', l))));
    put([count(), title(q), h('div', 'mark'), ans, h('div', 'rate', button('again', T.again, () => next(false)), good)], good); show();
    if (!calm.matches) ans.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'ease-out' });
  }
  function deal() { // off the page, from its own line
    if (calm.matches) return;
    const from = lines[queue[0]].getBoundingClientRect(), to = card.getBoundingClientRect(), mid = r => [r.left + r.width / 2, r.top + r.height / 2], [x, y] = mid(from), [X, Y] = mid(to);
    card.animate([{ transform: `translate(${x - X}px, ${y - Y}px) scale(${Math.min(.8, from.width / to.width)}, ${Math.min(.5, from.height / to.height)})`, opacity: 0 }, { opacity: 1, offset: .22 }, { transform: 'none', opacity: 1 }], { duration: 560, easing: 'cubic-bezier(.22, .9, .24, 1)' });
  }
  function pick(k) {
    if (busy) return; desk.classList.remove('done');
    got.delete(k); queue = [k, ...queue.filter(i => i !== k)]; front(true); deal(); show();
  }
  function show() { // on a phone the Kard sits under the page, so bring it up; beside the page it's already in view
    if (getComputedStyle(pack).position !== 'sticky') pack.scrollIntoView({ block: pack.offsetHeight > innerHeight - 40 ? 'start' : 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
  }
  async function next(ok) {
    if (busy) return; busy = true;
    const k = queue.shift(); if (ok) got.add(k); else queue.push(k);
    if (!calm.matches) await card.animate(ok
      ? [{ transform: 'none' }, { transform: `translate(${118 * side}%, -12%) rotate(${16 * side}deg)`, opacity: 0 }]
      : [{ transform: 'none', zIndex: 1 }, { transform: `translate(${-34 * side}%, 3%) rotate(${-11 * side}deg)`, opacity: 1, offset: .55 }, { transform: `translate(${-3 * side}%, 1%) rotate(${-5 * side}deg) scale(.97)`, opacity: 0 }],
      { duration: ok ? 340 : 480, easing: 'cubic-bezier(.4,0,.7,.4)' }).finished;
    if (queue.length) { front(true); deal(); } else end();
    busy = false;
  }
  function end() {
    const again = button('show', T.over, () => { queue = all(); got.clear(); desk.classList.remove('done'); front(true); deal(); });
    put([h('div', 'end', title(T.done), h('div', 'mark'), h('p', '', T.more)), h('div', 'rate', again)], again);
    desk.classList.add('done'); // every line is a Kard now, so the page straightens
    if (!calm.matches) card.animate([{ transform: `rotate(${-3.4 * side}deg) scale(.985)` }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,1.4,.5,1)' });
  }
  lines.forEach((m, k) => {
    m.setAttribute('role', 'button'); m.tabIndex = 0; m.addEventListener('click', () => pick(k));
    m.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(k); } });
  });
  front();
  if (!calm.matches) { // the highlighter waits until you reach the page
    desk.classList.add('fresh');
    new IntersectionObserver((es, o) => {
      if (!es[0].isIntersecting) return; o.disconnect();
      const inOrder = [...desk.querySelectorAll('.sheet mark')]; inOrder.forEach((m, i) => { m.style.transitionDelay = `${.15 + i * .13}s`; });
      desk.classList.remove('fresh'); setTimeout(() => inOrder.forEach(m => { m.style.transitionDelay = ''; }), 1800);
    }, { threshold: .3 }).observe($('.paper', desk));
  }
})();

/* ------------------------------------------------------------- the rabbit hole
   Five real stories from the app. Each question leads to the next. */
(function rabbitHole() {
  const world = $('#interesting-ish'), dig = $('#dig'); if (!dig) return;
  const story = $('.story', dig), ears = $('.ears', dig), depth = $('.depth', dig), STORE = 'https://apps.apple.com/app/id6829225821';
  const TRAIL = [
    { img: 'story-shark', size: [1120, 533], alt: 'A Greenland shark in dark water', title: 'A Shark Dated by the Carbon in Its Eye', text: 'The Greenland shark has no growth bands to count. Ageing one meant reading the carbon in a lens formed before birth, and accepting a 240\u2011year range.', ask: 'Is there an animal with no lifespan to measure at all?' },
    { img: 'story-jellyfish', size: [720, 343], alt: 'A tiny jellyfish, glowing against black', title: 'A Jellyfish That Can Go Back to Being a Baby', text: 'Turritopsis dohrnii answers injury or starvation by reverting to an earlier life stage, with no known limit on repeats.', ask: 'What else refuses to obey the instructions in its own genome?' },
    { img: 'story-octopus', size: [1020, 486], alt: 'An octopus on the sea floor', title: 'Octopuses Rewrite Their Proteins in Cold Water', text: 'Cephalopods recode most of their nervous-system messages after transcription, and pay for it with a genome that cannot drift.', ask: 'How often does an extra capacity turn out to be used?' },
    { img: 'story-eye', size: [1059, 504], alt: 'A disc split down the middle, both halves the same yellow', title: 'The Search for a Fourth Kind of Colour Vision Found One Woman', text: 'About one woman in eight carries genes for a fourth cone class. Exactly one has been shown to use it.', ask: 'Where is the real ceiling on colour, the eye or the word?' },
    { img: 'story-homer', size: [1059, 504], alt: 'A pale sun over a flat sea, drawn in lines', title: 'Homer Never Calls the Sea Blue', text: 'Homer’s Greek has no plain word for blue, and nobody has shown the Greeks could not see it.' },
  ];
  let at = 0, busy = false;
  const base = $('img', story).getAttribute('src').replace('story-shark.webp', '');
  const down = '<svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 4v17M6 14.5l7 7 7-7"/></svg>';
  const load = i => { if (TRAIL[i]) new Image().src = base + TRAIL[i].img + '.webp'; };

  function show(focus) {
    const s = TRAIL[at], img = $('img', story), words = $('.words', story);
    if (at || focus) { img.src = base + s.img + '.webp'; [img.width, img.height] = s.size; img.alt = s.alt; $('h3', words).textContent = s.title; $('p', words).textContent = s.text; }
    $('.ask', words)?.remove();
    const go = document.createElement(s.ask ? 'button' : 'a'); go.className = 'ask';
    if (s.ask) { go.type = 'button'; go.innerHTML = '<span></span>' + down; go.firstChild.textContent = s.ask; go.addEventListener('click', () => move(at + 1)); }
    else { go.href = STORE; go.textContent = SAY.hole.more; go.lang = document.documentElement.lang; go.dir = document.documentElement.dir; }
    words.append(go); if (focus) go.focus({ preventScroll: true });
    if (at === 0) depth.textContent = focus ? SAY.hole.back : SAY.hole.start;
    else {
      depth.textContent = SAY.hole.down[at];
      const up = document.createElement('button'); up.type = 'button'; up.textContent = SAY.hole.up; up.addEventListener('click', () => move(0)); depth.append(' ', up);
    }
  }
  async function move(to) {
    if (busy) return; busy = true;
    const deeper = to > at, fall = deeper ? 'translateY(112%)' : 'translateY(-14%)';
    ears.classList.remove('up'); ears.classList.add('duck');
    if (!calm.matches) await story.animate([{ transform: 'none', opacity: 1 }, { transform: fall, opacity: deeper ? 1 : 0 }], { duration: deeper ? 430 : 260, easing: 'cubic-bezier(.55,0,.9,.5)', fill: 'forwards' }).finished;
    at = to; world.dataset.depth = at; show(true); load(at + 1);
    const pic = $('img', story); try { await Promise.race([pic.decode(), new Promise(r => setTimeout(r, 900))]); } catch {}
    story.getAnimations().forEach(a => a.cancel());
    if (!calm.matches) story.animate([{ transform: 'translateY(108%)' }, { transform: 'none' }], { duration: 640, easing: 'cubic-bezier(.16,1,.3,1)' });
    setTimeout(() => { ears.classList.add('up'); ears.classList.remove('duck'); }, calm.matches ? 0 : 520);
    busy = false;
  }
  show(false);
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { load(1); o.disconnect(); } }, { rootMargin: '1200px' }).observe(dig);
})();

/* ------------------------------------------------------------- the settling edges
   Each section arrives a few degrees out and settles level. CSS does it where it can; this is for browsers that can't yet. */
(function edges() {
  if (calm.matches || CSS.supports('animation-timeline: view()')) return;
  const tips = [...document.querySelectorAll('.tips')]; let due = false;
  const set = () => { due = false; for (const s of tips) s.style.setProperty('--edge', clamp(1 - (innerHeight * .96 - s.getBoundingClientRect().top + innerWidth * .0325) / (innerHeight * .58), 0, 1).toFixed(3)); };
  const ask = () => { if (!due) { due = true; requestAnimationFrame(set); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); set();
})();

/* ------------------------------------------------------------- the magnets, later */
(function magnets() {
  const bowl = $('#bowl'); if (!bowl) return;
  addEventListener('load', () => setTimeout(() => import('./magnets.js'), 1200)); // fetched early and quietly, so the bowl is never empty when you get there
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); import('./magnets.js').then(m => m.play(bowl, calm.matches, SAY.magnet)); } }, { rootMargin: '900px' }).observe(bowl);
})();

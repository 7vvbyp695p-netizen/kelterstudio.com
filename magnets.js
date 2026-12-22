/* A small bowl of magnets for the Kelter home page.
   The characters are drawn by Magnet Drop's own drawing code; the physics is a light version made for this page. */
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const rotv = (x, y, t) => ({ x: x * Math.cos(t) - y * Math.sin(t), y: x * Math.sin(t) + y * Math.cos(t) });
const INK = '#3B2532', TIER = [0, 1, 1.18, 1.38, 1.62, 1.9, 2.2], NAME = ['', 'Pip', 'Bowie', 'Daisy', 'Stella', 'Tia', 'King'];
const NODES = [[-.47, -.18, .58], [.47, -.18, .58], [-.38, .32, .58], [.38, .32, .58], [0, .4, .52]];
const POLE = {
  N: { hi: '#FF93A8', base: '#F25A7A', lo: '#C0304F', edge: 'rgba(168,40,72,.42)', shade: 'rgba(130,20,58,.30)', cheek: '255,196,208', cap: 'rgba(255,255,255,.14)', seam: 'rgba(150,30,64,.30)' },
  S: { hi: '#93CBFF', base: '#4692EC', lo: '#245ABD', edge: 'rgba(30,72,160,.42)', shade: 'rgba(16,40,120,.30)', cheek: '255,160,190', cap: 'rgba(255,255,255,.16)', seam: 'rgba(24,60,140,.30)' },
};

export function play(root, calm, say) {
  const canvas = root.querySelector('canvas'), tally = root.querySelector('.tally'), ctx = canvas.getContext('2d');
  const PAD = 32, FOOT = 34; // room around the bowl for when it tips
  let W = 0, H = 0, R = 26, box = {}, vt = 0;

  /* ------------------------------------------------ drawing, from the game */
  const starPath = (x, y, ro, ri = ro * .46, n = 5, rot = -Math.PI / 2) => { ctx.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, rr = i % 2 ? ri : ro; i ? ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); };
  const heartPath = (x, y, s) => { ctx.beginPath(); ctx.moveTo(x, y + s * .42); ctx.bezierCurveTo(x - s * 1.05, y - s * .18, x - s * .52, y - s * .92, x, y - s * .38); ctx.bezierCurveTo(x + s * .52, y - s * .92, x + s * 1.05, y - s * .18, x, y + s * .42); ctx.closePath(); };
  function body(w, h) {
    const x = -w / 2, y = -h / 2, Rr = Math.min(w, h) * .34, nW = w * .3, nD = h * .34, nR = Math.min(nW * .45, nD * .45), tip = nW * .24, fR = Rr * 1.3;
    ctx.beginPath(); ctx.moveTo(x, y + Rr); ctx.quadraticCurveTo(x, y, x + Rr, y);
    ctx.lineTo(-nW / 2 - tip, y); ctx.quadraticCurveTo(-nW / 2, y, -nW / 2, y + tip); ctx.lineTo(-nW / 2, y + nD - nR); ctx.quadraticCurveTo(-nW / 2, y + nD, -nW / 2 + nR, y + nD);
    ctx.lineTo(nW / 2 - nR, y + nD); ctx.quadraticCurveTo(nW / 2, y + nD, nW / 2, y + nD - nR); ctx.lineTo(nW / 2, y + tip); ctx.quadraticCurveTo(nW / 2, y, nW / 2 + tip, y);
    ctx.lineTo(x + w - Rr, y); ctx.quadraticCurveTo(x + w, y, x + w, y + Rr); ctx.lineTo(x + w, y + h - fR); ctx.quadraticCurveTo(x + w, y + h, x + w - fR, y + h);
    ctx.lineTo(x + fR, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - fR); ctx.closePath();
  }
  function crown(cx, cy, s) {
    ctx.save(); ctx.translate(cx, cy);
    const g = ctx.createLinearGradient(0, -s * .45, 0, s * .4); g.addColorStop(0, '#FFE98A'); g.addColorStop(.55, '#FFC53D'); g.addColorStop(1, '#F29A1E');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-s * .52, s * .3); ctx.lineTo(-s * .6, -s * .2); ctx.lineTo(-s * .26, s * .03); ctx.lineTo(0, -s * .38); ctx.lineTo(s * .26, s * .03); ctx.lineTo(s * .6, -s * .2); ctx.lineTo(s * .52, s * .3); ctx.closePath(); ctx.fill();
    ctx.lineJoin = 'round'; ctx.lineWidth = 2; ctx.strokeStyle = '#E38B1C'; ctx.stroke();
    ctx.fillStyle = '#F6A623'; ctx.beginPath(); ctx.roundRect(-s * .54, s * .22, s * 1.08, s * .17, s * .07); ctx.fill();
    for (const [px, py, pr] of [[-s * .6, -s * .24, s * .075], [0, -s * .42, s * .085], [s * .6, -s * .24, s * .075]]) { ctx.fillStyle = '#FFE47A'; ctx.beginPath(); ctx.arc(px, py, pr, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#F2607E'; ctx.beginPath(); ctx.arc(0, s * .06, s * .085, 0, TAU); ctx.fill(); ctx.restore();
  }
  function accessory(tier, w, h, r) {
    const y0 = -h / 2, L = -w * .325, Rx = w * .325, s = Math.max(7, r * .36), lw = Math.max(1.2, s * .11);
    ctx.save(); ctx.lineJoin = ctx.lineCap = 'round';
    if (tier === 1) {
      ctx.translate(L, y0 + s * .08); ctx.rotate(-.16);
      ctx.strokeStyle = '#4A9A3A'; ctx.lineWidth = Math.max(1.6, s * .15); ctx.beginPath(); ctx.moveTo(0, s * .1); ctx.quadraticCurveTo(s * .12, -s * .42, 0, -s * .72); ctx.stroke();
      for (const [lx, ly, rx, ry, ro] of [[-s * .34, -s * .74, s * .4, s * .21, -.55], [s * .36, -s * .82, s * .44, s * .23, .5]]) {
        ctx.fillStyle = '#7ED257'; ctx.beginPath(); ctx.ellipse(lx, ly, rx, ry, ro, 0, TAU); ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = '#4A9A3A'; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(lx - rx * .25, ly - ry * .25, rx * .32, ry * .22, ro, 0, TAU); ctx.fill();
      }
    } else if (tier === 2) {
      ctx.translate(Rx, y0 + s * .06); ctx.rotate(.14);
      for (const sx of [-1, 1]) {
        ctx.fillStyle = '#F86FA3'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(sx * s * .35, -s * .62, sx * s * .98, -s * .42, sx * s * .82, 0); ctx.bezierCurveTo(sx * s * .98, s * .42, sx * s * .35, s * .56, 0, 0); ctx.fill();
        ctx.lineWidth = lw; ctx.strokeStyle = '#C93A72'; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(sx * s * .5, -s * .16, s * .09, 0, TAU); ctx.fill();
      }
      ctx.fillStyle = '#E8417E'; ctx.beginPath(); ctx.arc(0, 0, s * .2, 0, TAU); ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = '#C93A72'; ctx.stroke();
    } else if (tier === 3) {
      ctx.translate(L, y0 + s * .02); ctx.rotate(-.2);
      for (let i = 0; i < 7; i++) { ctx.save(); ctx.rotate(i * TAU / 7); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(0, -s * .42, s * .18, s * .3, 0, 0, TAU); ctx.fill(); ctx.lineWidth = lw * .8; ctx.strokeStyle = 'rgba(214,150,180,.75)'; ctx.stroke(); ctx.restore(); }
      ctx.fillStyle = '#FFCF3F'; ctx.beginPath(); ctx.arc(0, 0, s * .23, 0, TAU); ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = '#E99A1E'; ctx.stroke();
    } else if (tier === 4) {
      ctx.translate(Rx, y0 - s * .04); ctx.rotate(.22);
      ctx.fillStyle = '#FFC838'; starPath(0, 0, s * .62); ctx.fill(); ctx.lineWidth = lw * 1.1; ctx.strokeStyle = '#DE7F12'; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.ellipse(-s * .14, -s * .18, s * .09, s * .15, -.5, 0, TAU); ctx.fill();
    } else if (tier === 5) {
      ctx.translate(L * .92, y0 + s * .02); ctx.rotate(-.22);
      ctx.fillStyle = '#E6ECFA'; ctx.beginPath(); ctx.moveTo(-s * .78, s * .1); ctx.lineTo(-s * .62, -s * .3); ctx.lineTo(-s * .34, -s * .08); ctx.lineTo(0, -s * .62); ctx.lineTo(s * .34, -s * .08); ctx.lineTo(s * .62, -s * .3); ctx.lineTo(s * .78, s * .1); ctx.quadraticCurveTo(0, -s * .06, -s * .78, s * .1); ctx.fill();
      ctx.lineWidth = lw; ctx.strokeStyle = '#8E9BC6'; ctx.stroke(); ctx.fillStyle = '#FF5C9A'; ctx.beginPath(); ctx.arc(0, -s * .2, s * .14, 0, TAU); ctx.fill();
    } else if (tier >= 6) crown(0, y0 - r * .1, r * .95);
    ctx.restore();
  }
  function face(kind, w, h, r, pol, C, ang, gaze) {
    const ey = h * .165, ex = w * .168, er = Math.max(2.4, r * .131), line = Math.max(1.5, r * .07);
    let gx = 0, gy = 0; if (gaze) { const l = rotv(gaze.x, gaze.y, -ang); gx = clamp(l.x, -1, 1); gy = clamp(l.y, -1, 1); }
    ctx.strokeStyle = ctx.fillStyle = INK; ctx.lineWidth = line; ctx.lineCap = ctx.lineJoin = 'round';
    const open = (xx, k = 1) => {
      const rx = er * k * .92, ry = er * k * 1.1, cx = xx + gx * er * .3, cy = ey + gy * er * .22;
      ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx - rx * .3, cy - ry * .36, rx * .4, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(cx + rx * .34, cy + ry * .34, rx * .16, 0, TAU); ctx.fill();
    };
    const arc = (xx, happy) => { ctx.beginPath(); ctx.arc(xx, ey + (happy ? er * .2 : -er * .1), er * .92, happy ? Math.PI + .15 : .15, happy ? TAU - .15 : Math.PI - .15); ctx.stroke(); };
    const chev = (xx, d) => { ctx.beginPath(); ctx.moveTo(xx - d * er * .75, ey - er * .7); ctx.lineTo(xx + d * er * .55, ey); ctx.lineTo(xx - d * er * .75, ey + er * .7); ctx.stroke(); };
    if (kind === 'blink') { arc(-ex); arc(ex); }
    else if (kind === 'cheer') { arc(-ex, true); arc(ex, true); }
    else if (kind === 'wee') { chev(-ex, 1); chev(ex, -1); }
    else if (kind === 'love') for (const xx of [-ex, ex]) { const s = er * 1.32 * (1 + .08 * Math.sin(vt * 8)); ctx.fillStyle = '#E8174F'; heartPath(xx, ey + s * .05, s); ctx.fill(); ctx.lineWidth = line * .5; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.stroke(); }
    else { open(-ex, kind === 'surprised' ? 1.16 : 1); open(ex, kind === 'surprised' ? 1.16 : 1); }
    ctx.strokeStyle = ctx.fillStyle = INK; ctx.lineWidth = line;
    const my = ey + h * .1, mouth = (mw, mh) => { ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(-mw, my - mh * .2); ctx.quadraticCurveTo(0, my - mh * .42, mw, my - mh * .2); ctx.quadraticCurveTo(mw * .9, my + mh, 0, my + mh); ctx.quadraticCurveTo(-mw * .9, my + mh, -mw, my - mh * .2); ctx.fill(); ctx.fillStyle = '#F7899F'; ctx.beginPath(); ctx.ellipse(0, my + mh * .66, mw * .5, mh * .3, 0, 0, TAU); ctx.fill(); };
    if (kind === 'wee' || kind === 'cheer') mouth(w * .1, h * .12); else if (kind === 'love') mouth(w * .075, h * .085);
    else if (kind === 'surprised') { ctx.beginPath(); ctx.ellipse(0, my + h * .01, w * .06, h * .07, 0, 0, TAU); ctx.fill(); }
    else { ctx.beginPath(); ctx.arc(0, my, w * .07, .12, Math.PI - .12); ctx.stroke(); }
    ctx.fillStyle = kind === 'love' ? 'rgba(255,92,140,.75)' : `rgba(${C.cheek},.88)`; const bl = kind === 'love' ? 1.3 : 1;
    for (const xx of [-w * .262, w * .262]) { ctx.beginPath(); ctx.ellipse(xx, ey + h * .06, r * .13 * bl, r * .085 * bl, 0, 0, TAU); ctx.fill(); }
  }
  function magnet(x, y, tier, pol, ang, mood, gaze, k = 1, alpha = 1) {
    const r = R * TIER[tier] * 1.1 * k, w = r * 2.1, h = r * 1.78, C = POLE[pol], up = rotv(0, -1, -ang), li = rotv(-.42, -.91, -ang);
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.rotate(ang);
    let g = ctx.createLinearGradient(up.x * h * .55, up.y * h * .55, -up.x * h * .55, -up.y * h * .55); g.addColorStop(0, C.hi); g.addColorStop(.44, C.base); g.addColorStop(1, C.lo); ctx.fillStyle = g; body(w, h); ctx.fill();
    ctx.save(); body(w, h); ctx.clip();
    g = ctx.createLinearGradient(li.x * w * .5, li.y * h * .5, -li.x * w * .5, -li.y * h * .5); g.addColorStop(0, 'rgba(255,255,255,.2)'); g.addColorStop(.5, 'rgba(0,0,0,0)'); g.addColorStop(1, C.shade); ctx.fillStyle = g; ctx.fillRect(-w, -h, w * 2, h * 2);
    const cap = h * .17, sw = Math.max(1, r * .032); ctx.fillStyle = C.cap; ctx.fillRect(-w / 2, -h / 2, w, cap);
    ctx.lineWidth = sw; ctx.strokeStyle = C.seam; ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2 + cap); ctx.lineTo(-w * .15, -h / 2 + cap); ctx.moveTo(w * .15, -h / 2 + cap); ctx.lineTo(w / 2, -h / 2 + cap); ctx.stroke();
    g = ctx.createLinearGradient(up.x * h * .5, up.y * h * .5, -up.x * h * .5, -up.y * h * .5); g.addColorStop(0, 'rgba(255,255,255,.62)'); g.addColorStop(.26, 'rgba(255,255,255,0)'); ctx.lineWidth = Math.max(2.2, r * .12); ctx.strokeStyle = g; body(w, h); ctx.stroke();
    const gx = clamp(li.x * w * .62, -w * .33, w * .33), gy = clamp(li.y * h * .38, -h * .36, h * .3); g = ctx.createRadialGradient(gx, gy, 0, gx, gy, w * .2); g.addColorStop(0, 'rgba(255,255,255,.85)'); g.addColorStop(.35, 'rgba(255,255,255,.32)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(gx, gy, w * .2, h * .24, -ang, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.beginPath(); ctx.ellipse(gx - w * .02, gy - h * .04, Math.max(1.4, w * .034), Math.max(2, h * .07), -ang + .5, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.lineWidth = Math.max(1.5, r * .045); ctx.strokeStyle = C.edge; body(w, h); ctx.stroke();
    if (tier >= 6) { ctx.lineWidth = Math.max(2, r * .07); ctx.strokeStyle = 'rgba(255,200,60,.85)'; body(w, h); ctx.stroke(); }
    accessory(tier, w, h, r);
    const fs = Math.max(9, r * .46); ctx.font = `700 ${fs}px Magnet, ui-rounded, system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = C.edge; ctx.fillText(pol, 0, -h * .045 + Math.max(1, h * .018)); ctx.fillStyle = '#fff'; ctx.fillText(pol, 0, -h * .045);
    face(mood, w, h, r, pol, C, ang, gaze); ctx.restore();
  }

  /* ------------------------------------------------ the bowl */
  const all = [], bits = []; let next = { t: 1, p: 'N' }, aim = null, ready = 0, best = 0, open = 0, full = 0, drops = 0, seen = false, on = false, last = 0, still = 0, dirty = true;
  const rnd = (a, b) => a + Math.random() * (b - a);
  function size() {
    const d = Math.min(2, devicePixelRatio || 1), w = canvas.clientWidth, h = canvas.clientHeight; if (!w) return;
    const kx = W ? w / W : 1, ky = H ? h / H : 1; W = w; H = h; canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); ctx.setTransform(d, 0, 0, d, 0, 0);
    const w0 = W - PAD * 2; R = clamp(w0 * .058, 22, 33); const t = clamp(w0 * .05, 20, 28); box = { l: PAD + t + 2, r: W - PAD - t - 2, b: H - FOOT - t - 4, c: Math.min(64, w0 * .13), t, top: R * 3.6 };
    for (const m of all) { m.x *= kx; m.y *= ky; } dirty = true;
  }
  const make = (t, p, x, y, a = 0) => ({ t, p, x, y, a, vx: 0, vy: 0, w: 0, r: R * TIER[t], m: TIER[t] ** 2, age: 0, blink: rnd(1, 5), glad: 0, air: 1 });
  function pick() {
    // often enough, something that already has a match waiting
    const lonely = all.filter(m => m.t <= 3 && !m.gone), m = lonely[Math.floor(Math.random() * lonely.length)];
    next = m && Math.random() < .62 ? { t: Math.min(m.t, 2 + (Math.random() < .3)), p: m.p === 'N' ? 'S' : 'N' } : { t: Math.random() < .68 ? 1 : 2, p: Math.random() < .5 ? 'N' : 'S' };
  }
  function release(x) {
    if (vt < ready || open) return; const r = R * TIER[next.t]; const m = make(next.t, next.p, clamp(x, box.l + r * 1.1, box.r - r * 1.1), box.top * .42, rnd(-.12, .12));
    all.push(m); drops++; ready = vt + .42; pick(); wake();
  }
  function solve(h) {
    for (const m of all) { m.vy += 1500 * h; }
    // opposites pull, likes push, and only when they are close
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
      const a = all[i], b = all[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, gap = d - (a.r + b.r) * .92, reach = R * 2.1; if (gap > reach) continue;
      const near = 1 - Math.max(0, gap) / reach, twins = a.t === b.t, f = a.p !== b.p ? (twins ? 2600 : 420) * near * near : -260 * near * near, ux = dx / d, uy = dy / d;
      a.vx += ux * f * h / Math.sqrt(a.m); a.vy += uy * f * h / Math.sqrt(a.m); b.vx -= ux * f * h / Math.sqrt(b.m); b.vy -= uy * f * h / Math.sqrt(b.m);
      if (twins && a.p !== b.p && gap < R * .1 && a.age > .12 && b.age > .12) { a.kiss = b; }
    }
    for (const m of all) { m.vx *= Math.exp(-.35 * h); m.vy *= Math.exp(-.1 * h); m.w *= Math.exp(-1.1 * h); m.x += m.vx * h; m.y += m.vy * h; m.a += m.w * h; m.air = Math.min(1, m.air + h * 6); m.n = NODES.map(([x, y, r]) => { const v = rotv(x * m.r, y * m.r, m.a); return [v.x, v.y, r * m.r]; }); }
    for (let it = 0; it < 3; it++) {
      for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
        const a = all[i], b = all[j]; if (Math.hypot(b.x - a.x, b.y - a.y) > (a.r + b.r) * 1.12) continue;
        for (const p of a.n) for (const q of b.n) {
          const dx = b.x + q[0] - a.x - p[0], dy = b.y + q[1] - a.y - p[1], d = Math.hypot(dx, dy) || .01, over = p[2] + q[2] - d; if (over <= 0) continue;
          hit(a, b, dx / d, dy / d, over, p[0] + dx / d * p[2], p[1] + dy / d * p[2], q[0] - dx / d * q[2], q[1] - dy / d * q[2]);
        }
      }
      for (const m of all) for (const [nx, ny, r] of m.n) {
        const x = m.x + nx, y = m.y + ny; let ux = 0, uy = 0, over = 0;
        if (y > box.b - box.c && !open && (x < box.l + box.c || x > box.r - box.c)) {
          const cx = x < W / 2 ? box.l + box.c : box.r - box.c, dx = x - cx, dy = y - (box.b - box.c), d = Math.hypot(dx, dy); if (d + r > box.c && d > .01) { over = d + r - box.c; ux = -dx / d; uy = -dy / d; }
        } else if (y + r > box.b && !open) { over = y + r - box.b; uy = -1; }
        if (over > 0) wall(m, ux, uy, over, nx - ux * r, ny - uy * r);
        if (x - r < box.l) wall(m, 1, 0, box.l - x + r, nx - r, ny); else if (x + r > box.r) wall(m, -1, 0, x + r - box.r, nx + r, ny);
      }
    }
  }
  function hit(a, b, ux, uy, over, ax, ay, bx, by) {
    const Ia = 1 / (a.m * a.r * a.r * .5), Ib = 1 / (b.m * b.r * b.r * .5), ia = 1 / a.m, ib = 1 / b.m; a.air = b.air = 0;
    const push = Math.max(0, over - .4) * .32 / (ia + ib); a.x -= ux * push * ia; a.y -= uy * push * ia; b.x += ux * push * ib; b.y += uy * push * ib;
    const vx = b.vx - b.w * by - a.vx + a.w * ay, vy = b.vy + b.w * bx - a.vy - a.w * ax, vn = vx * ux + vy * uy; if (vn > 0) return;
    const ra = ax * uy - ay * ux, rb = bx * uy - by * ux, j = -(1 + (vn < -160 ? .12 : 0)) * vn / (ia + ib + ra * ra * Ia + rb * rb * Ib), tx = -uy, ty = ux, vtg = vx * tx + vy * ty, f = clamp(-vtg / (ia + ib + (ax * ax + ay * ay) * Ia + (bx * bx + by * by) * Ib), -j * .42, j * .42), px = ux * j + tx * f, py = uy * j + ty * f;
    a.vx -= px * ia; a.vy -= py * ia; a.w -= (ax * py - ay * px) * Ia; b.vx += px * ib; b.vy += py * ib; b.w += (bx * py - by * px) * Ib;
  }
  function wall(m, ux, uy, over, x, y) {
    const I = 1 / (m.m * m.r * m.r * .5), im = 1 / m.m; m.x += ux * over * .5; m.y += uy * over * .5; m.air = 0;
    const vx = m.vx - m.w * y, vy = m.vy + m.w * x, vn = vx * ux + vy * uy; if (vn > 0) return;
    const rn = x * uy - y * ux, j = -(1 + (vn < -160 ? .16 : 0)) * vn / (im + rn * rn * I), tx = -uy, ty = ux, f = clamp(-(vx * tx + vy * ty) / (im + (x * x + y * y) * I), -j * .5, j * .5), px = ux * j + tx * f, py = uy * j + ty * f;
    m.vx += px * im; m.vy += py * im; m.w += (x * py - y * px) * I;
  }
  function merge() {
    for (const a of all) {
      const b = a.kiss; a.kiss = null; if (!b || a.gone || b.gone || !all.includes(b)) continue; a.gone = b.gone = true;
      const t = Math.min(6, a.t + 1), m = make(t, Math.random() < .5 ? 'N' : 'S', (a.x + b.x) / 2, (a.y + b.y) / 2, (a.a + b.a) / 2); m.vx = (a.vx + b.vx) / 3; m.vy = (a.vy + b.vy) / 3 - 70; m.glad = 1.1; m.age = 0;
      m.x = clamp(m.x, box.l + m.r, box.r - m.r); all.push(m); for (let i = 0; i < 9; i++) bits.push({ x: m.x, y: m.y, a: i * TAU / 9 + rnd(-.2, .2), d: 0, v: rnd(90, 190), life: rnd(.45, .75), age: 0, heart: i % 3 === 0 });
      if (t > best) { best = t; tally.textContent = (t >= 6 ? say.king : t === 5 ? say.last : t === 4 ? say.next : say.made).replace('{a}', NAME[t]).replace('{b}', NAME[t + 1]); }
    }
    for (let i = all.length; i--;) if (all[i].gone || all[i].y > H + 120) all.splice(i, 1);
  }
  function fill() { all.length = 0; [[1, 'N', .2, .3], [3, 'S', .34, .1], [2, 'N', .56, .2], [1, 'S', .72, .4], [2, 'S', .84, .1]].forEach(([t, p, x, a]) => all.push(make(t, p, lerp(box.l, box.r, x), box.b - R * 2.4 - rnd(0, 20), a - .2))); }

  function bowl() {
    const { l, r, b, c, t } = box, path = o => { ctx.beginPath(); ctx.moveTo(l - o, 26); ctx.lineTo(l - o, b - c); ctx.arcTo(l - o, b + o, l + c, b + o, c + o); ctx.lineTo(r - c, b + o); ctx.arcTo(r + o, b + o, r + o, b - c, c + o); ctx.lineTo(r + o, 26); };
    ctx.fillStyle = 'rgba(255,255,255,.36)'; path(0); ctx.closePath(); ctx.fill();
    ctx.lineCap = 'round'; const o = t / 2 + .5;
    for (const [w, s] of [[t, '#DE7F9F'], [t - 3.5, '#F7B3C7'], [t * .56, '#FBCEDB']]) { ctx.lineWidth = w; ctx.strokeStyle = s; path(o); ctx.stroke(); }
    ctx.lineWidth = Math.max(2, t * .12); ctx.strokeStyle = 'rgba(255,255,255,.85)'; path(o + t * .2); ctx.stroke();
  }
  function draw() {
    ctx.clearRect(0, 0, W, H); if (open) { ctx.save(); ctx.translate(W / 2, box.b); ctx.rotate(Math.sin(Math.min(1, open) * Math.PI) * .05); ctx.translate(-W / 2, -box.b); }
    bowl(); if (open) ctx.restore();
    const look = aim ?? null, hx = clamp(look ? look.x : W / 2, box.l + R * 1.4, box.r - R * 1.4), hy = box.top * .42;
    for (const m of all) {
      const match = !open && vt >= ready && m.t === next.t && m.p !== next.p && look, falling = m.air > .8 && Math.abs(m.vy) > 130;
      const mood = m.glad > 0 ? 'cheer' : open ? 'surprised' : falling ? 'wee' : match ? 'love' : m.blink < .13 ? 'blink' : 'idle', dx = hx - m.x, dy = hy - m.y, d = Math.hypot(dx, dy) || 1;
      const pop = m.glad > 0 && m.age < .36 ? 1 + Math.sin(m.age / .36 * Math.PI) * .16 : 1; magnet(m.x, m.y, m.t, m.p, m.a, mood, { x: dx / d, y: dy / d }, pop, open ? clamp(1.25 - (m.y - box.b) / (box.t + FOOT * .4), 0, 1) : 1); // fading out as they drop through the floor
    }
    if (!open) { const up = clamp(1 - (ready - vt) / .3, 0, 1); if (up > 0) { if (look && vt >= ready) { ctx.setLineDash([2, 10]); ctx.lineCap = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(176,45,92,.34)'; ctx.beginPath(); ctx.moveTo(hx, hy + R * 1.5); ctx.lineTo(hx, box.b - 12); ctx.stroke(); ctx.setLineDash([]); } magnet(hx, hy + (calm ? 0 : Math.sin(vt * 3) * 2), next.t, next.p, 0, 'idle', { x: 0, y: 1 }, .6 + .4 * up, up); } }
    for (const p of bits) { const q = p.age / p.life, x = p.x + Math.cos(p.a) * p.d, y = p.y + Math.sin(p.a) * p.d; ctx.globalAlpha = 1 - q; ctx.fillStyle = p.heart ? '#FF6E9C' : '#FFC838'; p.heart ? heartPath(x, y, 7) : starPath(x, y, 6.5); ctx.fill(); ctx.globalAlpha = 1; }
  }
  function frame(now) {
    if (!on) return; const dt = Math.min(.034, (now - last) / 1000 || .016); last = now; vt += dt;
    if (all.length && still < 1.2) { const n = 4, h = dt / n; for (let i = 0; i < n; i++) solve(h); merge(); } // once the pile has settled, let it rest
    let busy = bits.length > 0 || open || vt < ready + .1, high = false;
    for (const m of all) { m.age += dt; m.glad = Math.max(0, m.glad - dt); m.blink -= dt; if (m.blink < 0) m.blink = rnd(2, 6); if (Math.abs(m.vx) + Math.abs(m.vy) > 14 || m.glad) busy = true; if (m.y - m.r < box.top && m.age > 1.4 && !m.air) high = true; }
    for (let i = bits.length; i--;) { const p = bits[i]; p.age += dt; p.d += p.v * dt; p.v *= Math.exp(-3 * dt); if (p.age > p.life) bits.splice(i, 1); }
    full = high ? full + dt : 0;
    if (full > 1.1 && !open) { open = .001; tally.textContent = say.full; }
    if (open) { open += dt; if (open > 1.5) { open = 0; full = 0; best = 0; fill(); pick(); tally.textContent = say.tap; } }
    // nothing moving: draw a few times a second, just enough to blink
    still = busy || aim ? 0 : still + dt; if (still < .4 || (now % 120 < 20) || dirty) { draw(); dirty = false; }
    requestAnimationFrame(frame);
  }
  const wake = () => { still = 0; if (!on && seen) { on = true; last = performance.now(); requestAnimationFrame(frame); } };

  /* ------------------------------------------------ hands */
  const at = e => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }; let down = null;
  canvas.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || down) { aim = at(e); wake(); } });
  canvas.addEventListener('pointerleave', () => { aim = null; dirty = true; });
  canvas.addEventListener('pointerdown', e => { if (e.button) return; down = { x: e.clientX, y: e.clientY }; aim = at(e); wake(); });
  canvas.addEventListener('pointercancel', () => { down = null; aim = null; });
  canvas.addEventListener('pointerup', e => { if (!down) return; const far = Math.abs(e.clientY - down.y) > 14; down = null; if (!far) release(at(e).x); if (e.pointerType !== 'mouse') aim = null; });
  root.querySelector('.drop').addEventListener('click', () => release(rnd(box.l + R * 2, box.r - R * 2)));

  size(); fill(); pick(); tally.textContent = say.tap;
  document.fonts?.load?.('700 20px Magnet').then(() => { dirty = true; });
  addEventListener('resize', () => { size(); wake(); });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); else on = false; }).observe(canvas);
}

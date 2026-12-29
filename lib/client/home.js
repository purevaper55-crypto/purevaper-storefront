// The homepage: banner, flavour tank, offers, pod finder, best sellers and the dispatch tank. Started when the page opens, stopped when it is left.
import { UK } from "./dispatch";
export function startHome(main) {
  const $ = (s, r = main) => r.querySelector(s), $$ = (s, r = main) => [...r.querySelectorAll(s)], root = document.documentElement, uk = UK(), calm = root.classList.contains('calm'), glide = calm ? 'auto' : 'smooth';
  const { rows, F } = JSON.parse($('#hd').textContent), by = new Map(rows.map(d => [d.id, d])), gbp = p => '£' + (p / 100).toFixed(2), quid = p => p % 100 ? gbp(p) : '£' + p / 100, esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), sum = (d, q) => { const s = d.t.filter(([n]) => n <= q).at(-1); return s ? Math.round(q * s[1] / s[0]) : q * d.p; };
  let gone = false; const timers = [], eyes = [], ac = new AbortController(), every = (f, ms) => timers.push(setInterval(f, ms)), watch = (f, o) => { const x = new IntersectionObserver(f, o); eyes.push(x); return x; };
  const plain = s => s.toLowerCase().replace(/[^a-z0-9 ]+/g, ' '), near = (a, b) => { // one letter wrong, missing or extra is forgiven in longer words
    if (Math.abs(a.length - b.length) > 1) return false; let i = 0, j = 0, off = 0; while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++off > 1) return false; if (a.length > b.length) i++; else if (a.length < b.length) j++; else { i++; j++; } } return off + (a.length - i) + (b.length - j) <= 1; };
  const has = (text, words, loose) => { const t = plain(text).split(/\s+/); return words.every(w => t.some(x => x.startsWith(w) || loose && w.length > 4 && near(w, x.slice(0, Math.max(w.length, x.length > w.length + 1 ? w.length : x.length))))); };

  /* ---- The flavour tank. The surface is a row of small springs, so it ripples under the pointer; each product floats on it. ---- */
  const hero = $('.h_hero'), stage = $('.h_stage'), word = $('.word'), cb = $('.w-b'), cf = $('.w-f'), xb = cb.getContext('2d'), xf = cf.getContext('2d'), wet = !!xb;
  const T = { at: 0, w: 0, h: 0, d: 0, y: [], v: [], t: 0, lvl: calm ? 1 : 0, drop: null, dye: null, bits: [], bub: [], cur: null, next: null, f: [], on: false, seen: true }, STEP = 12;
  const tint = h => { const l = h > 60 && h < 130 ? .87 : .79, c = h > 60 && h < 130 ? .155 : .13; return { back: `oklch(${l + .05} ${c * .72} ${h})`, top: `oklch(${l} ${c} ${h} / .8)`, low: `oklch(${l - .06} ${c + .012} ${h} / .97)` }; };
  const slots = () => innerWidth <= 760 ? [[1, .18, 1], [2, .5, 1.12], [3, .82, 1]] : innerWidth <= 1000 ? [[0, .13, .9], [1, .38, 1], [2, .63, 1.1], [3, .87, .98]] : [[0, .1, .92], [1, .3, 1], [2, .5, 1.1], [3, .7, 1], [4, .9, .94]];
  const surf = x => { const i = Math.max(0, Math.min(T.y.length - 1.001, x / STEP)), a = i | 0; return T.h - T.d * T.lvl + (T.y[a] ?? 0) + ((T.y[a + 1] ?? 0) - (T.y[a] ?? 0)) * (i - a) + 5 * Math.sin(x * .0085 + T.t * 1.05) + 3 * Math.sin(x * .019 - T.t * 1.6); };
  const splash = (x, p, r = 3) => { const c = Math.round(x / STEP); for (let i = c - r * 2; i <= c + r * 2; i++) if (i >= 0 && i < T.v.length) T.v[i] += p * Math.exp(-((i - c) ** 2) / (r * r)); };
  function fit() {
    const w = stage.clientWidth, h = stage.clientHeight, dpr = Math.min(devicePixelRatio || 1, 1.5), n = Math.ceil(w / STEP) + 2; if (!w) return; T.w = w; T.h = h; T.d = parseFloat(getComputedStyle(hero).getPropertyValue('--depth'));
    for (const c of [cb, cf]) { c.width = w * dpr; c.height = h * dpr; } for (const x of [xb, xf]) x?.setTransform(dpr, 0, 0, dpr, 0, 0); if (T.y.length !== n) { T.y = Array(n).fill(0); T.v = Array(n).fill(0); }
    const s = $('span', word); s.style.setProperty('--fs', '100px'); const ww = s.offsetWidth, wrap = Math.min(w, 1440); s.style.setProperty('--fs', Math.min((wrap - (w < 760 ? 20 : 60)) / ww * 100, (h - T.d) * (w < 760 ? .8 : .98)) + 'px');
    const S = slots(), tall = Math.min((h - T.d) * (w < 760 ? .8 : .82), w < 760 ? 190 : 300), left = (w - wrap) / 2, cw = Math.min(wrap * (S.length === 3 ? .318 : S.length === 4 ? .238 : .198), 250); $$('.fl-i span').forEach(x => x.style.display = 'none'); $$('.fl-c li').forEach(x => x.hidden = true); $('.fl-c').style.setProperty('--cw', cw + 'px');
    T.f = S.map(([k, x, z], n) => { const t = F[T.at].i[k], el = $$('.fl-i span')[k], cap = $$('.fl-c li')[k], a = t.w / t.ht, max = cw * (t.r ? .66 : .86); let H = tall * z * (t.r ? .66 : 1), W = H * a; if (W > max) { W = max; H = W / a; } el.style.display = ''; el.style.width = W + 'px'; cap.hidden = false; const cx = left + wrap * x; cap.style.transform = `translateX(${cx - cw / 2}px)`; const old = T.f.find(o => o.k === k); return { k, el, cx, W, H, n, o: old?.o ?? 0, vo: old?.vo ?? 0, g: old?.g ?? 0, wait: old?.wait ?? 0, a: old?.a ?? 0 }; });
    if (calm || !T.on) paint();
  }
  const shape = (c, dx, dy) => { c.beginPath(); c.moveTo(0, T.h + 2); for (let i = 0; i < T.y.length; i++) c.lineTo(i * STEP, dx ? surf(i * STEP + dx) * .4 + (T.h - T.d * T.lvl) * .6 + dy + 5 * Math.sin(i * .11 - T.t * .9) : surf(i * STEP)); c.lineTo(T.w + 2, T.h + 2); c.closePath(); };
  function paint() {
    if (!wet || !T.w) return; const a = tint(F[T.dye ? T.dye.from : T.at].h), b = T.dye ? tint(F[T.at].h) : null, y0 = T.h - T.d;
    const layer = (c, dx, dy, fill) => { c.clearRect(0, 0, T.w, T.h); shape(c, dx, dy); c.fillStyle = fill(a, c); c.fill(); if (b) { c.save(); shape(c, dx, dy); c.clip(); c.clearRect(0, 0, 0, 0); c.beginPath(); for (let k = 0; k <= 40; k++) { const q = k / 40 * Math.PI * 2, r = T.dye.r * (1 + .07 * Math.sin(q * 5 + T.t * 3) + .04 * Math.sin(q * 9 - T.t * 4)); c.lineTo(T.dye.x + Math.cos(q) * r, y0 + Math.sin(q) * r); } c.closePath(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.fill(); c.globalCompositeOperation = 'source-over'; c.fillStyle = fill(b, c); c.fill(); c.restore(); } };
    const grad = (q, c) => { const g = c.createLinearGradient(0, y0 - 10, 0, T.h); g.addColorStop(0, q.top); g.addColorStop(.5, q.low); g.addColorStop(1, q.low); return g; };
    layer(xb, 90, -13, q => q.back); layer(xf, 0, 0, grad);
    xf.beginPath(); for (let i = 0; i < T.y.length; i++) xf.lineTo(i * STEP, surf(i * STEP) + 1); xf.strokeStyle = '#ffffffb8'; xf.lineWidth = 2; xf.stroke();
    xf.fillStyle = '#ffffff70'; for (const u of T.bub) { xf.beginPath(); xf.arc(u.x, u.y, u.r, 0, 7); xf.fill(); }
    xf.fillStyle = tint(F[T.at].h).low; for (const u of T.bits) { xf.beginPath(); xf.arc(u.x, u.y, u.r, 0, 7); xf.fill(); }
    if (T.drop) { const { x, y } = T.drop, r = 13; xf.fillStyle = tint(F[T.drop.k].h).low; xf.beginPath(); xf.moveTo(x, y - r * 2.1); xf.bezierCurveTo(x + r * .5, y - r * 1.1, x + r, y - r * .5, x + r, y + r * .1); xf.arc(x, y + r * .1, r, 0, Math.PI); xf.bezierCurveTo(x - r, y - r * .5, x - r * .5, y - r * 1.1, x, y - r * 2.1); xf.fill(); }
    for (const f of T.f) { const y = surf(f.cx), m = (surf(f.cx + f.W * .4) - surf(f.cx - f.W * .4)) / (f.W * .8); f.a += (Math.max(-.16, Math.min(.16, m)) - f.a) * (calm ? 1 : .12); f.el.style.transform = `translate(${f.cx - f.W / 2}px,${y - f.H * .8 + f.o}px) rotate(${f.a}rad)`; }
  }
  function tick(dt) {
    T.t += dt; if (T.lvl < 1) T.lvl = Math.min(1, T.lvl + dt * (1.25 - T.lvl) * 1.5); const { y, v } = T, n = y.length;
    for (let i = 0; i < n; i++) v[i] += (-34 * y[i] - 1.7 * v[i]) * dt; for (let i = 0; i < n; i++) v[i] += (((y[i - 1] ?? y[i]) + (y[i + 1] ?? y[i])) / 2 - y[i]) * 900 * dt; for (let i = 0; i < n; i++) y[i] = Math.max(-70, Math.min(70, y[i] + v[i] * dt));
    for (const f of T.f) { if (f.wait > 0) { f.wait -= dt; if (f.wait <= 0) f.g = 0; } const was = f.o; f.vo += ((f.g + (f.up ? -16 : 0) - f.o) * 46 - f.vo * 6.4) * dt; f.o += f.vo * dt; if (was > 70 && f.o <= 70) splash(f.cx, -230, 4); }
    if (T.drop) { T.drop.vy += 2600 * dt; T.drop.y += T.drop.vy * dt; if (T.drop.y >= surf(T.drop.x)) land(); }
    if (T.dye) { T.dye.s = (T.dye.s ?? 260) + 2300 * dt; T.dye.r += T.dye.s * dt; if (T.dye.r > T.w * 1.25) T.dye = null; }
    T.bits = T.bits.filter(u => { u.vy += 1500 * dt; u.x += u.vx * dt; u.y += u.vy * dt; return u.vy < 0 || u.y < surf(u.x); });
    if (T.bub.length < (T.w < 760 ? 7 : 16) && Math.random() < dt * 3) T.bub.push({ x: Math.random() * T.w, y: T.h, r: 1.5 + Math.random() * 3.5, s: 26 + Math.random() * 34 }); T.bub = T.bub.filter(u => { u.y -= u.s * dt; u.x += Math.sin(T.t * 2 + u.r * 9) * .25; return u.y > surf(u.x) + u.r; });
  }
  // What changes with the flavour: the name, the photos, the captions, the count and the link.
  function dress(k) {
    const x = F[k]; T.at = k; $('span', word).textContent = x.f; hero.style.setProperty('--h', x.h); hero.style.setProperty('--v', x.h > 60 && x.h < 130 ? .87 : .78);
    $$('.fl-i img').forEach((im, i) => { const t = x.i[i]; im.src = `/home/h${t.v}.webp`; im.width = t.w; im.height = t.ht; }); $$('.fl-c a').forEach((a, i) => { const t = x.i[i]; a.href = `/product/${t.s}/`; a.innerHTML = `<b>${esc(t.n)}</b><span>${t.p}</span>`; });
    $('.h-foot p').innerHTML = `<b>${x.c}</b> e-liquids with <span>${x.f}</span>`; const c = $('.h-foot .cta'); c.textContent = 'Shop ' + x.f; c.href = x.u; fit();
  }
  let busy = false, turn = 0;
  function pick(k, ev) {
    if (busy || k === T.at) return; const bs = $$('.h_fls button'); bs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === k))); if (ev || k) { const f = $('.h_fls'); if (f.scrollWidth > f.clientWidth) f.scrollTo({ left: bs[k].offsetLeft - f.clientWidth / 2 + bs[k].offsetWidth / 2, behavior: glide }); }
    F[k].i.forEach(t => { new Image().src = `/home/h${t.v}.webp`; }); if (calm || !wet || !T.on) return dress(k);
    busy = true; const r = bs[k].getBoundingClientRect(), s = stage.getBoundingClientRect(); T.drop = { x: Math.max(40, Math.min(T.w - 40, r.left + 18 - s.left)), y: Math.min(-24, r.bottom - s.top), vy: 120, k }; word.classList.add('go'); $('.fl-c').classList.add('go'); T.f.forEach(f => { f.g = f.H + 60; });
  }
  function land() {
    const { x, k } = T.drop; T.drop = null; splash(x, 760, 4); for (let i = 0; i < 16; i++) T.bits.push({ x, y: surf(x) - 4, vx: (Math.random() - .5) * 420, vy: -240 - Math.random() * 380, r: 2 + Math.random() * 4.5 }); T.dye = { x, r: 8, from: T.at };
    setTimeout(() => { dress(k); T.f.forEach((f, i) => { f.o = f.H + 40; f.vo = 0; f.g = f.H + 40; f.wait = .05 + i * .085; }); word.classList.remove('go'); $('.fl-c').classList.remove('go'); busy = false; }, 260);
    T.at = k; paint();
  }
  if (wet) {
    let last = 0, acc = 0; const loop = now => { if (!T.on) return; acc += Math.min(.05, (now - last) / 1000); last = now; while (acc >= 1 / 60) { tick(1 / 60); acc -= 1 / 60; } paint(); requestAnimationFrame(loop); };
    const set = on => { on = on && !gone && !calm && !document.hidden; if (on && !T.on) { T.on = true; last = performance.now(); requestAnimationFrame(loop); } else if (!on) T.on = false; };
    watch(([x]) => { T.seen = x.isIntersecting; T.full = x.intersectionRatio > .7; set(T.seen); }, { threshold: [0, .05, .7, 1] }).observe(stage); document.addEventListener('visibilitychange', () => set(T.seen), { signal: ac.signal });
    let px = 0, py = 0; stage.addEventListener('pointermove', ev => { const r = stage.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top, dx = x - px, dy = y - py; px = x; py = y; if (Math.abs(dx) > 200) return; const s = surf(x); if (Math.abs(y - s) < 120) splash(x, Math.max(-190, Math.min(190, dy * 9 + Math.abs(dx) * 3.2)), 2); T.f.forEach(f => f.up = Math.abs(x - f.cx) < f.W * .55 && y < T.h - 70); }); stage.addEventListener('pointerleave', () => T.f.forEach(f => f.up = false));
    stage.addEventListener('pointerdown', ev => { const r = stage.getBoundingClientRect(); splash(ev.clientX - r.left, 320, 3); });
    if (!calm) T.f.forEach(f => f.o = 0);
  } else hero.classList.add('still');
  document.fonts?.ready.then(() => gone || fit()); { const r = new ResizeObserver(fit); r.observe(stage); eyes.push(r); }; fit(); if (!calm) T.f.forEach((f, i) => { f.o = f.H + 60; f.g = f.H + 60; f.wait = .1 + i * .08; });
  // It shows each flavour once by itself, until someone touches it. Pause stops it.
  let auto = !calm && innerWidth > 760; const hold = $('.hold'), stop = () => { auto = false; hold.hidden = true; }; if (!auto) hold.hidden = true;
  every(() => { if (!auto || busy || document.hidden || !T.full || hold.getAttribute('aria-pressed') === 'true' || document.querySelector('dialog[open]') || hero.matches(':hover') && matchMedia('(hover:hover)').matches || hero.contains(document.activeElement)) return; pick((T.at + 1) % F.length); if (++turn >= F.length) stop(); }, 5200);

  /* ---- The opening banner ---- */
  const bn = $('.bnr'), bs = $$('.bn-s'), bb = $$('.bn-b button'), bh = $('.bn-h'), SEC = 7000; let cur = 0, bAuto = !calm, bT = 0;
  function show(k) {
    if (k === cur) return; const a = bs[cur], b = bs[k]; cur = k; bs.forEach((s, i) => { s.classList.toggle('cur', i === k); s.classList.toggle('was', s === a); s.inert = i !== k; }); bb.forEach((x, i) => { x.setAttribute('aria-pressed', String(i === k)); $('i', x).style.setProperty('--p', 0); }); bT = 0; clearTimeout(show.t); show.t = setTimeout(() => a.classList.remove('was'), 700);
    if (calm) return; $$('.bn-p img', b).forEach((x, i) => x.animate([{ translate: '0 46%', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 900, delay: 120 + i * 80, easing: 'cubic-bezier(.2,.9,.25,1)', fill: 'backwards' })); $$('.bn-x>*', b).forEach((x, i) => x.animate([{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 60 + i * 70, easing: 'cubic-bezier(.22,.9,.28,1)', fill: 'backwards' }));
  }
  const bStop = () => { bAuto = false; bh.setAttribute('aria-pressed', 'true'); bh.textContent = 'Play'; bb.forEach(x => $('i', x).style.setProperty('--p', 0)); }; if (calm) bh.hidden = true;
  let bSeen = true; watch(([x]) => { bSeen = x.intersectionRatio > .5; }, { threshold: [0, .5, 1] }).observe(bn);
  every(() => { if (!bAuto || !bSeen || document.hidden || document.querySelector('dialog[open]') || bn.matches(':hover') && matchMedia('(hover:hover)').matches || bn.contains(document.activeElement)) return; bT += 100; $('i', bb[cur]).style.setProperty('--p', Math.min(1, bT / SEC)); if (bT >= SEC) show((cur + 1) % bs.length); }, 100);
  if (!calm) bn.addEventListener('pointermove', ev => { if (ev.pointerType !== 'mouse') return; const r = bn.getBoundingClientRect(); bn.style.setProperty('--mx', ((ev.clientX - r.left) / r.width - .5).toFixed(3)); }, { passive: true });
  let sx = null; bn.addEventListener('touchstart', ev => { sx = [ev.touches[0].clientX, ev.touches[0].clientY]; }, { passive: true }); bn.addEventListener('touchend', ev => { if (!sx) return; const dx = ev.changedTouches[0].clientX - sx[0], dy = ev.changedTouches[0].clientY - sx[1]; sx = null; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) { bStop(); show((cur + (dx < 0 ? 1 : -1) + bs.length) % bs.length); } }, { passive: true });

  /* ---- Offers: 1, 3, 5 or 10 ---- */
  let many = 3; const cost = q => ({ 1: '18%', 3: '42%', 5: '64%', 10: '97%' })[q];
  function deal(q) {
    const was = many; many = q; $$('.h_many button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.buy === q))); $('.deal').style.setProperty('--f', cost(q));
    $$('.h_dl li').forEach(l => { const d = by.get(+l.dataset.id), a = Math.round(sum(d, was) / was), b = Math.round(sum(d, q) / q), o = $('.h_dl-p b', l); $('.dl-t', l).textContent = q > 1 ? `${q} for ${quid(sum(d, q))}` : ''; clearInterval(l.roll); if (calm || a === b) { o.textContent = gbp(b); return; } let n = 0; l.roll = setInterval(() => { n++; o.textContent = gbp(Math.round(a + (b - a) * (1 - (1 - n / 16) ** 3))); if (n >= 16) clearInterval(l.roll); }, 28); });
  }

  /* ---- Pods by device ---- */
  let brand = 0; const DV = $$('.pd-d li'), look = l => { const v = $('.pd-l'), a = $('a', l); v.style.setProperty('--h', a.style.getPropertyValue('--h')); v.style.setProperty('--v', a.style.getPropertyValue('--v')); $('.pd-v img').src = $('img', a).src; };
  function pods(q = $('[data-dv]').value) { const w = plain(q).split(/\s+/).filter(Boolean); let n = 0; for (const loose of [false, true]) { if (n) break; DV.forEach(l => { const ok = w.length ? has(l.dataset.w, w, loose) : +l.dataset.k === brand; l.hidden = !ok; n += ok; }); } if (w.length && n > 12) { let m = 0; DV.forEach(l => { if (!l.hidden && ++m > 12) l.hidden = true; }); } $('.pd-n').hidden = n > 0; $$('.pd-b button').forEach((b, k) => b.setAttribute('aria-pressed', String(!w.length && k === brand))); const f = DV.find(l => !l.hidden); if (f) look(f); }
  $('.pd-d').addEventListener('pointerover', ev => { const l = ev.target.closest('li'); if (l) look(l); });

  /* ---- Best sellers ---- */
  const rail = () => $('[role=tabpanel]:not([hidden]) .h_rail'), ends = () => { const r = rail(), [a, b] = $$('.bs-a button'); a.disabled = r.scrollLeft < 8; b.disabled = r.scrollLeft + r.clientWidth > r.scrollWidth - 8; };
  function tab(k, focus) { $$('.tabs button').forEach((b, i) => { b.setAttribute('aria-selected', String(i === k)); b.tabIndex = i === k ? 0 : -1; if (i === k) { if (focus) b.focus({ preventScroll: true }); const t = $('.tabs'); if (t.scrollWidth > t.clientWidth) t.scrollTo({ left: b.offsetLeft - 60, behavior: glide }); } }); $$('[role=tabpanel]').forEach((p, i) => p.hidden = i !== k); const r = rail(); r.scrollLeft = 0; ends(); if (!calm) $$('.kit', r).slice(0, 7).forEach((x, i) => x.animate([{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: i * 40, easing: 'cubic-bezier(.22,.9,.28,1)', fill: 'backwards' })); }
  $$('.h_rail').forEach(r => r.addEventListener('scroll', ends, { passive: true })); ends();
  $('.tabs').addEventListener('keydown', ev => { const n = { ArrowRight: 1, ArrowLeft: -1 }[ev.key]; if (n) { const t = $$('.tabs button'), k = t.findIndex(b => b.getAttribute('aria-selected') === 'true'); tab((k + n + t.length) % t.length, true); ev.preventDefault(); } });

  /* ---- Today's dispatch: the tank empties towards the cut-off ---- */
  const clock = () => { const { day, secs } = uk.wall(), left = uk.CUTOFF * 3600 - secs, on = uk.work(day) && left > 0, t = $('.ps-t'), p = $('.post'), two = n => String(n).padStart(2, '0'); t.classList.toggle('day', !on); $('.post h2').textContent = on ? 'Order within this time for Same Day Dispatch' : 'Order now for dispatch on';
    const html = on ? `${left >= 3600 ? `${Math.floor(left / 3600)}<small>h</small>` : ''}${two(Math.floor(left / 60) % 60)}<small>m</small>${two(left % 60)}<small>s</small>` : uk.next(day).toLocaleDateString('en-GB', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' }); if (t.innerHTML !== html) t.innerHTML = html; p.style.setProperty('--f', on ? Math.max(6, left / (uk.CUTOFF * 36)) + '%' : '12%'); };
  clock(); every(clock, 1000);

  const acts = {
    slide2(b) { bStop(); show(+b.dataset.to); }, bhold() { if (bAuto) bStop(); else { bAuto = true; bh.setAttribute('aria-pressed', 'false'); bh.textContent = 'Pause'; bh.blur(); } }, more(b) { const l = b.closest('li'), on = l.classList.toggle('all'); b.textContent = on ? 'Show less' : 'Show more'; },
    fl(b, ev) { stop(); pick(+b.dataset.k, ev); }, hold(b) { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'Play' : 'Pause'; }, many: b => deal(+b.dataset.buy), dvb(b) { brand = +b.dataset.k; $('[data-dv]').value = ''; pods(''); }, tab: b => tab(+b.dataset.k), slide(b) { const r = rail(); r.scrollBy({ left: b.dataset.n * r.clientWidth * .8, behavior: glide }); }
  };
  main.addEventListener('click', ev => { const b = ev.target.closest('[data-act]'); if (b) acts[b.dataset.act]?.(b, ev); }, { signal: ac.signal });
  main.addEventListener('input', ev => { if (ev.target.matches('[data-dv]')) pods(); }, { signal: ac.signal });
  if (!calm) { const io = watch(l => l.forEach(x => { if (x.isIntersecting) { x.target.classList.add('h_in'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' }); for (const s of ['.h_cats li', '.dir-l>li', '.h_dl li', '.pods', '.post', '.brs li', '.jr li']) $$(s).forEach((x, i) => { if (x.getBoundingClientRect().top < innerHeight) return; x.classList.add('rise'); x.style.setProperty('--n', i % 7); io.observe(x); }); }
  return () => { T.on = false; gone = true; timers.forEach(clearInterval); eyes.forEach(x => x.disconnect()); ac.abort(); };
}

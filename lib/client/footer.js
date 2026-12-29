// The footer: link groups that fold on phones, the subscribe box, and the name that fills with liquid.
let on = false;
export function startFooter() {
  if (on) return; on = true;

  const F = document.querySelector('.foot'); if (!F) return; const $ = s => F.querySelector(s), $$ = s => [...F.querySelectorAll(s)], root = document.documentElement, calm = () => root.classList.contains('calm');
  // Phones: each heading opens its list. The links are always in the page code. Computers: plain headings.
  const mq = matchMedia('(max-width:760px)'), fold = () => $$('.ft-g').forEach(g => {
    const h = g.querySelector('h2'), u = g.querySelector('ul'), t = h.textContent;
    if (!mq.matches) { h.textContent = t; u.hidden = false; return; }
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ft-h'; b.textContent = t; b.append(document.createElement('i')); b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', u.id); h.replaceChildren(b); u.hidden = true;
    b.onclick = () => { const on = u.hidden; u.hidden = !on; b.setAttribute('aria-expanded', String(on)); if (on && !calm()) u.animate([{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'ease-out' }); };
  });
  mq.addEventListener('change', fold); fold();
  // The tank. A row of points on springs: the pointer and scrolling push them, they settle by themselves.
  const svg = $('.ft-b svg'), q = $('.ft-q'), q2 = $('.ft-q2'), N = 64, y = new Float32Array(N), v = new Float32Array(N), TOP = -112, BOT = 46, REST = .6;
  let W = 900, lvl = 0, goal = REST, going = false, last = 0, t = 0, seen = false;
  const bub = Array.from({ length: 12 }, (_, k) => { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); $('.ft-u').append(c); return { c, x: (k + .5) / 12, y: Math.random(), r: 1.2 + Math.random() * 2.2, s: 9 + Math.random() * 12 }; });
  const fit = () => { const b = $('.ft-e').getBBox(); if (!b.width) return; W = b.width; svg.setAttribute('viewBox', `${(b.x + 6).toFixed(1)} -110 ${(W - 8).toFixed(1)} 152`); paint(); };
  function paint() {
    const base = BOT + (TOP - BOT) * lvl, X = k => k / (N - 1) * (W + 20) - 10; let a = '', b = '';
    for (let k = 0; k < N; k++) { const x = X(k), s = Math.sin(x / 74 + t * 1.5) * 2.6 + Math.sin(x / 33 - t * 1.1) * 1.1; a += `${k ? 'L' : 'M'}${x.toFixed(1)} ${(base + s + y[k]).toFixed(2)}`; b += `${k ? 'L' : 'M'}${x.toFixed(1)} ${(base - 3 + Math.sin(x / 61 - t * 1.2 + 2) * 4 + y[k] * .6).toFixed(2)}`; }
    q.setAttribute('d', `${a}L${W + 10} 60L-10 60Z`); q2.setAttribute('d', `${b}L${W + 10} 60L-10 60Z`);
    for (const o of bub) { const top = base + 7, yy = BOT - o.y * (BOT - top); o.c.setAttribute('cx', (o.x * W + Math.sin(t * 2 + o.x * 40) * 2.5).toFixed(1)); o.c.setAttribute('cy', yy.toFixed(1)); o.c.setAttribute('r', lvl > .12 ? o.r.toFixed(1) : 0); }
  }
  function step(dt) {
    t += dt; lvl += (goal - lvl) * (1 - Math.exp(-dt * 1.7));
    for (let n = Math.max(1, Math.round(dt / .0083)); n--;) { for (let k = 0; k < N; k++) { const l = y[k ? k - 1 : 1], r = y[k < N - 1 ? k + 1 : N - 2]; v[k] += (l + r - 2 * y[k]) * .16 - y[k] * .0035; v[k] *= .984; } for (let k = 0; k < N; k++) y[k] = Math.max(-34, Math.min(34, y[k] + v[k])); }
    for (const o of bub) { o.y += o.s * dt / 90; if (o.y > 1) { o.y = 0; o.x = Math.random(); } }
  }
  const loop = now => { if (!going) return; step(Math.min(.05, (now - last) / 1000)); last = now; paint(); requestAnimationFrame(loop); };
  const run = go => { go = go && !calm() && !document.hidden; if (go && !going) { going = true; last = performance.now(); requestAnimationFrame(loop); } else if (!go) going = false; };
  const push = (cx, f, wide = 3) => { const r = svg.getBoundingClientRect(), c = (cx - r.left) / r.width * (N - 1); for (let k = 0; k < N; k++) { const d = (k - c) / wide; if (Math.abs(d) < 3) v[k] += f * Math.exp(-d * d); } };
  const fill = g => { goal = g; if (calm()) { lvl = g; paint(); } };
  const io = new IntersectionObserver(([x]) => { seen = x.isIntersecting; if (seen && goal < REST) goal = REST; run(seen); }, { threshold: .15 });
  addEventListener('pageshow', () => run(seen)); document.addEventListener('visibilitychange', () => run(seen));
  $('.ft-b').addEventListener('pointermove', ev => { if (going) push(ev.clientX, Math.max(-1.1, Math.min(1.1, (Math.abs(ev.movementX) + Math.abs(ev.movementY)) * .05)) * (ev.movementY < 0 ? -1 : 1)); }, { passive: true });
  $('.ft-b').addEventListener('pointerdown', ev => { if (going) push(ev.clientX, 3.4, 2.2); }, { passive: true });
  let sy = scrollY; addEventListener('scroll', () => { const d = scrollY - sy; sy = scrollY; if (!going) return; const f = Math.max(-.5, Math.min(.5, d * .006)); for (let k = 0; k < N; k++) v[k] += f * Math.sin(k / N * 6.3 + t); }, { passive: true });
  // Subscribe. The real shop sends this to the newsletter list; here nothing is sent.
  $('.ft-n').addEventListener('submit', ev => {
    // The same Mailchimp list as the live shop. A good address goes straight to Mailchimp in a new tab; nothing passes through this site.
    const i = $('#nl'), m = $('.ft-m'), ok = i.value.trim() && i.checkValidity(); i.setAttribute('aria-invalid', String(!ok)); if (!ok) ev.preventDefault();
    if (!ok) { m.textContent = 'Please enter your email address.'; i.focus(); return; }
    m.textContent = 'Almost done: finish signing up in the Mailchimp tab that just opened.'; setTimeout(() => { i.value = ''; }, 300); fill(1); setTimeout(() => fill(REST), 5200);
  });
  if (calm()) lvl = REST; document.fonts?.ready.then(fit); fit(); io.observe(svg);
}

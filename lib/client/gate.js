// The animated 18+ check (design approved by the client). The answer is remembered on this device for 30 days.
let on = false; const KEY = "pv-adult", DAYS = 30;
export const isAdult = () => { try { return +localStorage.getItem(KEY) > Date.now(); } catch { return false; } };
export function startGate(done) {
  if (on) return; on = true;
  const $ = (s, r = document) => r.querySelector(s), calm = document.documentElement.classList.contains("calm");
  const passed_ok = () => { try { localStorage.setItem(KEY, Date.now() + DAYS * 864e5); } catch {} };
  // The 18+ check. A blue sea stands behind the page's own words: `water` is its surface, `goal` moves it (0 = resting, 1 = drained away),
  // and "18+" is drawn twice, navy above the surface and white below it. The surface tips towards the mouse.
  const sea = { water: 0, goal: 0, lift: 0, tip: 0, speed: 0, aim: 0, out: 0, t0: 0, raf: 0 }; let passed = false;
  function enter() {
    const g = $('.gate'); passed = false; g.classList.remove('no', 'out'); $('h2', g).textContent = 'You must be over 18 years old to access this website'; Object.assign(sea, { goal: 0, lift: 0, tip: 0, speed: 0, aim: 0, out: 0, t0: performance.now(), at: null, last: null });
    if (!g.open) g.showModal(); measure(); cancelAnimationFrame(sea.raf); flow();
  }
  // The number takes all the room between the logo and the words.
  function measure() {
    const g = $('.gate'); if (!g.open) return; const logo = $('.g-logo', g), top = logo.offsetTop + logo.offsetHeight, low = $('.g-t', g).offsetTop, w = g.clientWidth, room = low - top;
    const size = room < 64 ? 0 : Math.min(w * .57, room * 1.16); // no room, no number: the words and buttons come first
    g.style.setProperty('--n', size + 'px'); g.style.setProperty('--m', (top + low) / 2 + 'px'); sea.water = size ? (top + low) / 2 + size * .02 : low - 34;
  }
  const edge = (y, amp, len, ph, w) => { const p = []; for (let x = 0; x <= w + 20; x += 20) p.push(`${x} ${(y + Math.sin(x / len + ph) * amp + Math.sin(x / len * 2.3 - ph * 1.4) * amp * .35 + (x / w - .5) * sea.tip).toFixed(1)}`); return p; };
  function flow(now = performance.now()) {
    const g = $('.gate'); if (!g.open) return; const w = g.clientWidth, h = g.clientHeight, t = (now - sea.t0) / 1000, dt = Math.max(0, now - (sea.last ?? now)), big = Math.min(1, w / 1100), ease = x => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3;
    const rest = sea.goal ? h + 90 : sea.water + sea.lift; sea.at = calm ? rest : t < 1.3 && !sea.goal && !sea.out ? h + 60 + (rest - h - 60) * ease(t / 1.3) : (sea.at ?? rest) + (rest - (sea.at ?? rest)) * (1 - Math.exp(-dt / 270));
    sea.last = now; if (!calm) for (let i = Math.min(12, dt / 16.7); i > 0; i--) { const s = Math.min(1, i); sea.speed += ((sea.aim - sea.tip) * .012 - sea.speed * .045) * s; sea.tip += sea.speed * s; } // real time, so it moves the same on every screen
    let y = sea.at, floor = null; if (sea.out) { const x = (now - sea.out) / 1000; y = sea.from - (sea.from + 90) * ease(x / .5); if (x > .5) { g.classList.add('out'); floor = h + 60 - (h + 150) * ((x - .5) / .62) ** 1.6; } if (x > 1.12) { passed = true; g.close(); g.classList.remove('out'); return; } }
    const shape = (y, amp, len, ph, f) => `path("M${[...edge(y, amp, len, ph, w), ...(f === null ? [`${w + 20} ${h + 200}`, `0 ${h + 200}`] : edge(f, amp, len, ph + 2, w).reverse())].join('L')}Z")`;
    const m = 12 + 12 * big, l = 90 + 130 * big; $('.g-w', g).style.clipPath = shape(y, m, l, t * 1.1, floor); $('.g-m', g).style.clipPath = shape(y - 6 - 12 * big, m * 1.15, l * .84, 2 - t * .8, floor);
    if (!calm) sea.raf = requestAnimationFrame(flow);
  }
  function leave() { passed_ok();  if (calm) { passed = true; $('.gate').close(); return done(); } if (sea.out) return; sea.from = sea.at; sea.out = performance.now(); setTimeout(done, 1200); }
  { const g = $('.gate'); g.addEventListener('pointermove', ev => { if (ev.pointerType === 'mouse') sea.aim = (ev.clientX / innerWidth - .5) * 70; });
    for (const [q, n] of [['.g-yes', -34], ['.g-no', 26]]) { $(q, g).addEventListener('pointerenter', () => { sea.lift = n; }); $(q, g).addEventListener('pointerleave', () => { sea.lift = 0; }); }
    addEventListener('resize', () => { if (g.open) { measure(); if (calm) flow(); } }); document.fonts?.ready.then(measure);
    // Only the "over 18" button opens the shop. Browsers let a second Escape or the phone's back button through, so the check comes back.
    g.addEventListener('cancel', ev => ev.preventDefault()); g.addEventListener('close', () => { if (!passed) { g.showModal(); cancelAnimationFrame(sea.raf); flow(); } });
    addEventListener('keydown', ev => { if (ev.key === 'Escape' && g.open) ev.preventDefault(); }, true); }
  const g = $(".gate"); g.addEventListener("click", ev => { const a = ev.target.closest("[data-gate]")?.dataset.gate; if (a === "yes") leave(); if (a === "no") { const h = $("h2", g); g.classList.add("no"); h.textContent = "Sorry, you cannot enter this website"; h.focus(); sea.goal = 1; if (calm) flow(); } });
  if (isAdult()) return done(); enter(); document.documentElement.classList.remove("ask-age");
}

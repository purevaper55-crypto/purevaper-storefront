"""One-off: turns the approved homepage design (design/homepage) into lib/ui/home.ts and lib/client/home.js. Run once: python3 scripts/port_home.py"""
import re
s = open('design/homepage/build.mjs').read()
a = s.index("const e = s =>"); b = s.index("const data = JSON.stringify(Object.values(P)")
body = s[a:b]
i = body.index("const cut = (s, a, b)"); j = body.index("const svg = d =>"); body = body[:i] + body[j:]
body = body.replace("nimg = f => { if (!fs.existsSync(path.join(NAV, 'img', f))) throw new Error('no photo ' + f); return `<img src=\"assets/nav/${f}\"", "nimg = f => { return `<img src=\"/nav/${f}\"")
body = body.replace("assets/home/", "/home/").replace("find = f => `${R}/?s=${encodeURIComponent(f.toLowerCase()).replace(/%20/g, '+')}&amp;post_type=product`", "find = f => `/shop/?s=${encodeURIComponent(f.toLowerCase()).replace(/%20/g, '+')}`")
body = body.replace("const BS = JSON.parse(read('data/banner.json')),", "const BS = BANNER,").replace("${fresh ? ' data-new' : ''}", "")
k = body.index("const ld = JSON.stringify("); ld = body[k:]; body = body[:k]
body = re.sub(r"<button type=\"button\" class=\"bn-c\" data-act=\"quick\"", "<button type=\"button\" class=\"bn-c\" data-quick=\"${slug}\"", body)
body = body.replace("data-act=\"quick\"", "data-quick=\"${d.s}\"").replace("<button type=\"button\" class=\"k-save\" data-act=\"save\"", "<button type=\"button\" class=\"k-save\" data-save=\"${d.id}\"")
ld = ld.replace("R + '", "S + '").replace("url: R,", "url: S,")
body = re.sub(r"const body = `.*?`;\n", "const body = `${banner}${hero}${cats}${offers}${devs}${best}${dir}${post}${brands}${news}${about}`;\n", body, flags=re.S)
head = '''// The homepage (approved design, design/homepage/README.md). Prices, offers and stock come from the catalogue each time the page is made.
// @ts-nocheck
import HOME from "@/data/home/home.json"; import TEXT from "@/data/home/home-text.json"; import BANNER from "@/data/home/banner.json"; import N from "@/data/nav.json"; import type { Item } from "@/lib/store/types";
const S = "https://purevaper.co.uk", R = "", C = "/product-category/";
export const homeText = { title: TEXT.title, desc: TEXT.desc };
export function home(by: Map<string, Item>) {
const H = structuredClone(HOME), T = TEXT, P = H.products;
// Today's price, offer and stock. Anything sold out leaves the lists.
for (const k in P) { const i = by.get(P[k].s); if (!i || i.out) { P[k].gone = 1; continue; } Object.assign(P[k], { p: i.p, w: i.w, t: i.t ?? [], more: !!i.from }); }
for (const k in H.lists) H.lists[k] = H.lists[k].filter(s => !P[s].gone && (k !== "Offers" || P[s].t.length));
for (const x of H.hero) for (const t of x.items) { const i = by.get(t.s); if (i) t.p = i.p; }
'''
tail = '''const rows = Object.values(P).map(d => ({ id: d.id, p: d.p, t: d.t }));
return { body, ld, data: JSON.stringify({ rows, F }).replace(/</g, "\\\\u003c") };
}
'''
out = head + body + ld + tail
open('lib/ui/home.ts', 'w').write(out)
print('left in home.ts:', [x for x in ['fs.', 'assets/', 'readNav', 'data-new', 'PHOTOS'] if x in out], out.count('data-quick'), out.count('data-save'))

j = open('design/homepage/home.js').read(); c = open('design/category-page/cat.js').read()
w = c[c.index("  const plain = "):c.index("  let loose = false;")]
mid = j[j.index("  /* ---- The flavour tank."):j.index("  document.addEventListener('pv:say'")]
mid = mid[:mid.index("  const acts = {")]
acts = '''  const acts = {
    slide2(b) { bStop(); show(+b.dataset.to); }, bhold() { if (bAuto) bStop(); else { bAuto = true; bh.setAttribute('aria-pressed', 'false'); bh.textContent = 'Pause'; bh.blur(); } }, more(b) { const l = b.closest('li'), on = l.classList.toggle('all'); b.textContent = on ? 'Show less' : 'Show more'; },
    fl(b, ev) { stop(); pick(+b.dataset.k, ev); }, hold(b) { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'Play' : 'Pause'; }, many: b => deal(+b.dataset.buy), dvb(b) { brand = +b.dataset.k; $('[data-dv]').value = ''; pods(''); }, tab: b => tab(+b.dataset.k), slide(b) { const r = rail(); r.scrollBy({ left: b.dataset.n * r.clientWidth * .8, behavior: glide }); }
  };
  main.addEventListener('click', ev => { const b = ev.target.closest('[data-act]'); if (b) acts[b.dataset.act]?.(b, ev); }, { signal: ac.signal });
  main.addEventListener('input', ev => { if (ev.target.matches('[data-dv]')) pods(); }, { signal: ac.signal });
  if (!calm) { const io = watch(l => l.forEach(x => { if (x.isIntersecting) { x.target.classList.add('h_in'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' }); for (const s of ['.h_cats li', '.dir-l>li', '.h_dl li', '.pods', '.post', '.brs li', '.jr li']) $$(s).forEach((x, i) => { if (x.getBoundingClientRect().top < innerHeight) return; x.classList.add('rise'); x.style.setProperty('--n', i % 7); io.observe(x); }); }
  return () => { T.on = false; gone = true; timers.forEach(clearInterval); eyes.forEach(x => x.disconnect()); ac.abort(); };
}
'''
for x, y in [("const F = JSON.parse($('#fd').textContent), hero", "const hero"), ("setInterval(() => { if (!auto", "every(() => { if (!auto"), ("setInterval(() => { if (!bAuto", "every(() => { if (!bAuto"), ("setInterval(clock, 1000)", "every(clock, 1000)"),
             ("new IntersectionObserver(", "watch("), ("new ResizeObserver(fit).observe(stage)", "{ const r = new ResizeObserver(fit); r.observe(stage); eyes.push(r); }"), ("document.addEventListener('visibilitychange', () => set(T.seen))", "document.addEventListener('visibilitychange', () => set(T.seen), { signal: ac.signal })"),
             ("document.fonts?.ready.then(fit)", "document.fonts?.ready.then(() => gone || fit())"), ("on = on && !calm && !document.hidden", "on = on && !gone && !calm && !document.hidden"), ("file(`assets/home/h${t.v}.webp`)", "`/home/h${t.v}.webp`"),
             ("`${R}/?s=${encodeURIComponent(x.f.toLowerCase()).replace(/%20/g, '+')}&post_type=product`", "`/shop/?s=${encodeURIComponent(x.f.toLowerCase()).replace(/%20/g, '+')}`"), ("${R}/product/", "/product/"), ("$('dialog[open]')", "document.querySelector('dialog[open]')")]:
    if x not in mid: print('NOT FOUND', x[:60])
    mid = mid.replace(x, y)
mid = re.sub(r"\bUK\.", "uk.", mid)
pre = '''// The homepage: banner, flavour tank, offers, pod finder, best sellers and the dispatch tank. Started when the page opens, stopped when it is left.
import { UK } from "./dispatch";
export function startHome(main) {
  const $ = (s, r = main) => r.querySelector(s), $$ = (s, r = main) => [...r.querySelectorAll(s)], root = document.documentElement, uk = UK(), calm = root.classList.contains('calm'), glide = calm ? 'auto' : 'smooth';
  const { rows, F } = JSON.parse($('#hd').textContent), by = new Map(rows.map(d => [d.id, d])), gbp = p => '£' + (p / 100).toFixed(2), quid = p => p % 100 ? gbp(p) : '£' + p / 100, esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), sum = (d, q) => { const s = d.t.filter(([n]) => n <= q).at(-1); return s ? Math.round(q * s[1] / s[0]) : q * d.p; };
  let gone = false; const timers = [], eyes = [], ac = new AbortController(), every = (f, ms) => timers.push(setInterval(f, ms)), watch = (f, o) => { const x = new IntersectionObserver(f, o); eyes.push(x); return x; };
'''
open('lib/client/home.js', 'w').write(pre + w + "\n" + mid + acts)
print('left in home.js:', [x for x in ['PHOTOS', 'assets/', 'store.', 'toast(', 'file(', 'purevaper', '${R}'] if x in w + mid])

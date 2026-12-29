// Menu, search and basket button behaviour. Runs once: the header stays while pages change under it.
import { instead } from './instead.js';
let on = false;
export function startNav() {
  if (on) return; on = true;

  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
  const R = '', esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), gbp = p => '£' + (p / 100).toFixed(2);
  const top = $('.top'), isle = $('.isle'), shop = $('.shop'), panes = $('.panes'), cats = $$('.cats li[data-k]'), blob = $('.blob'), veil = $('.veil'), dock = $('.dock'), box = $('.site input'), wide = matchMedia('(min-width:900px)');
  const names = cats.map(l => l.dataset.k), item = k => cats[names.indexOf(k)], pane = k => $('#n-' + k);
  const src = f => f[0] === '~' ? '/wp-content/uploads/' + f.slice(1) : f[0] === '/' ? f : '/nav/' + f;
  const show = el => $$('img[data-n]', el).forEach(m => { let again = 1; m.onerror = () => { if (again--) return setTimeout(() => { const u = m.src; m.src = ''; m.src = u; }, 700); m.onerror = null; m.hidden = true; m.parentElement.classList.add('none'); }; m.src = src(m.dataset.n); m.removeAttribute('data-n'); });
  let now = null, last = 'kits', timer, sheet = false, via = false;

  // Lists that load on first use.
  let X; const need = () => X ??= (async () => { const d = await (await fetch('/data/menu.json')).json(); d.hay = d.products.map(p => plain(p[0])); d.solid = d.hay.map(h => h.replace(/ /g, '')); return d; })();
  const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f']/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9.]+/g, ' ').trim();

  // ---- Opening and closing ----
  const drop = () => { const l = now === 'find' ? null : item(now); blob.classList.toggle('on', !!l); if (!l) return; const s = blob.style; if (wide.matches) { s.cssText = `left:${l.offsetLeft}px;width:${l.offsetWidth}px`; } else { s.cssText = `top:${l.offsetTop}px;height:${l.offsetHeight}px`; l.scrollIntoView({ block: 'nearest' }); } };
  function fit() {
    if (!now || !wide.matches) { panes.style.height = ''; panes.classList.remove('tall'); return; }
    const h = pane(now).offsetHeight, room = innerHeight - panes.getBoundingClientRect().top - 14; panes.classList.toggle('tall', h > room); panes.style.height = Math.max(160, Math.min(h, room)) + 'px';
  }
  new ResizeObserver(fit).observe(panes); const grow = new ResizeObserver(fit); $$('.pane').forEach(p => grow.observe(p));
  function open(k) {
    clearTimeout(timer); const was = now; if (k !== 'find') last = k; if (was === k) return; now = k;
    const a = names.indexOf(was), b = names.indexOf(k); panes.style.setProperty('--from', was && a >= 0 && b >= 0 ? (b > a ? '34px' : '-34px') : '0px');
    show(pane(k)); if (k === 'pods') devices(); if (k === 'brands') letters(); if (k === 'find') need();
    $$('.pane').forEach(p => p.classList.toggle('on', p.id === 'n-' + k)); panes.scrollTop = 0;
    cats.forEach(l => { const on = l.dataset.k === k; l.classList.toggle('on', on); $('.more', l).setAttribute('aria-expanded', on); });
    act1(k); shop.classList.toggle('finding', k === 'find'); top.classList.add('open'); if (wide.matches) veil.classList.add('on'); drop(); fit();
  }
  function shut() {
    clearTimeout(timer); clearInterval(play); if (!now) return; now = null; top.classList.remove('open', 'full'); veil.classList.remove('on'); blob.classList.remove('on'); shop.classList.remove('finding'); panes.style.height = ''; panes.classList.remove('tall');
    $$('.pane.on').forEach(p => p.classList.remove('on')); cats.forEach(l => { l.classList.remove('on'); $('.more', l).setAttribute('aria-expanded', false); });
  }
  // ---- The display: the product you point at rises in on its own colour. Until you point, it goes through the popular ones once. ----
  let play, hint; const calm = () => root.classList.contains('calm');
  function paint(el) {
    const p = el?.closest('.pane'), d = p && $('.disp', p); if (!d || !wide.matches) return; const { c, b, t, s } = el.dataset, id = c + t; if (d.dataset.id === id) return; d.dataset.id = id;
    const a = document.createElement('a'), old = [...d.children]; a.className = old.length ? 'sc' : 'sc d-one'; a.href = el.href; a.tabIndex = -1; a.dataset.t = t; a.style.cssText = el.style.cssText + `;--n:${b.length};--w:${Math.max(4, ...b.split(' ').map(x => x.length))}`;
    a.innerHTML = `<i class="lqd"></i><b class="d-big">${esc(b)}</b><img src="${src(c)}" alt=""><span class="d-cap"><b>${esc(t)}</b><small>${esc(s)}</small></span>`; d.append(a); setTimeout(() => old.forEach(x => x.remove()), calm() ? 0 : 640); $$('.lit', p).forEach(x => x.classList.remove('lit')); el.classList.add('lit');
  }
  function act1(k) {
    clearInterval(play); const p = pane(k), l = $$('.d-th [data-c]', p); if (!wide.matches || !l.length || !$('.disp', p)) return; let i = 0; paint(l[0]);
    if (!calm()) play = setInterval(() => { if (++i > l.length) return clearInterval(play); paint(l[i % l.length]); }, 2800);
  }
  panes.addEventListener('pointerover', ev => { if (ev.pointerType !== 'mouse') return; clearTimeout(hint); const el = ev.target.closest('[data-c]'); if (ev.target.closest('.disp')) clearInterval(play); if (el) hint = setTimeout(() => { clearInterval(play); paint(el); }, 60); });
  panes.addEventListener('focusin', ev => { const el = ev.target.closest('[data-c]'); if (el && el.matches(':focus-visible')) { clearInterval(play); paint(el); } });
  const soon = (f, ms) => { clearTimeout(timer); timer = setTimeout(f, ms); };

  // ---- Computers: the card grows under the word you point at. A short wait stops it reacting to a mouse passing by. ----
  const mouse = f => ev => { if (ev.pointerType === 'mouse' && wide.matches) f(ev); };
  cats.forEach(l => {
    l.addEventListener('pointerenter', mouse(() => { if (document.activeElement === box && box.value) return; soon(() => open(l.dataset.k), now ? 110 : 130); }));
    $('a', l).addEventListener('click', ev => { if (!wide.matches) { ev.preventDefault(); wipe(); open(l.dataset.k); } else if (ev.detail && ev.pointerType && ev.pointerType !== 'mouse' && now !== l.dataset.k) { ev.preventDefault(); open(l.dataset.k); } });
    $('.more', l).addEventListener('click', () => now === l.dataset.k ? shut() : open(l.dataset.k));
  });
  panes.addEventListener('pointerenter', mouse(() => clearTimeout(timer)));
  isle.addEventListener('pointerleave', mouse(() => { if (now === 'find' && document.activeElement === box) return clearTimeout(timer); soon(shut, 280); }));
  isle.addEventListener('focusout', ev => { if (wide.matches && now && ev.relatedTarget && !isle.contains(ev.relatedTarget)) shut(); });
  veil.addEventListener('click', () => sheet ? hide() : shut());

  // ---- Phones: the menu drops down from under the header, categories down its side. Search covers the header. ----
  const seat = () => { if (!sheet) return; const y = Math.max(0, isle.getBoundingClientRect().top); shop.style.top = (now === 'find' ? y : y + isle.offsetHeight) + 'px'; };
  const away = () => [$('#app'), $('.logo'), $('.acts'), $('.demo')].filter(Boolean);
  function rise(k = last) {
    if (!sheet) { sheet = true; root.classList.add('menu-on'); away().forEach(x => x.inert = true); veil.classList.add('on'); shop.setAttribute('role', 'dialog'); shop.setAttribute('aria-modal', 'false'); shop.setAttribute('aria-label', 'Shop'); show($('.cats')); }
    if (isle.getBoundingClientRect().top < 0) { top.classList.add('fix'); top.classList.remove('gone'); } open(k); seat(); $$('[data-dock]').forEach(b => b.classList.toggle('on', b.dataset.dock === (k === 'find' ? 'find' : k === 'offers' ? 'offers' : 'shop'))); $('[data-dock=shop]').setAttribute('aria-expanded', true);
  }
  function hide(back) {
    if (!sheet) return; sheet = false; root.classList.remove('menu-on'); away().forEach(x => x.inert = false); shut(); box.blur(); ['role', 'aria-modal', 'aria-label'].forEach(a => shop.removeAttribute(a)); $$('[data-dock]').forEach(b => b.classList.remove('on')); $('[data-dock=shop]').setAttribute('aria-expanded', false); if (back) $('[data-dock=shop]').focus();
  }
  dock.addEventListener('click', ev => {
    const d = ev.target.closest('[data-dock]')?.dataset.dock; if (!d) return;
    if (d === 'find') { via = sheet; rise('find'); box.focus(); } else { const k = d === 'offers' ? 'offers' : last === 'offers' ? 'kits' : last; if (sheet && (d === 'shop' || now === k)) return hide(); wipe(); rise(k); }
  });
  addEventListener('resize', seat);

  // ---- Scrolling: out of the way going down, back at once going up. ----
  let was = scrollY, busy = 0;
  function moved() {
    busy = 0; const y = Math.max(0, scrollY), d = y - was; if (Math.abs(d) < 6 && y > 4) return; was = y; if (now && !sheet) { if (Math.abs(d) > 0 && wide.matches && now !== 'find') shut(); }
    const past = y > top.offsetTop + top.offsetHeight + 60;
    if (past) { const first = !top.classList.contains('fix'); if (first && d < 0) { top.classList.add('fix', 'gone'); void isle.offsetWidth; } if (now !== 'find') top.classList.toggle('gone', d > 0); }
    else if (y <= top.offsetTop + 44) { if (top.classList.contains('fix')) { top.classList.remove('fix', 'gone', 'full'); } }
    if (top.classList.contains('gone')) top.classList.remove('full'); root.style.setProperty('--bar', top.classList.contains('fix') && !top.classList.contains('gone') ? wide.matches ? '64px' : '56px' : '0px'); drop0();
  }
  const drop0 = () => { if (now) requestAnimationFrame(() => { drop(); fit(); }); };
  addEventListener('scroll', () => { busy ||= requestAnimationFrame(moved); }, { passive: true });
  wide.addEventListener('change', () => { hide(); shut(); shop.style.top = ''; top.classList.remove('fix', 'gone', 'full'); was = -99; moved(); }); moved(); addEventListener('resize', drop0);

  // ---- Search: every product, brand and category, with small spelling mistakes forgiven. ----
  const far = (a, b, max) => { if (Math.abs(a.length - b.length) > max) return max + 1; let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = c; } return p[b.length]; };
  const hit = (h, solid, words) => { let s = 0; for (const w of words) { if ((' ' + h).includes(' ' + w)) s += 3; else if (h.includes(w) || w.length > 3 && solid.includes(w)) s += 1.5; else { const m = w.length > 7 ? 2 : w.length > 3 ? 1 : 0; if (!m || !h.split(' ').some(x => x.length > 2 && (far(w, x, m) <= m || x.length > w.length && far(w, x.slice(0, w.length), 1) <= 1))) return 0; s += .5; } } return s; };
  const mark = (n, words) => { let s = esc(n); const r = words.filter(w => w.length > 1).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'); return r ? s.replace(new RegExp(`(${r})(?![^&]*;)`, 'gi'), '<mark>$1</mark>') : s; };
  const line = (p, words = []) => `<li><a class="nr" href="${R}/product/${p[1]}/"><span class="ph"><img data-n="${esc(p[5])}" alt="" loading="lazy" decoding="async"></span><span class="nt"><b>${mark(p[0], words)}</b><span class="np">${p[3] ? 'From ' : ''}${gbp(p[2])}${p[4] ? ' (sold out)' : ''}</span></span></a></li>`;
  const pages = $$('.cats li[data-k]>a,.pane .types a,.sizes a,.nl a,.mg a,.rng a').map(a => { const b = a.cloneNode(true); $('.ri', b)?.remove(); return [b.textContent.replace(/(\d+ml)Short/, '$1 Short').replace(/mgNic/, 'mg Nic').trim(), a.href, false]; }).filter((p, i, l) => !/\/brand\//.test(p[1]) && l.findIndex(q => q[0] === p[0]) === i);
  let ask = 0;
  async function look() {
    const q = box.value.trim(), me = ++ask; $('.site').classList.toggle('has', !!box.value); const zero = $('.fd-0'), one = $('.fd-1'), say = $('#n-find [role=status]'); if (now !== 'find' && (document.activeElement === box || q)) sheet || wide.matches ? open('find') : rise('find');
    if (!q) { zero.hidden = false; one.hidden = true; say.textContent = ''; return; } const d = await need(); if (me !== ask) return; const words = plain(q).split(' ').filter(Boolean); if (!words.length) return;
    const got = d.hay.map((h, k) => [hit(h, d.solid[k], words) + (h.startsWith(words.join(' ')) ? 2 : 0), k]).filter(x => x[0]).sort((a, b) => d.products[a[1]][4] - d.products[b[1]][4] || b[0] - a[0] || a[1] - b[1]), n = got.length, few = (l, f, m) => l.map(x => [hit(plain(f(x)), plain(f(x)).replace(/ /g, ''), words), x]).filter(x => x[0]).sort((a, b) => b[0] - a[0]).slice(0, m).map(x => x[1]);
    const bs = few(d.brands, b => b[0], 5), cs = few(pages, c => c[0], 4), dv = few(d.devices.flatMap(([f, l]) => l.map(v => [f === 'More' ? v[0] : `${f} ${v[0]}`, v[1]])), v => v[0], 4), all = `${R}/?s=${encodeURIComponent(q)}&post_type=product`, col = (t, l) => l.length ? `<p class="nh"><span>${t}</span></p><ul class="nl one">${l.map(([a, b, c]) => `<li><a href="${b}"${c ? ' data-new' : ''}>${mark(a, words)}</a></li>`).join('')}</ul>` : '';
    const side = col('Brands', bs.map(b => [b[0], `${R}/brand/${b[1]}/`])) + col('Categories', cs) + col('Pods by device', dv.map(v => [v[0], `${R}/product/${v[1]}/`]));
    const alt = n ? null : instead(q, d.instead);
    one.innerHTML = alt ? `<div class="fd-n"><p class="nh"><span>We do not sell "${esc(q)}"</span></p><p>The closest we have:</p><ul class="chips"><li><a class="cta" href="${alt.path}">${esc(alt.name)}</a></li></ul></div>` : n || side ? `${side ? `<div class="fd-s">${side}</div>` : ''}<div><p class="nh"><span>${n} product${n === 1 ? '' : 's'}</span>${n ? `<a href="${all}">View All</a>` : ''}</p><ul class="list three">${got.slice(0, wide.matches ? 9 : 14).map(x => line(d.products[x[1]], words)).join('')}</ul></div>` : `<div class="fd-n"><p class="nh"><span>No products found for "${esc(q)}"</span></p><p>Check the spelling, or start from one of these.</p><ul class="chips">${['Vape Kits', 'E-Liquids', 'Nic Salts', 'Pods'].map(t => `<li><button type="button" data-q="${t}">${t}</button></li>`).join('')}</ul></div>`;
    one.classList.toggle('solo', !side); zero.hidden = true; one.hidden = false; show(one); say.textContent = `${n} products found`;
  }
  const wipe = () => { box.value = ''; look0(); }, look0 = () => { $('.site').classList.remove('has'); $('.fd-0').hidden = false; $('.fd-1').hidden = true; };
  box.addEventListener('focus', () => { if (wide.matches) open('find'); else if (now !== 'find') rise('find'); }); box.addEventListener('input', look);
  $('.wipe').addEventListener('click', () => { const had = box.value; wipe(); if (had) return box.focus(); wide.matches ? shut() : via ? rise(last) : hide(true); });
  $('.s-open').addEventListener('click', () => { top.classList.add('full'); box.focus(); open('find'); });
  document.addEventListener('click', ev => { const b = ev.target.closest('[data-q]'); if (b) { box.value = b.dataset.q; box.focus({ preventScroll: true }); look(); } });
  isle.addEventListener('keydown', ev => {
    if (ev.key === 'Escape') { if (sheet) return hide(true); if (!now) return; const k = now; ev.preventDefault(); if (k === 'find' && box.value) return wipe(), box.focus(); shut(); if (k === 'find') box.blur(); else $('.more', item(k)).focus(); return; }
    if (!/^Arrow(Up|Down)$/.test(ev.key) || !now) return; const f = [...$$('a,button,input', pane(now))].filter(x => x.offsetParent), at = f.indexOf(document.activeElement), n = at + (ev.key === 'ArrowDown' ? 1 : -1); if (at < 0 && ev.key === 'ArrowUp') return; ev.preventDefault(); if (n < 0) return now === 'find' ? box.focus() : $('.more', item(now)).focus(); f[Math.min(n, f.length - 1)]?.focus();
  });

  // ---- Pods by device, and brands A to Z ----
  async function devices() {
    const f = $('.fam'); if (f.childElementCount) return; const d = await need(); if (f.childElementCount) return; f.innerHTML = d.devices.map(([n], k) => `<button type="button" aria-pressed="${!k}" data-f="${k}">${n}</button>`).join('');
    const pick = k => { $$('button', f).forEach((b, i) => b.setAttribute('aria-pressed', i === k)); const u = $('.devs'); u.innerHTML = d.devices[k][1].map((v, i) => `<li style="--d:${Math.min(i, 9) * 22}ms"><a class="nr" href="${R}/product/${v[1]}/" style="${v[4]}" data-c="${v[3]}" data-b="${esc(v[0])}" data-t="${esc(d.devices[k][0] === 'More' ? v[0] : d.devices[k][0] + ' ' + v[0])}" data-s="Pods ${gbp(v[2])}"><span class="ph"><img data-n="${v[3]}" alt="" decoding="async"></span><span class="nt"><b>${esc(v[0])}</b><span class="np">Pods ${gbp(v[2])}</span></span></a></li>`).join(''); show(u); paint($('[data-c]', u)); };
    f.addEventListener('click', ev => { const b = ev.target.closest('button'); if (b) { pick(+b.dataset.f); if (!wide.matches) b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); } }); let w; f.addEventListener('pointerover', mouse(ev => { const b = ev.target.closest('button'); clearTimeout(w); if (b) w = setTimeout(() => pick(+b.dataset.f), 90); })); f.addEventListener('pointerleave', () => clearTimeout(w)); pick(0);
  }
  async function letters() {
    const l = $('.az-l'); if (l.childElementCount) return; const d = await need(), draw = q => { const w = plain(q).split(' ').filter(Boolean), g = {}; let n = 0; for (const [a, s] of d.brands) { if (w.length && !hit(plain(a), plain(a).replace(/ /g, ''), w)) continue; n++; (g[/[a-z]/i.test(a[0]) ? a[0].toUpperCase() : '#'] ??= []).push(`<li><a href="${R}/brand/${s}/">${mark(a, w)}</a></li>`); } l.innerHTML = n ? Object.entries(g).map(([k, v]) => `<div><b>${k}</b><ul>${v.join('')}</ul></div>`).join('') : '<p>No brand with that name.</p>'; l.scrollTop = 0; };
    if (l.childElementCount) return; draw(''); $('.az-f input').addEventListener('input', ev => draw(ev.target.value));
  }

  // ---- The basket fills up like the logo's drop on the way to free delivery. ----
  document.addEventListener('pv:basket', ev => { const { n, sum, free } = ev.detail; $$('.basket').forEach(b => { $('.bk', b).textContent = gbp(sum); const c = $('.bn', b); c.textContent = n; c.hidden = !n; b.classList.toggle('some', n > 0); $('.lq', b).style.setProperty('--w', free ? 100 : n ? Math.max(16, Math.min(88, sum / 30.01)) : 0); b.setAttribute('aria-label', n ? `Basket, ${n} item${n === 1 ? '' : 's'}, ${gbp(sum)}${free ? ', free UK delivery' : ''}` : 'Basket, empty'); }); });
  // A new page closes the menu.
  document.addEventListener("pv:page", () => { hide(); shut(); top.classList.remove("fix", "gone", "full"); });
}

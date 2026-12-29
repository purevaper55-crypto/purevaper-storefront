// The shop's navigation. One set of links, two designs: a panel that opens under the header on computers (styles/nav.css, from 900px),
// a header with a menu that drops down from it on phones and small tablets. Approved by the client 2026-12-23 (design/navigation/README.md).
// Prices and offers come from the catalogue, so the menu never shows an old price.
// @ts-nocheck
import DATA from "@/data/nav.json"; import { MADE } from "@/lib/store/planned"; import type { Item } from "@/lib/store/types";
const R = "", C = "/product-category/", e = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
/** Today's price and offer for one entry; entries that sold out are left out. */
function today(by: Map<string, Item>) {
  const N = structuredClone(DATA), slug = u => u.split("/")[2], quid = p => (p % 100 ? "£" + (p / 100).toFixed(2) : "£" + p / 100);
  const row = x => { const i = by.get(slug(x.u)); return !i ? x : i.out ? null : { ...x, p: i.p, f: !!i.from, d: i.t?.[0] ? `${i.t[0][0]} for ${quid(i.t[0][1])}` : "" }; };
  const fix = l => l.map(row).filter(Boolean); for (const k of ["salts", "pouches", "new", "more", "ivg", "hayati"]) N[k] = fix(N[k]); N.offers = fix(N.offers).filter(x => x.d); N.kits.best = fix(N.kits.best); N.juice.top = fix(N.juice.top); return N;
}
export function header(by: Map<string, Item>) {
const N = today(by);
const gbp = p => '£' + (p / 100).toFixed(2), pic = f => `<img data-n="${f}" alt="" decoding="async">`;
const ico = { user: '<circle cx="12" cy="8.500" r="3.700"/><path d="M4.800 19.500c.8-3.700 3.600-5.500 7.200-5.500s6.400 1.800 7.200 5.500"/>', find: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>', bag: '<path d="M5.500 8h13l1 12h-15zM9 8V6.500a3 3 0 0 1 6 0V8"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', down: '<path d="M7 10l5 5 5-5"/>' };
const svg = k => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ico[k]}</svg>`;
const li = a => a.join(''), link = ([n, l]) => `<li><a href="${l}">${e(n)}</a></li>`, brand = s => `${R}/brand/${s}/`;
// The colour behind a product is read from its own photo (cutout.py). Yellows need more light to look like yellow.
const hue = f => { const h = N.hue[f] ?? 258; return `--h:${h};--v:${h > 60 && h < 130 ? .87 : .78}`; };
// data-c, data-b, data-t, data-s: the photo, big word, name and small line the display shows while you point at this link.
const act = (f, b, t, s = '') => ` style="${hue(f)}" data-c="${f}" data-b="${e(b)}" data-t="${e(t)}" data-s="${e(s)}"`;
const price = x => `<span class="np">${x.f ? 'From ' : ''}${gbp(x.p)}${x.d ? ` <em>${x.d}</em>` : ''}</span>`;
const from = x => (x.f ? 'From ' : '') + gbp(x.p), sell = x => act(x.i, x.d || gbp(x.p), x.n, x.d ? from(x) + ' each' : x.f ? 'From ' + gbp(x.p) : '');
const row = x => `<li><a class="nr" href="${R + x.u}"${sell(x)}><span class="ph">${pic(x.i)}</span><span class="nt"><b>${e(x.n)}</b>${price(x)}</span></a></li>`;
const card = x => `<li><a class="nc" href="${R + x.u}" style="${hue(x.i)}"><span class="ph">${pic(x.i)}</span><b>${e(x.n)}</b>${price(x)}</a></li>`;
const deal = x => { const [q, p] = x.d.split(' for '); return `<li><a class="nd" href="${R + x.u}" style="${hue(x.i)}"><strong><small>${q} for</small> ${p}</strong><span class="ph">${pic(x.i)}</span><span class="nt"><b>${e(x.n)}</b><span class="np">${gbp(x.p)} each</span></span></a></li>`; };
const head = (t, l, all = 'View All') => `<p class="nh"><span>${t}</span>${l ? `<a href="${l}">${all}</a>` : ''}</p>`;
const S = C + 'e-liquids/shortfills-e-liquids/';
// Brand pages. data-new = the address is agreed but the page is still to be created in WooCommerce (see new-pages.json).
const W = { salts: 'Nic Salts', kits: 'Vape Kits', pods: 'Pods', shortfills: 'Shortfills' };
const bp = t => N.bp[t].map(([n, u, f, fresh]) => ({ n, f, w: W[t], b: n.slice(0, -W[t].length - 1), a: `href="${R + u}"${fresh ? '' : ''}${act(f, n.slice(0, -W[t].length - 1), n, 'View All')}` })), names = l => li(l.map(x => `<li><a ${x.a}><span><b>${e(x.b)}</b> ${x.w}</span><i class="d-m">${pic(x.f)}</i></a></li>`));
const tile = x => `<li><a class="ty" ${x.a}><b>${e(x.n)}</b><span class="ph">${pic(x.f)}</span></a></li>`, salts = bp('salts');
const big = { 'Prefilled Pod Kits': 'Prefilled', 'Big Puff Vape Kits': 'Big Puff', 'Refillable Vape Kits': 'Refillable', 'Starter Kits': 'Starter', '10ml E-Liquids': '10ml', 'Nicotine Shots': 'Nic Shots' };
const type = ([n, l, f]) => `<li><a class="ty" href="${C + l}"${act(f, big[n] ?? n, n, 'View All')}><b>${n}</b><span class="ph">${pic(f)}</span></a></li>`;
// The display: a big product that changes to whatever you point at. It repeats links from the lists, so screen readers and the keyboard skip it.
const show = (t, l, items, more = '') => `<div class="st">${head(t, l)}<div class="d-w"><div class="disp" aria-hidden="true"></div><ul class="list d-th">${li(items.map(row))}</ul></div>${more}</div>`;
// Device ranges and flavours: the pages of planned.ts, as a quiet row under the pane.
const made = k => li(MADE.filter(m => m.kind === k).map(m => link([m.name.replace(/ (Kits & Pods|E-Liquids)$/, ''), m.path]))), extraRow = (t, k) => `<div class="rng">${head(t)}<ul class="chips">${made(k)}</ul></div>`;
const MENU = [
  ['kits', 'Vape Kits', C + 'vape-kits/', `<div class="g g-kits"><div>${head('Vape Kit Types')}<ul class="types tall">${li(N.kits.types.map(type))}</ul></div><div>${head('Vape Kit Brands')}<ul class="nl">${names(bp('kits'))}</ul></div>${show('Best Selling Vapes', C + 'best-selling-vapes/', N.kits.best)}${extraRow('Shop By Range', 'series')}</div>`],
  ['juice', 'E-Liquids', C + 'e-liquids/', `<div class="g g-juice"><div>${head('E-Liquid Types')}<ul class="types two2">${li(N.juice.types.map(type))}</ul></div><div class="sf">${head('Shortfills', S)}<ul class="sizes">${li(N.juice.sizes.map(([n, l, f], k) => `<li><a href="${S + l}/"${act(f, n.split(' ')[0], n, 'View All')}><b>${n.replace(' Shortfills', '')}</b><small>Shortfills</small><span class="ph s${k}">${pic(f)}</span></a></li>`))}</ul></div><div>${head('Shortfill Brands')}<ul class="nl one">${names(bp('shortfills'))}</ul></div>${show('Popular Shortfills', S, N.juice.top)}${extraRow('Shop By Flavour', 'flavour')}</div>`],
  ['salts', 'Nic Salts', C + 'e-liquids/nic-salts/', `<div class="g g-salts"><div>${head('Nic Salt Brands')}<ul class="types five">${li(salts.slice(0, 10).map(tile))}</ul></div><div>${head('More Nic Salt Brands')}<ul class="nl one">${names(salts.slice(10))}</ul></div>${show('Popular Nic Salts', C + 'e-liquids/nic-salts/', N.salts.filter(x => /ELFLIQ|Bar Juice|Zeus/.test(x.n)), `<div class="mgs">${head('Nic Salt Strengths')}<ul class="mg">${li([5, 10, 20].map(m => `<li><a href="${C}e-liquids/nic-salts/${m}mg-nic-salts/" style="--f:${m * 4}%"><b>${m}mg</b><span>Nic Salts</span></a></li>`))}</ul></div>`)}</div>`],
  ['pods', 'Pods &amp; Coils', C + 'vape-pods/', `<div class="g g-pods"><div class="dv">${head('Shop By Device')}<div class="fam" role="group" aria-label="Choose your device brand"></div><ul class="devs" aria-live="polite"></ul></div><div>${head('Pod Brands')}<ul class="nl one">${names(bp('pods'))}</ul></div><div>${head('Vape Pod Types')}<ul class="nl one">${li([['Prefilled Pods', C + 'vape-pods/prefilled-pods/'], ['Replacement Pods', C + 'vape-pods/replacement-pods/']].map(link))}</ul>${head('Replacements &amp; Parts')}<ul class="nl one">${li([['Replacement Coils', C + 'coils/'], ['Vape Accessories', C + 'vape-accessories/'], ['Batteries', C + 'vape-accessories/batteries/']].map(link))}</ul></div><div class="st d-solo"><div class="d-w"><div class="disp" aria-hidden="true"></div></div></div></div>`],
  ['pouches', 'Nicotine Pouches', C + 'nicotine-pouches/', `${head('Nicotine Pouches', C + 'nicotine-pouches/')}<ul class="tins">${li(N.pouches.map((x, i) => card(x).replace('<li>', `<li style="--i:${i}">`)))}</ul>`],
  ['brands', 'Brands', R + '/brands/', `<div class="g g-brands"><div>${head('Popular Brands')}<ul class="logos">${li(N.logos.map(([n, s, f, c]) => `<li><a href="${brand(s)}" title="${e(n)}"${act(c, n.replace(' E Liquid', ''), n, 'View All')}><img data-n="${f}" alt="${e(n)}" decoding="async"></a></li>`))}</ul></div><div class="az"><label class="az-f">${svg('find')}<span class="vh">Find a brand</span><input type="search" placeholder="Find a brand" autocomplete="off"></label><div class="az-l" tabindex="-1"></div></div><div class="st"><div class="d-w"><div class="disp" aria-hidden="true"></div></div><div class="duo-n">${[['IVG', 'ivg', 'ivg'], ['Hayati', 'hayati', 'hayati-vapes']].map(([n, k, s]) => `<div>${head(`Popular ${n} products`, brand(k), 'View All')}<ul class="list d-th">${li(N[k].map(row))}</ul></div>`).join('')}</div></div></div>`],
  ['new', 'New In', R + '/shop/?sort=new', `${head('New In', R + '/shop/?sort=new')}<ul class="acc">${li(N.new.map(card))}</ul>`],
  ['offers', 'Offers', '/shop/?offers=multi', `<div class="g g-offers"><div>${head('Offers', '/shop/?offers=multi')}<ul class="deals">${li(N.offers.map(deal))}</ul></div><div>${head('More Offers')}<ul class="list">${li(N.more.map(row))}</ul></div></div>`],
];
// The photo on each menu's "View All" tile. The small one beside each word is public/nav/s-<menu>.webp (scripts/photos/nav_small.py).
const FACE = { kits: '39676.webp', juice: '36574.webp', salts: '42790.webp', pods: '46824.webp', pouches: '36750.webp', brands: '38977.webp', new: '50779.webp', offers: '41011.webp' };
const plain = s => s.replace(/&amp;/g, 'and');
const basket = where => `<button type="button" class="basket ${where}" data-act="basket" aria-label="Basket, empty"><i class="lq" aria-hidden="true"></i>${svg('bag')}<span class="bk" aria-hidden="true">£0.00</span><b class="bn" aria-hidden="true" hidden>0</b></button>`;
// Phones: one quiet row. Menu, logo, search, basket. Offers and Account are inside the menu.
const dock = `<div class="dock" role="group" aria-label="Quick menu"><button type="button" class="dk" data-dock="shop" aria-label="Menu" aria-expanded="false" aria-controls="shop"><span class="burg" aria-hidden="true"><i></i><i></i></span></button><button type="button" class="dk dk-s" data-dock="find" aria-label="Search products">${svg('find')}</button>${basket('b-dock')}</div>`;
// The top bar: the dispatch clock stays still, the store's promises (word for word from its own bar) glide past it.
const SAYS = ['Free UK Delivery Over £30', '100% Authentic UK Stock', 'Price Match Guarantee', 'Same Day Dispatch Before 5PM', 'Secure Payments'];
const says = k => `<ul${k ? ' aria-hidden="true"' : ''}>${SAYS.map(s => `<li>${s}</li>`).join('')}</ul>`;
const ribbon = `<div class="promise"><p class="disp-t" aria-hidden="true"><b>Same Day Dispatch Before 5PM</b></p><div class="glide"><div class="run">${[0, 1, 2, 3].map(says).join('')}</div></div></div>`;
return `<header class="top">${ribbon}<div class="isle">
<a class="logo" href="/"><img src="/logo.webp" width="600" height="140" alt="Pure Vaper"></a>
${dock}
<div class="shop" id="shop">
<form class="site" role="search" action="${R}/" method="get"><label>${svg('find')}<span class="vh">Search products</span><input type="search" name="s" placeholder="Search products" autocomplete="off" enterkeyhint="search" aria-controls="n-find"></label><input type="hidden" name="post_type" value="product"><button type="button" class="wipe" aria-label="Close search">${svg('x')}</button></form>
<nav class="nav" aria-label="Shop"><ul class="cats"><li class="blob" aria-hidden="true"></li>${MENU.map(([k, n, l]) => `<li data-k="${k}"><a href="${l}"><span class="ri" aria-hidden="true"><img src="/nav/s-${k}.webp" alt="" loading="lazy" decoding="async"></span><span class="cn">${n}</span></a><button type="button" class="more" aria-expanded="false" aria-controls="n-${k}" aria-label="${plain(n)} menu">${svg('down')}</button></li>`).join('')}<li class="me"><a href="${R}/my-account/">${svg('user')}Account</a></li></ul>
<div class="panes">${MENU.map(([k, n, l, h]) => `<div class="pane" id="n-${k}"><a class="every" href="${l}" style="${hue(FACE[k])}"><span>View All <br>${n}</span>${pic(FACE[k])}</a>${h}</div>`).join('\n')}
<div class="pane" id="n-find"><div class="fd-0"><div>${head('Shop By Device')}<ul class="chips">${made('series')}</ul>${head('Popular Brands')}<ul class="chips">${['Elf Bar', 'Hayati', 'IVG', 'Lost Mary', 'iBreathe', 'Vampire Vape', 'Bar Juice 5000'].map(n => `<li><button type="button" data-q="${n}">${n}</button></li>`).join('')}</ul></div><div>${head('Best Selling Vapes', C + 'best-selling-vapes/')}<ul class="list three">${li(N.kits.best.map(row))}</ul></div></div><div class="fd-1" hidden></div><p class="vh" role="status"></p></div>
<ul class="aid">${[['Track Your Order', '/track-your-order/'], ['Delivery Information', '/delivery-information/'], ['FAQs', '/faqs/'], ['Contact Us', '/contact-us/'], ['Wishlist', '/wishlist/']].map(([n, l]) => link([n, R + l])).join('')}</ul></div></nav></div>
<div class="acts"><button type="button" class="s-open" aria-label="Search products">${svg('find')}</button><a href="${R}/my-account/">Account</a><a class="wl" href="${R}/wishlist/">Wishlist</a>${basket('b-top')}</div></div></header><div class="veil"></div>`;
}
/** Brands A to Z, pods by device and the search list: sent only when the menu first needs them. */
export function extra(items: Item[]) {
  const by = new Map(items.map(i => [i.slug, i])), hue = f => { const h = DATA.hue[f] ?? 258; return `--h:${h};--v:${h > 60 && h < 130 ? 0.87 : 0.78}`; };
  return { brands: DATA.az, devices: DATA.devices.map(([f, l]) => [f, l.filter(v => !by.get(v[1])?.out).map(v => [v[0], v[1], by.get(v[1])?.p ?? v[2], v[3], hue(v[3])])]), products: items.map(i => [i.n + (i.b && !i.n.toLowerCase().includes(i.b.toLowerCase()) ? ` (${i.b})` : ""), i.slug, i.p, i.from ?? 0, i.out ?? 0, i.c ? `/p/${i.id}.webp` : i.i ? "~" + i.i : ""]) };
}

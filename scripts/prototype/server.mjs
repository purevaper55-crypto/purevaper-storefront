// Throwaway proof, not the real site: category -> filters -> product -> basket -> WooCommerce checkout.
// Read only: makes temporary baskets, never orders. No packages needed. Run: node scripts/prototype/server.mjs
import http from 'node:http';
const STORE = process.env.STORE || 'https://purevaper.co.uk', API = STORE + '/wp-json/wc/store/v1', PORT = process.env.PORT || 4310;
const UA = { 'user-agent': 'purevaper-storefront/1.0' };
const cache = new Map();
async function wc(path, opt = {}, tries = 3) {
  for (let n = 1; ; n++) {
    try {
      const r = await fetch(API + path, { ...opt, headers: { ...UA, 'content-type': 'application/json', ...opt.headers } });
      if (r.status >= 500 && n < tries) throw new Error('retry');
      return { status: r.status, token: r.headers.get('cart-token'), pages: +r.headers.get('x-wp-totalpages'), data: await r.json() };
    } catch (e) { if (n >= tries) throw e; await new Promise(f => setTimeout(f, 400 * n)); }
  }
}
async function cached(key, fn) { const c = cache.get(key); if (c && Date.now() - c.t < 3e5) return c.v; const v = await fn(); cache.set(key, { t: Date.now(), v }); return v; }
const all = async q => { const a = await wc(`/products?per_page=100&${q}&page=1`); let out = a.data; for (let p = 2; p <= a.pages; p++) out = out.concat((await wc(`/products?per_page=100&${q}&page=${p}`)).data); return out; };
// A FRESH pass every time: WooCommerce ignores a pass the browser has already used.
async function build(items) {
  const { token } = await wc('/cart'), H = { 'Cart-Token': token };
  const requests = items.map(i => ({ path: '/wc/store/v1/cart/add-item', method: 'POST', headers: H, body: { id: i.id, quantity: i.qty, variation: i.variation } }));
  const errors = [];
  for (let i = 0; i < requests.length; i += 25) {
    const r = await wc('/batch', { method: 'POST', headers: H, body: JSON.stringify({ requests: requests.slice(i, i + 25) }) });
    for (const x of r.data.responses) if (x.status >= 300) errors.push(x.body.message);
  }
  return { token, errors, cart: (await wc('/cart', { headers: H })).data };
}
const esc = s => String(s).replace(/&(?!#?\w+;)/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const money = v => '£' + (v / 100).toFixed(2);
const page = (t, b) => `<!doctype html><meta name=viewport content="width=device-width"><title>${t}</title><style>body{font:16px system-ui;max-width:900px;margin:20px auto;padding:0 12px}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px}img{max-width:100%}</style><p><a href="/">Category</a> | <a href="/basket">Basket</a></p>${b}`;
http.createServer(async (q, s) => {
  const u = new URL(q.url, 'http://x'), send = (b, c = 200, h = {}) => { s.writeHead(c, { 'content-type': 'text/html; charset=utf-8', ...h }); s.end(b); };
  const body = async () => { let d = ''; for await (const c of q) d += c; return d; };
  try {
    if (u.pathname === '/') {
      const cat = u.searchParams.get('cat') || '2707', brand = u.searchParams.get('brand');
      const list = await cached('c' + cat, () => all('category=' + cat)), n = {};
      for (const p of list) for (const b of p.brands) n[b.name] = (n[b.name] || 0) + 1;
      const show = list.filter(p => p.is_in_stock && (!brand || p.brands.some(b => b.name === brand)));
      return send(page('Category', `<h1>Category ${esc(cat)}</h1><p>${Object.entries(n).slice(0, 12).map(([b, c]) => `<a href="/?cat=${esc(cat)}&brand=${encodeURIComponent(b)}">${esc(b)} (${c})</a>`).join(' · ')}</p><p>${show.length} products</p><div class=g>${show.slice(0, 24).map(p => `<a href="/product/${p.slug}/"><img loading=lazy width=180 height=180 src="${p.images[0]?.thumbnail || ''}" alt=""><br>${esc(p.name)}<br>${money(p.prices.price)}</a>`).join('')}</div>`));
    }
    const m = u.pathname.match(/^\/product\/([^/]+)\/$/);
    if (m) {
      const p = await cached('p' + m[1], async () => (await wc('/products?slug=' + encodeURIComponent(m[1]))).data[0]);
      if (!p) return send(page('Not found', 'Not found'), 404);
      const V = p.type === 'variable' ? await cached('v' + p.id, () => all('type=variation&parent=' + p.id)) : [];
      const info = Object.fromEntries(V.map(v => [v.id, { price: v.prices.price, stock: v.is_in_stock && v.is_purchasable }]));
      const attrs = p.attributes.filter(a => a.has_variations);
      return send(page(p.name, `<h1>${esc(p.name)}</h1><img width=300 src="${p.images[0]?.src || ''}" alt=""><p id=price>${money(p.prices.price)}</p>${attrs.map(a => `<label>${esc(a.name)} <select data-a="${esc(a.name)}"><option value="">Choose</option>${a.terms.map(t => `<option value="${esc(t.name)}">${esc(t.name)}</option>`).join('')}</select></label> `).join('')}<button id=add>Add to basket</button> <span id=msg></span><div>${p.description}</div>
<script>const P=${JSON.stringify({ id: p.id, simple: p.type === 'simple', vars: p.variations, info }).replace(/</g, '\\u003c')};
const dec=t=>{const e=document.createElement('textarea');e.innerHTML=t;return e.value},sel=[...document.querySelectorAll('select')];
const pick=()=>{const c=sel.map(s=>({attribute:s.dataset.a,value:s.value}));if(P.simple)return{id:P.id};if(c.some(x=>!x.value))return null;
const v=P.vars.find(v=>v.attributes.every(a=>{const x=c.find(k=>k.attribute===dec(a.name));return !a.value||x&&x.value===dec(a.value)}));return v&&{id:v.id,variation:c}};
sel.forEach(s=>s.onchange=()=>{const v=pick();if(v&&P.info[v.id]){price.textContent='£'+(P.info[v.id].price/100).toFixed(2)+(P.info[v.id].stock?'':' (sold out)')}});
add.onclick=()=>{const v=pick();if(!v||(!P.simple&&!P.info[v.id]?.stock)){msg.textContent='Choose an available option';return}
const b=JSON.parse(localStorage.basket||'[]'),k=JSON.stringify(v),e=b.find(x=>JSON.stringify({id:x.id,variation:x.variation})===k);e?e.qty++:b.push({...v,qty:1});localStorage.basket=JSON.stringify(b);msg.textContent='Added'}</script>`));
    }
    if (u.pathname === '/basket') return send(page('Basket', `<h1>Basket</h1><div id=b>Loading</div><form id=f method=post action="/checkout"><input type=hidden name=items><button>Checkout</button></form>
<script>f.items.value=localStorage.basket||'[]';fetch('/api/basket',{method:'POST',body:f.items.value}).then(r=>r.json()).then(d=>b.innerHTML=d.lines.map(l=>'<p>'+l+'</p>').join('')+'<p><b id=total>Total '+d.total+'</b></p>'+d.errors.join('<br>')+'<p>'+d.ms+' ms</p>')</script>`));
    const items = t => JSON.parse(t).map(i => ({ id: +i.id, qty: Math.max(1, Math.min(999, +i.qty | 0)), variation: i.variation }));
    if (u.pathname === '/api/basket' && q.method === 'POST') {
      const t = Date.now(), r = await build(items(await body()));
      return send(JSON.stringify({ ms: Date.now() - t, errors: r.errors, total: money(r.cart.totals.total_price), lines: r.cart.items.map(i => `${i.name} [${i.variation.map(v => v.value).join(', ')}] x ${i.quantity}`) }), 200, { 'content-type': 'application/json' });
    }
    if (u.pathname === '/checkout' && q.method === 'POST') {
      const t = Date.now(), r = await build(items(new URLSearchParams(await body()).get('items')));
      console.log('handoff', Date.now() - t, 'ms', r.errors);
      return send('', 303, { location: `${STORE}/checkout/?session=${r.token}`, 'cache-control': 'no-store' });
    }
    send('', 404);
  } catch (e) { console.error(e); send('Error', 500); }
}).listen(PORT, '127.0.0.1', () => console.log('http://localhost:' + PORT, '->', STORE));

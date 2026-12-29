// Step 1: copies the public shop feed (products, options, categories, brands, attributes) into .cache/store/. Read only, no key.
// Run: node scripts/sync/1-feed.mjs
import fs from 'node:fs'; import path from 'node:path';
export const UA = 'purevaper-storefront/1.0', API = 'https://purevaper.co.uk/wp-json/wc/store/v1', OUT = path.resolve('.cache/store');
export const sleep = ms => new Promise(r => setTimeout(r, ms));
export async function get(url, tries = 4) {
  for (let n = 1; ; n++) {
    try { const r = await fetch(url, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(60000) }); if (r.ok || r.status === 404) return r; throw new Error(String(r.status)); }
    catch (e) { if (n >= tries) throw new Error(`${url}: ${e.message}`); await sleep(1500 * n); }
  }
}
export async function pool(list, n, fn) { let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < list.length) { const k = i++; await fn(list[k], k); } })); }
export async function all(route) {
  const first = await get(`${API}/${route}&page=1`), pages = +first.headers.get('x-wp-totalpages') || 1, total = +first.headers.get('x-wp-total'), out = [await first.json()];
  await pool(Array.from({ length: pages - 1 }, (_, k) => k + 2), 4, async p => { out[p - 1] = await (await get(`${API}/${route}&page=${p}`)).json(); });
  const flat = [...new Map(out.flat().map(x => [x.id, x])).values()]; if (total && flat.length !== total) console.warn(`${route}: ${flat.length} of ${total}`); return flat;
}
if (import.meta.url === `file://${encodeURI(process.argv[1])}` || process.argv[1].endsWith('1-feed.mjs')) {
  fs.mkdirSync(OUT, { recursive: true }); const t = Date.now(), save = (n, d) => { fs.writeFileSync(path.join(OUT, n + '.json'), JSON.stringify(d)); console.log(n, d.length, ((Date.now() - t) / 1000 | 0) + 's'); };
  save('products', await all('products?per_page=100&orderby=menu_order&order=asc'));
  save('categories', await all('products/categories?per_page=100')); save('brands', await all('products/brands?per_page=100')); save('attributes', await (await get(`${API}/products/attributes`)).json());
  save('options', await all('products?type=variation&per_page=100&orderby=id&order=asc'));
  fs.writeFileSync(path.join(OUT, 'read-at.txt'), new Date().toISOString());
}

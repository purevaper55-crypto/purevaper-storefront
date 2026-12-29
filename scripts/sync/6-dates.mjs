// Step 6: for the sitemaps. When each product was last changed in the shop (data/dates.json) and its first photos (data/covers.json).
import fs from 'node:fs'; import { get } from './1-feed.mjs';
const S = 'https://purevaper.co.uk/wp-json/wp/v2/product?per_page=100&orderby=id&order=desc&_fields=id,modified_gmt&page=', out = {}; let n = 1;
for (let p = 1; p <= n; p++) { const r = await get(S + p, 3); n = +(r.headers.get('x-wp-totalpages') ?? 1); for (const x of await r.json()) out[x.id] = x.modified_gmt; }
fs.writeFileSync('data/dates.json', JSON.stringify(out)); console.log(Object.keys(out).length, 'dates');

const covers = {}; for (const f of fs.readdirSync('data/products')) { const p = JSON.parse(fs.readFileSync('data/products/' + f, 'utf8')); if (p.images.length) covers[p.id] = p.images.slice(0, 3).map(i => i.s); }
fs.writeFileSync('data/covers.json', JSON.stringify(covers)); console.log(Object.keys(covers).length, 'with photos');

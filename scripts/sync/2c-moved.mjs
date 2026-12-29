// Old addresses that the store's texts still link to: where do they go on the live shop? Saves data/moved.json (old -> new).
// Run after 3-build.ts (it writes the list), then run 3-build.ts again.
import fs from 'node:fs'; import { UA, pool } from './1-feed.mjs';
const S = 'https://purevaper.co.uk', F = 'data/moved.json', map = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F, 'utf8')) : {}, J = f => JSON.parse(fs.readFileSync(`.cache/store/${f}.json`, 'utf8'));
// Brands and categories too: the shop sends a few of its own addresses on to a longer one, and that longer one is the real one.
const own = [...J('brands'), ...J('categories')].map(x => new URL(x.permalink ?? x.link).pathname), list = [...new Set([...J('cut'), ...own])].filter(u => !(u in map));
const cats = new Map(JSON.parse(fs.readFileSync('data/categories.json', 'utf8')).map(c => [c.slug, c.path]));
await pool(list, 4, async u => { let at = u, st = 0; for (let k = 0; k < 4; k++) { const r = await fetch(S + at, { redirect: 'manual', headers: { 'user-agent': UA } }).catch(() => null); st = r?.status ?? 0; await r?.body?.cancel(); const to = r?.headers.get('location'); if (!to || st < 300 || st > 399) break; const n = new URL(to, S); if (n.hostname !== 'purevaper.co.uk') { st = 0; break; } at = n.pathname; } if (!at.endsWith('/')) at += '/'; if (st === 200 && at.startsWith('/product-category/')) at = cats.get(at.split('/').at(-2)) ?? at; // the shop also answers on short category addresses
  map[u] = st === 200 ? at : ''; });
fs.writeFileSync(F, JSON.stringify(map, null, 0)); console.log(Object.keys(map).length, 'old addresses,', Object.values(map).filter(Boolean).length, 'lead somewhere; dead:', Object.entries(map).filter(x => !x[1]).map(x => x[0]).slice(0, 25));

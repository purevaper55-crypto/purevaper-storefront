// Step 2: reads each public page once for what the feed leaves out: Google title and description, FAQs, multi-buy prices, long category text.
// Can be stopped and started again: pages already read are skipped. Run: node scripts/sync/2-pages.mjs
import fs from 'node:fs'; import path from 'node:path'; import { get, pool, OUT } from './1-feed.mjs';
const J = f => JSON.parse(fs.readFileSync(path.join(OUT, f + '.json'), 'utf8')), FILE = path.join(OUT, 'pages.jsonl');
export const un = s => String(s ?? '').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&nbsp;/g, ' ').replace(/&pound;/g, '£').replace(/&ndash;/g, '–').replace(/&mdash;/g, '—').replace(/&rsquo;/g, '’').replace(/&lsquo;/g, '‘').replace(/&ldquo;/g, '“').replace(/&rdquo;/g, '”').replace(/&hellip;/g, '…').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
export const txt = s => un(String(s ?? '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
function read(h) {
  const m = (re, k = 1) => h.match(re)?.[k], o = { title: un(m(/<title>([\s\S]*?)<\/title>/) ?? '').trim(), desc: un(m(/<meta name="description" content="([^"]*)"/) ?? ''), robots: m(/<meta name="robots" content="([^"]*)"/) ?? '', canon: m(/<link rel="canonical" href="([^"]*)"/) ?? '' };
  for (const [, s] of h.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) { try { const j = JSON.parse(s); for (const n of j['@graph'] ?? [j]) if (n['@type'] === 'FAQPage') o.faq = n.mainEntity.map(q => [txt(q.name), String(q.acceptedAnswer?.text ?? '')]); } catch {} }
  const t = [...h.matchAll(/<tr class="pvbo-tier-row" data-qty="(\d+)">([\s\S]*?)<\/tr>/g)].map(([, q, b]) => { const s = txt(b), v = s.match(/£\s?([\d.,]+)\s*bundle total/i); return [+q, v ? Math.round(+v[1].replace(/,/g, '') * 100) : null, s]; }); if (t.length) o.tiers = t;
  return o;
}
const jobs = [...J('categories').map(c => ['c', c.id, c.permalink]), ...J('brands').map(b => ['b', b.id, b.permalink ?? b.link]), ...J('products').sort((a, b) => b.is_in_stock - a.is_in_stock).map(p => ['p', p.id, p.permalink])];
const done = new Set(fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8').split('\n').filter(Boolean).map(l => { const x = JSON.parse(l); return x.k + x.id; }) : []), todo = jobs.filter(([k, id, u]) => u && !done.has(k + id)), t0 = Date.now(); let n = 0, bad = 0;
console.log(jobs.length, 'pages,', todo.length, 'to read');
await pool(todo, 4, async ([k, id, url]) => {
  try {
    const r = await get(url, 3), h = await r.text(), o = { k, id, url, status: r.status, end: r.url === url ? undefined : r.url, ...read(h) };
    if (k === 'c') { fs.mkdirSync(path.join(OUT, 'cat'), { recursive: true }); fs.writeFileSync(path.join(OUT, 'cat', id + '.html'), h); }
    fs.appendFileSync(FILE, JSON.stringify(o) + '\n');
  } catch (e) { bad++; console.log('missed', url, e.message); }
  if (++n % 200 === 0) console.log(n, 'read', ((Date.now() - t0) / 60000).toFixed(1) + ' min');
});
console.log('finished', n, 'missed', bad, ((Date.now() - t0) / 60000).toFixed(1) + ' min');

// Step 4: reads the info pages, blog posts and blog categories, with each page's own Google title and description. Read only.
import fs from 'node:fs'; import path from 'node:path'; import { get, pool } from './1-feed.mjs';
const D = '.cache/content', A = 'https://purevaper.co.uk/wp-json/wp/v2/'; fs.mkdirSync(path.join(D, 'html'), { recursive: true });
const all = async q => { let out = []; for (let p = 1; ; p++) { const r = await get(`${A}${q}&per_page=50&page=${p}`, 3), d = await r.json(); out = out.concat(d); if (p >= +(r.headers.get('x-wp-totalpages') ?? 1)) return out; } };
const [pages, posts, cats] = [await all('pages?_embed=1'), await all('posts?_embed=1'), await all('categories?hide_empty=1')];
for (const [f, d] of [['pages', pages], ['posts', posts], ['cats', cats]]) fs.writeFileSync(path.join(D, f + '.json'), JSON.stringify(d));
const jobs = [...pages, ...posts].map(p => [p.slug, p.link]).concat(cats.map(c => ['category__' + c.slug, c.link])); let bad = 0;
await pool(jobs, 4, async ([f, u]) => { try { fs.writeFileSync(path.join(D, 'html', f + '.html'), await (await get(u, 3)).text()); } catch (e) { bad++; console.log('missed', u, e.message); } });
console.log(pages.length, 'pages,', posts.length, 'posts,', cats.length, 'blog categories,', bad, 'missed');

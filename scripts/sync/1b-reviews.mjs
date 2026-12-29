// Copies the public product reviews (name, stars, words, date). Read only. Run: node scripts/sync/1b-reviews.mjs
import fs from 'node:fs'; import path from 'node:path'; import { all, OUT } from './1-feed.mjs';
const r = (await all('products/reviews?per_page=100')).map(x => ({ id: x.id, p: x.product_id, by: x.reviewer, stars: x.rating, text: x.review, date: x.date_created }));
fs.writeFileSync(path.join(OUT, 'reviews.json'), JSON.stringify(r)); console.log(r.length, 'reviews');

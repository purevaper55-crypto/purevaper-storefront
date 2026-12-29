// Someone looks for a vape the shop does not sell (disposables): name the closest thing it does sell. Rows: [words, name, address] from data/instead.json.
const SKIP = /^(puffs?|vapes?|disposables?|kits?|pods?|price|uk|box|of|the|bar|in|review|flavou?rs?|buy)$/;
const plain = s => s.toLowerCase().replace(/&/g, ' and ').replace(/(\d)[,.](\d{3})/g, '$1$2').replace(/(\d+)k\b/g, '$1000').replace(/[^a-z0-9]+/g, ' ').trim().split(' ');
export function instead(q, rows) {
  const w = plain(q).filter(x => x.length > 1 && !SKIP.test(x)); if (!w.length) return null; let best = null, top = 0;
  for (const r of rows) { const h = plain(r[0]), n = w.filter(x => h.some(y => y === x || (x.length > 3 && y.startsWith(x)))).length, s = n / w.length - h.length / 1000; if (n && n / w.length >= .6 && s > top) { top = s; best = r; } }
  return best && { name: best[1], path: best[2] };
}

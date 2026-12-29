// The basket sum, the same way WooCommerce does it: only ONE kind of offer counts per basket. The shop's own snippets (35, 44 and 46) work like this:
//   1. Buy More, Save More: every product that reached a step gets it ("more").
//   2. A brand offer where different products count together (data/basket-deals.json): only the best one ("brand").
//   Which of the two? The shop compares the brand saving with the saving on ONE product only: the first in the basket that reached a step, whole packs only.
//   So the smaller discount can win. That is how the live checkout charges, so the basket here must say the same (check: scripts/check_mixed.py).
//   3. Pods + kit, both at a percentage off, when that saves more than the winner (off until it exists in WooCommerce).
import type { Tier } from "./store/types"; import { cost, step } from "./money.ts";
export type Priced = { id: number; price: number; tiers: Tier[]; q: number; grp?: number; mates?: number[] };
export type Sum = { sum: number; line: number[]; kind: "" | "more" | "brand" | "pair"; grp: number; /** another offer was reached but does not count */ lost: boolean };
export const cut = (p: number, off: number) => Math.round((p * (100 - off)) / 100);
/** What the shop's engine counts as the Buy More saving: the first product to reach a step, whole packs only. */
function first(l: Priced[]) {
  const seen = new Map<number, number>(), t = (x: Priced) => (x.grp ? [] : x.tiers);
  const x = l.find(y => { const n = (seen.get(y.id) ?? 0) + y.q; seen.set(y.id, n); return step(t(y), n); }); if (!x) return 0;
  const mine = l.filter(y => y.id === x.id), n = mine.reduce((a, y) => a + y.q, 0), [q, p] = step(x.tiers, n)!, packs = Math.floor(n / q); let left = packs * q, was = 0;
  for (const y of mine) { const k = Math.min(left, y.q); was += k * y.price; left -= k; } return Math.max(0, was - packs * p);
}
export function price(l: Priced[], off = 0): Sum {
  const add = (a: number[]) => a.reduce((x, y) => x + y, 0), full = l.map(x => x.q * x.price), all = add(full), count = (x: Priced) => add(l.filter(y => (x.grp ? y.grp === x.grp : y.id === x.id)).map(y => y.q)), tier = l.map(x => cost(x, x.q, count(x)));
  type Way = { kind: Sum["kind"]; grp: number; line: number[]; sum: number }; const way = (kind: Sum["kind"], grp: number, line: number[]): Way => ({ kind, grp, line, sum: add(line) }), none = way("", 0, full);
  const more = way("more", 0, l.map((x, i) => (x.grp ? full[i] : tier[i]))), brand = [...new Set(l.map(x => x.grp ?? 0).filter(Boolean))].map(g => way("brand", g, l.map((x, i) => (x.grp === g ? tier[i] : full[i])))).reduce((a, w) => (w.sum < a.sum ? w : a), none);
  const one = first(l); let best = all - brand.sum >= one ? brand : more; const reached = [more, brand].filter(w => w.sum < all).length; let pairs = 0;
  if (off) { const left = l.map(x => x.q), used = l.map(() => 0); l.forEach((x, i) => l.forEach((y, j) => { if (j <= i || !x.mates?.includes(y.id)) return; const n = Math.min(left[i], left[j]); left[i] -= n; left[j] -= n; used[i] += n; used[j] += n; })); const w = way("pair", 0, l.map((x, i) => full[i] - used[i] * (x.price - cut(x.price, off)))); if (w.sum < all) pairs = 1; if (w.sum < best.sum) best = w; }
  return { sum: best.sum, line: best.line, kind: best.kind, grp: best.grp, lost: reached + pairs > 1 };
}

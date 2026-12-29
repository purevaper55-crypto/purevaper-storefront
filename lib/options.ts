// Which option (WooCommerce variation) a set of choices means, and what is in stock.
import type { Img, Opt, Product } from "./store/types";
export type Pick = Pick0; type Pick0 = { id: number; slug: string; name: string; price: number; was: number; stock: boolean; axes: Product["axes"]; main: number | null; opts: Opt[]; images: Img[]; tiers: Product["tiers"]; grp?: number; mates?: number[]; max?: number };
export const fits = (o: Opt, sel: (number | null)[]) => o.v.every((x, i) => x === null || sel[i] === null || x === sel[i]);
export const find = (p: Pick0, sel: (number | null)[]) => p.opts.filter(o => fits(o, sel)).sort((a, b) => +b.stock - +a.stock)[0] ?? null;
export const has = (p: Pick0, axis: number, term: number) => p.opts.some(o => o.stock && (o.v[axis] === term || o.v[axis] === null));
/** The first choices that can be bought, starting from wanted ones. */
export function settle(p: Pick0, sel: (number | null)[]) {
  if (find(p, sel)?.stock) return sel; const o = p.opts.find(o => o.stock && (p.main === null || o.v[p.main] === null || o.v[p.main] === sel[p.main])) ?? null;
  return o ? sel.map((x, i) => (i === p.main ? x : o.v[i] ?? x ?? 0)) : sel;
}
export function start(p: Pick0): (number | null)[] {
  if (!p.axes.length) return []; const o = p.opts.find(o => o.stock) ?? p.opts[0]; if (p.main !== null) { const k = p.axes[p.main].terms.findIndex((_, i) => has(p, p.main!, i)); return settle(p, p.axes.map((_, i) => (i === p.main ? Math.max(0, k) : 0))); }
  return p.axes.map((_, i) => o?.v[i] ?? 0);
}
/** The photo of one flavour or colour, or null when the store has none of its own. */
export const photo = (p: Pick0, term: number) => (p.main === null ? null : p.opts.find(o => o.v[p.main!] === term && o.img !== null)?.img ?? null);
export const many = (n: number, one: string, more: string) => `${n} ${n === 1 ? one : more}`;
/** "flavour" becomes "flavours"; "nicotine shots" stays. */
export const plural = (w: string) => (w.endsWith("s") ? w : w + "s");

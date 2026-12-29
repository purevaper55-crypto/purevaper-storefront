// Filters. They come from the products themselves, so each category only offers choices that mean something there.
import type { Item } from "./store/types";
export type Group = { k: string; name: string; q: string; opts: { v: string; name: string; test: (i: Item) => boolean }[] };
export const BANDS: [string, string, number, number][] = [["600", "Under 1,000", 0, 999], ["1K to 5K", "1,000 to 5,000", 1000, 5999], ["6K to 9K", "6,000 to 9,000", 6000, 9999], ["10K to 12K", "10,000 to 12,000", 10000, 14999], ["15K to 25K", "15,000 to 25,000", 15000, 29999], ["30K to 60K", "30,000 to 60,000", 30000, 100000]];
const PRICE: [number, number][] = [[0, 300], [300, 600], [600, 900], [900, 1200], [1200, 2000], [2000, 3500], [3500, 1e9]], pound = (p: number) => (p % 100 ? "£" + (p / 100).toFixed(2) : "£" + p / 100);
export function groups(l: Item[]): Group[] {
  const g: Group[] = [], uniq = <T,>(a: T[]) => [...new Set(a)], n = (f: (i: Item) => boolean) => l.filter(f).length, add = (k: string, name: string, q: string, opts: Group["opts"], least = 2) => { const o = opts.filter(x => n(x.test)); if (o.length >= least) g.push({ k, name, q, opts: o }); };
  add("b", "Brand", "brand", uniq(l.map(i => i.b).filter(Boolean)).sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase())).map(b => ({ v: b, name: b, test: i => i.b === b })));
  if (n(i => !!i.pf) > 5) add("k", "Puff count", "puffs", BANDS.map(([s, , a, b], k) => ({ v: String(k), name: s, test: i => !!i.pf && i.pf >= a && i.pf <= b })));
  if (n(i => !!i.ml) > 5) add("m", "Bottle size", "size", uniq(l.flatMap(i => i.ml ?? [])).sort((a, b) => a - b).map(v => ({ v: String(v), name: v + "ml", test: i => i.ml === v })));
  if (n(i => !!i.mg?.length) > 5) add("s", "Nicotine strength", "strength", uniq(l.flatMap(i => i.mg ?? [])).sort((a, b) => a - b).map(v => ({ v: String(v), name: v + "mg", test: i => !!i.mg?.includes(v) })));
  if (n(i => !!i.oh?.length) > 2) add("r", "Resistance", "resistance", uniq(l.flatMap(i => i.oh ?? [])).sort((a, b) => parseFloat(a) - parseFloat(b)).map(v => ({ v, name: v, test: i => !!i.oh?.includes(v) })));
  add("p", "Price", "price", PRICE.map(([a, b]) => ({ v: `${a}-${b > 1e8 ? "" : b}`, name: !a ? `Under ${pound(b)}` : b > 1e8 ? `${pound(a)} and over` : `${pound(a)} to ${pound(b - 1)}`, test: i => i.p >= a && i.p < b })));
  add("o", "Offers", "offers", [{ v: "multi", name: "Multi-buy", test: i => !!i.t?.length }, { v: "sale", name: "On sale", test: i => i.w > i.p }, { v: "stock", name: "In stock", test: i => !i.out }], 1);
  return g;
}
export type Tank = { k: string; v: string; label: string; long: string; n: number; f: number; id: number | null };
/** The liquid tanks at the top: puffs for vapes, bottle size or strength for liquids. The more there is in it, the higher the liquid. */
export function tanks(l: Item[]): { title: string; hint: string; list: Tank[] } | null {
  const g = groups(l), most = (k: string, f: (i: Item) => boolean) => { const x = g.find(y => y.k === k); return x && l.filter(f).length >= l.length * 0.5 ? x : null; };
  const used = new Set<number>(), shot = (t: (i: Item) => boolean) => { const i = l.find(i => t(i) && !i.out && i.c && (i.c as number[]).length < 4 && !used.has(i.id)) ?? l.find(i => t(i) && i.c && !used.has(i.id)); if (i) used.add(i.id); return i?.id ?? null; };
  const puffs = most("k", i => !!i.pf), size = most("m", i => !!i.ml), mg = most("s", i => !!i.mg?.length), x = puffs ?? (size && size.opts.length > 1 ? size : mg); if (!x) return null;
  let o = x.opts.map(y => ({ y, n: l.filter(y.test).length })); if (o.filter(x => x.n > 2).length > 1) o = o.filter(x => x.n > 2); if (o.length > 6) o = [...o].sort((a, b) => b.n - a.n).slice(0, 6).sort((a, b) => parseFloat(a.y.v) - parseFloat(b.y.v)); if (o.length < 2) return null;
  const F = [20, 32, 44, 56, 63, 100], top = o.length - 1;
  return { title: x.k === "k" ? "How many puffs?" : x.k === "m" ? "Which size?" : "Which strength?", hint: `Tap a tank to see what is in it`, list: o.map(({ y, n }, k) => ({ k: x.k, v: y.v, label: y.name, long: x.k === "k" ? BANDS[+y.v][1] + " puffs" : y.name, n, f: x.k === "k" ? F[+y.v] : (k === top ? 100 : Math.round(20 + (k / top) * 48)), id: shot(y.test) })) };
}
/** Flavour words shoppers type most, kept when enough products here have them. */
export const words = (l: Item[]) => ["Blue Razz", "Cherry", "Watermelon", "Mango", "Grape", "Mint", "Cola", "Strawberry"].filter(w => l.filter(i => (i.n + " " + (i.fl ?? []).join(" ")).toLowerCase().includes(w.toLowerCase())).length > 2).slice(0, 7);

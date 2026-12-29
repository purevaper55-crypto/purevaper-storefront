// The shop's data. Every page starts from the copy in data/ and refreshes from WooCommerce every 15 minutes: prices, stock, and
// anything added, changed or taken off there (live.ts).
// If WooCommerce does not answer, the last known copy is shown, so the shop never goes blank.
// PV_DATA=snapshot turns the refresh off (used by the checks, so they do not load the live shop).
import "server-only";
import fs from "node:fs"; import path from "node:path"; import { cache } from "react";
import type { Brand, Category, Item, Link, Product } from "./types.ts";
import { toItem, toProduct, type Extra, type Raw } from "./transform.ts";
import { api, every, feed, freshOne, Gone, LIVE, shopBrands, shopCats, type Fresh, type Group, type Now } from "./live.ts";
import { isDisposable, SHOW_DISPOSABLES } from "./rules.ts"; import { clean, dash, name, strip, un } from "./text.ts"; import { MADE, PLANNED } from "./planned.ts"; import { WORDS } from "./page-text.ts";

const read = <T,>(f: string): T => JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", f), "utf8"));
const once = <T,>(f: () => T) => { let v: T | undefined; return () => (v ??= f()); };
const copy = once(() => read<Item[]>("catalogue.json")), extras = once(() => read<Record<string, Extra>>("extras.json"));
export const meta = once(() => read<{ readAt: string; pages: [string, string][]; left: string[] }>("meta.json"));
const cuts = once(() => read<Record<string, [number, number, number]>>("cutouts.json"));

// ---- What changed in WooCommerce since the copy (live.ts). ready() reads it; everything below then works with the shop as it is now. ----
type Shift = { ver: string; fresh: Map<number, Fresh>; gone: Set<number>; cats: Group[]; brands: Group[] };
let shift: Shift = { ver: "", fresh: new Map(), gone: new Set(), cats: [], brands: [] };
/** Remembers a sum until the shop changes. */
const kept = <T,>(f: () => T) => { let v: T, at: string | undefined; return () => { if (at !== shift.ver) { v = f(); at = shift.ver; } return v; }; };
const marks = once(() => read<Record<string, string>>("marks.json")), copyCats = once(() => read<Category[]>("categories.json")), copyBrands = once(() => read<Brand[]>("brands.json")), brandIds = once(() => new Set(read<number[]>("brand-ids.json")));
/** Call this first in every page: it lets new products, categories and brands in. Prices and stock come back with it. */
export const ready = (): Promise<Now> => { if (!LIVE) return NONE; if (!held || Date.now() - held.at > 60000) held = { at: Date.now(), now: look() }; return held.now; };
/** Many pages can refresh at the same moment: they share one look at the shop, for a minute at most. */
let held: { at: number; now: Promise<Now> } | undefined; const NONE = Promise.resolve<Now>({});
const look = async (): Promise<Now> => {
  try {
    const now = await feed(), ids = Object.keys(now), had = Object.keys(marks()); if (ids.length < had.length * 0.8) throw new Error("only part of the shop answered");
    const todo = ids.filter(i => marks()[i] !== now[i][3]), gone = had.filter(i => !now[i]), ver = [...todo.map(i => i + now[i][3]), ...gone].join() || "copy";
    const [cats, brands] = await Promise.all([shopCats(), shopBrands()]), newCats = cats.filter(c => !copyCats().some(x => x.id === c.id)), newBrands = brands.filter(b => !brandIds().has(b.id)), full = [ver, ...newCats.map(c => "c" + c.id + c.name), ...newBrands.map(b => "b" + b.id + b.name)].join();
    if (full !== shift.ver) {
      const got = new Map<number, Fresh>(); let missed = false; for (let k = 0; k < todo.length; k += 4) (await Promise.all(todo.slice(k, k + 4).map(i => freshOne(+i, now[i][3], !!marks()[i]).then(f => [+i, f] as const).catch(e => { missed = true; console.warn("new product not read yet:", i, (e as Error).message); return null; })))).forEach(x => x && got.set(...x));
      shift = { ver: full + (missed ? " part " + Date.now() : ""), fresh: got, gone: new Set(gone.map(Number)), cats: newCats, brands: newBrands };
    }
    return now;
  } catch (e) { console.warn("the last copy:", (e as Error).message); held = undefined; return {}; }
};
const rank = (i: Item) => (i.out ? 4 : 0) + (i.t || i.w > i.p ? 0 : 1);
const base = kept((): Item[] => { const { fresh, gone } = shift; if (!fresh.size && !gone.size) return copy(); const l = copy().filter(i => !gone.has(i.id) && !fresh.has(i.id)); for (const [id, f] of fresh) { const c = cuts()[id]; l.push(c ? { ...f.item, c, i: undefined } : f.item); } return l.sort((a, b) => rank(a) - rank(b) || b.id - a.id); });
const bySlug = kept(() => new Map(base().map(i => [i.slug, i])));
/** Puts new and changed products in the categories or brands they now belong to. */
function place<T extends Category | Brand>(l: T[], ids: (f: Fresh) => number[], also: (c: T, f: Fresh) => boolean): T[] {
  const { fresh, gone } = shift; if (!fresh.size && !gone.size) return l; const order = new Map(base().map((i, k) => [i.id, k])), kids = new Map(l.map(c => [c.id, c.kids])), tree = (id: number): number[] => [id, ...(kids.get(id) ?? []).flatMap(tree)];
  for (const c of l) { const t = new Set(tree(c.id)); let hit = false; const own = c.items.filter(i => !gone.has(i) && !fresh.has(i)); if (own.length !== c.items.length) hit = true; for (const [id, f] of fresh) if (ids(f).some(x => t.has(x)) || also(c, f)) { own.push(id); hit = true; } if (hit) c.items = own.sort((a, b) => order.get(a)! - order.get(b)!); }
  return l;
}
/** A category or brand made in WordPress after the last copy. */
const born = (g: Group, l: { id: number; kids: number[] }[]) => { l.find(c => c.id === g.parent)?.kids.push(g.id); const t = strip(g.text); return { id: g.id, slug: g.slug, name: dash(g.name), path: g.path, parent: g.parent, seo: { title: `${dash(g.name)} | Pure Vaper`, desc: t.slice(0, 155) }, intro: g.text ? clean(g.text, () => true) : "", guide: [], faq: [], items: [], kids: shift.cats.concat(shift.brands).filter(x => x.parent === g.id && l.some(c => c.id === x.id)).map(x => x.id) }; };

function fresh(i: Item, now: Now): Item {
  const l = now[i.id]; if (!l) return i; const [p, w, s] = l, same = p === i.p || !p; if (same && Math.max(w, p) === i.w && !!i.out === !s) return i;
  const n: Item = { ...i }; if (p) { n.p = p; n.w = Math.max(w, p); } if (s) delete n.out; else n.out = 1;
  if (!same && n.t) { n.t = n.t.filter(([q, t]) => t < q * n.p); if (!n.t.length) delete n.t; } return n;
}
/** Every product, as cards, in shop order. */
export const catalogue = cache(async (): Promise<Item[]> => {
  if (!LIVE) return base(); const now = await ready(); return inOrder(base().map(i => fresh(i, now)));
});
const index = cache(async () => new Map((await catalogue()).map(i => [i.id, i])));

// ---- Categories and brands ----
const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "").replace(/(vapes?|pods|eliquid|ejuice)$/, "");
export const categories = kept((): Category[] => {
  const real = read<Category[]>("categories.json"); for (const g of shift.cats) real.push({ ...born(g, real), order: 900 } as Category);
  place(real, f => f.cats, (c, f) => /\/vape-brands\/./.test(c.path) && !!f.item.b && key(c.name) === key(f.item.b)); // as in scripts/sync/3-build.ts
  const by = new Map(real.map(c => [c.path, c])), items = base();
  for (const [k, [title, at, brand, mg]] of PLANNED.entries()) {
    if (by.has(at)) continue; const up = by.get(at.replace(/[^/]+\/$/, ""))!, inside = new Set(up.items);
    const has = (i: Item) => inside.has(i.id) && (mg ? !!i.mg?.includes(mg) : brand!.some(b => i.b.toLowerCase() === b.toLowerCase() || i.n.toLowerCase().startsWith(b.toLowerCase() + " ")));
    const c: Category = { id: -(k + 1), slug: at.split("/").at(-2)!, name: title, path: at, parent: up.id, order: 999, seo: { title: `${title} | Pure Vaper`, desc: "" }, intro: "", guide: [], faq: [], items: items.filter(has).map(i => i.id), kids: [], made: mg ? "strength" : "brand" };
    if (c.items.length) { real.push(c); by.set(at, c); }
  }
  for (const [k, m] of MADE.entries()) {
    if (by.has(m.path)) continue; const pool = new Set(m.in.flatMap(p => by.get(p)!.items)), rx = new RegExp(m.rx, "i"), named = items.filter(i => pool.has(i.id) && rx.test(i.n)), rest = m.kind === "flavour" ? items.filter(i => pool.has(i.id) && !rx.test(i.n) && i.fl?.some(f => rx.test(f))) : [], pod = (i: Item) => /\b(pods?|cartridges?)\b/i.test(i.n) && !/\bkit\b/i.test(i.n);
    const l = m.kind === "series" ? [...named.filter(i => !pod(i)), ...named.filter(pod)] : [...named, ...rest], c: Category = { id: -(k + 1001), slug: m.path.split("/").at(-2)!, name: m.name, path: m.path, parent: by.get(m.in[0])!.id, order: 999, seo: { title: `${m.name} | Pure Vaper`, desc: "" }, intro: "", guide: [], faq: [], items: l.map(i => i.id), kids: [], made: m.kind, ...(m.kind === "flavour" ? { mark: m.rx } : {}) };
    if (c.items.length) { real.push(c); by.set(m.path, c); }
  }
  // Words for pages the shop has none for. A page with its own words, title or description keeps them.
  for (const c of real) { const w = WORDS[c.path]; if (!w) continue; if (c.made && w.title) c.seo.title = w.title; if (!c.seo.desc) c.seo.desc = w.desc; if (!strip(c.intro) && !c.guide.length && !c.faq.length) { c.intro = w.intro; c.guide = (w.guide ?? []).map(([h, l]) => [h, l.map(x => ["p", x] as [string, string])]); c.faq = w.faq ?? []; } }
  return real;
});
export const brands = kept(() => { const l = read<Brand[]>("brands.json"); for (const g of shift.brands) l.push(born(g, l) as Brand); return place(l, f => f.brands, (b, f) => !!f.item.b && b.name.toLowerCase() === f.item.b.toLowerCase()); });
export const category = (p: string) => categories().find(c => c.path === p), brand = (p: string) => brands().find(b => b.path === p);
const byId = kept(() => new Map(categories().map(c => [c.id, c])));
export const trail = (c: Category): Category[] => { const up = byId().get(c.parent); return up ? [...trail(up), c] : [c]; };
export const inside = (c: { kids: number[] }) => c.kids.map(k => byId().get(k)!).filter(k => k?.items.length);
export const beside = (c: Category) => categories().filter(k => k.parent === c.parent && k.id !== c.id && k.items.length);
/** Cards for a list of product ids: in stock first, otherwise in shop order. */
/** In stock first, then in stock without a photo, then sold out. */
const inOrder = (l: Item[]) => { const low = (i: Item) => (i.out ? 2 : i.i || i.c ? 0 : 1); return [0, 1, 2].flatMap(k => l.filter(i => low(i) === k)); };
export async function cards(ids: number[]) { const m = await index(), l = ids.map(i => m.get(i)).filter((i): i is Item => !!i); return inOrder(l); }
export const listOf = async (key: string) => { await ready(); const [k, id] = [key[0], +key.slice(1)]; if (key === "all") return catalogue(); const c = k === "c" ? byId().get(id) : k === "b" ? brands().find(b => b.id === id) : null; return c ? cards(c.items) : null; };

// ---- Links between pages (docs/reports/seo-category-report-2026-12-25.pdf) ----
const LISTS = /vape-brands|best-selling|box-offers|3-for-/;
const ofItem = kept(() => { const m = new Map<number, Category[]>(); for (const c of categories()) if (!LISTS.test(c.path)) for (const i of c.items) m.set(i, [...(m.get(i) ?? []), c]); return m; });
/** The pages a product belongs on, closest first: its device range, its brand's page of that kind, its flavours, then its category. */
export function hubs(p: { id: number; name: string }): Link[] {
  const l = (ofItem().get(p.id) ?? []).filter(c => c.items.length > 2), of = (k: Category["made"]) => l.filter(c => c.made === k), flav = of("flavour").filter(c => new RegExp(c.mark!, "i").test(p.name)).sort((a, b) => a.items.length - b.items.length).slice(0, 3), own = l.filter(c => !c.made && c.path.split("/").length > 4).sort((a, b) => a.items.length - b.items.length).slice(0, 2);
  return [...of("series"), ...of("brand"), ...flav, ...(flav.length || of("series").length ? own.slice(0, 1) : own)].map(c => ({ name: c.name, path: c.path }));
}
/** The pages a set of products has most in common, for guides and brand pages. */
export function common(ids: number[], share = 0.4, n = 5): Link[] {
  if (!ids.length) return []; const own = new Set(ids);
  return categories().filter(c => !LISTS.test(c.path) && c.items.length > 2).map(c => ({ c, s: c.items.filter(i => own.has(i)).length })).filter(x => x.s >= Math.max(1, ids.length * share)).sort((a, b) => b.s / b.c.items.length - a.s / a.c.items.length).slice(0, n).map(({ c }) => ({ name: c.name, path: c.path }));
}
/** The brands with most in a list, each linked to its one main page. */
export function brandsIn(l: Item[], n = 10): Link[] { const m = new Map<string, number>(); for (const i of l) if (i.b && !i.out) m.set(i.b, (m.get(i.b) ?? 0) + 1); return [...m].sort((a, b) => b[1] - a[1]).map(([b]) => brands().find(x => x.name === b)).filter((b): b is Brand => !!b).slice(0, n).map(b => ({ name: b.name, path: b.path })); }
/** Products people already find on Google (scripts/popular.py), most first. Their pages get an extra plain link from their brand and category. */
const FOUND = once(() => read<Record<string, number>>("popular.json"));
export const known = (l: Item[], n = 8): Link[] => l.filter(i => !i.out && FOUND()[i.id]).sort((a, b) => FOUND()[b.id] - FOUND()[a.id]).slice(0, n).map(i => ({ name: i.n, path: `/product/${i.slug}/` }));
/** The shop's own table of facts for a product, from the last copy. */
export const specsOf = (id: number) => { const f = shift.fresh.get(id); if (f) return f.specs; try { return read<Product>(`products/${id}.json`).specs; } catch { return []; } };
export const wordsOf = (id: number) => { const f = shift.fresh.get(id); if (f) return f.words; try { const p = read<Product>(`products/${id}.json`); return strip(p.lead + " " + p.html); } catch { return ""; } };

/** When each product was last changed in the shop (scripts/sync/6-dates.mjs). */
export const dates = kept(() => { const d = read<Record<string, string>>("dates.json"); for (const [id, f] of shift.fresh) if (f.date) d[id] = f.date; return d; });
/** [words, name, address]: what to offer for vapes the shop does not sell (scripts/redirects.py). */
export const notSold = once(() => read<[string, string, string][]>("instead.json"));
const covers = once(() => read<Record<string, string[]>>("covers.json"));
/** The first photos of a product, for the sitemaps, without opening its file. */
export const photosOf = (id: number) => covers()[id] ?? shift.fresh.get(id)?.photos ?? [];

// ---- One product ----
const alive = kept(() => new Set(["/", "/shop/", "/brands/", ...base().map(i => `/product/${i.slug}/`), ...categories().map(c => c.path), ...brands().map(b => b.path), ...meta().pages.map(p => p[0])]));
export const exists = (p: string) => alive().has(p.replace(/[?#].*$/, ""));
export const product = cache(async (slug: string): Promise<Product | null> => {
  await ready(); const known = bySlug().get(slug), saved = known && marks()[known.id] ? read<Product>(`products/${known.id}.json`) : null; if (!LIVE) return saved;
  try {
    const raw = known ? (await api<Raw>("/" + known.id, ["store", "p" + known.id])).data : (await api<Raw[]>("?slug=" + encodeURIComponent(slug), ["store"])).data[0]; if (!raw) return saved;
    if (!SHOW_DISPOSABLES && isDisposable(un(raw.name), raw.categories.map(c => c.slug), raw.slug)) return null;
    const kids = raw.type === "variable" ? await every<Raw>(`?type=variation&parent=${raw.id}&per_page=100`, ["store", "p" + raw.id]) : [];
    const p = toProduct(raw, kids, extras()[raw.id] ?? shift.fresh.get(raw.id)?.extra ?? {}, saved?.reviews ?? [], exists); if (saved && saved.short === saved.name) p.short = name(raw.name); return p;
  } catch (e) { if (e instanceof Gone) return null; console.warn("product from the last copy:", slug, (e as Error).message); return saved; }
});
export const asItem = (p: Product) => toItem(p, cuts()[p.id]);
/** Other products a shopper of this one may want: same brand and kind first, then the same category. */
export async function similar(p: Product) {
  const m = await index(), own = categories().filter(c => c.id > 0 && p.cats.includes(c.id) && !/vape-brands|best-selling|box-offers|3-for-/.test(c.path)).sort((a, b) => a.items.length - b.items.length), pool = own[0]?.items ?? [], live = (ids: number[]) => ids.map(i => m.get(i)).filter((i): i is Item => !!i && !i.out && i.id !== p.id);
  const same = live(brands().find(b => b.path === p.brand?.path)?.items ?? []), near = new Set(pool), found = [...same].filter(i => near.has(i.id) && FOUND()[i.id]).sort((a, b) => FOUND()[b.id] - FOUND()[a.id]).slice(0, 2), brandFirst = [...new Set([...found, ...same.filter(i => near.has(i.id)), ...same.filter(i => !near.has(i.id))])].slice(0, 5), used = new Set(brandFirst.map(i => i.id));
  return { brand: brandFirst, near: live(pool).filter(i => !used.has(i.id) && i.b !== p.brand?.name).slice(0, 5), cat: own[0] ?? null };
}

// ---- Pods + kit ----
const pairs = once(() => read<{ kits: Record<string, number[]> }>("pairs.json").kits);
export const isKit = (id: number) => id in pairs();
/** The pods of a kit or the kits of a pack of pods, while that deal is switched on. */
export const mates = (id: number): number[] | undefined => { if (!Number(process.env.NEXT_PUBLIC_PAIR_OFF ?? 0)) return; const k = pairs()[id] ?? Object.entries(pairs()).filter(([, v]) => v.includes(id)).map(([x]) => +x); return k.length ? k : undefined; };

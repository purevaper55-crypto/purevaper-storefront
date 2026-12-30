// Turns a product as WooCommerce's public feed gives it into the product this site shows.
// Used by the copy script (scripts/sync/3-build.ts) and by the live site when it refreshes a page.
import type { Axis, Img, Item, Opt, Product, Review, Tier } from "./types.ts";
import { clean, dash, first, line, local, name, slugify, strip, un } from "./text.ts";
import { UPLOADS, SITE } from "./rules.ts";

export type RawImg = { src: string; srcset?: string; thumbnail?: string };
export type Raw = {
  id: number; name: string; slug: string; type: string; permalink: string; description: string; short_description: string; on_sale: boolean;
  prices: { price: string; regular_price: string; price_range: null | { min_amount: string; max_amount: string } };
  images: RawImg[]; categories: { id: number; name: string; slug: string }[]; brands: { id: number; name: string; slug: string; link: string }[];
  attributes: { name: string; taxonomy: string | null; has_variations: boolean; terms: { name: string; slug: string }[] }[];
  variations: { id: number; attributes: { name: string; value: string | null }[] }[];
  is_purchasable: boolean; is_in_stock: boolean; parent: number; sold_individually?: boolean; add_to_cart?: { maximum?: number };
};
export type Extra = { /** products that count together towards one multi-buy price */ grp?: number; title?: string; desc?: string; faq?: [string, string][]; tiers?: [number, number | null, string][] };

const rel = (u: string) => u.replace(/^https?:\/\/([\w-]+\.)?purevaper\.co\.uk\/wp-content\/uploads\//, "");
export function img(r: RawImg): Img {
  const s = rel(r.src), dot = s.lastIndexOf("."), base = s.slice(0, dot), set = [...(r.srcset ?? "").matchAll(/(\S+) (\d+)w/g)].map(m => [rel(m[1]), +m[2]] as const);
  const end = (lo: number, hi: number) => { const x = set.filter(([u, w]) => w >= lo && w <= hi && u !== s && u.startsWith(base)).sort((a, b) => a[1] - b[1]).at(-1); return x?.[0].slice(base.length); };
  const o: Img = { s }, t = end(200, 330), m = end(500, 700); if (t) o.t = t; if (m) o.m = m; return o;
}
/** A photo's address at a given size. */
export const src = (i: Img, size: "t" | "m" | "s" = "s") => (/^https?:/.test(i.s) ? i.s : UPLOADS + (size !== "s" && i[size] ? i.s.slice(0, i.s.lastIndexOf(".")) + i[size] : i.s));

// ---- What each choice is called. The store has several spellings ("Falvours", "Nicotine Strehgth"). ----
const COLOUR = /\b(black|white|silver|gr[ea]y|gunmetal|gold|blue|green|pink|purple|violet|red|orange|brown|yellow|leather|titanium|champagne|rainbow|carbon|cyan|navy|bronze|copper)\b/i;
const HUES = /\b(black|white|silver|gr[ea]y|gunmetal)\b/i;
function word(raw: string, terms: string[]) {
  const s = raw.toLowerCase();
  if (/colou?r/.test(s)) return "colour";
  if (/fl?a[lv]+l?ou?rs?/.test(s) || /flav|falv/.test(s)) return terms.filter(t => COLOUR.test(t)).length >= terms.length * .6 && terms.some(t => HUES.test(t) && !/berry|currant|grape|ice|razz/i.test(t)) ? "colour" : "flavour";
  if (/shot/.test(s)) return "nicotine shots"; if (/stren|nicotine/.test(s)) return "strength";
  if (/resist/.test(s)) return "resistance"; if (/size/.test(s)) return "size"; return "type";
}
const LABEL: Record<string, string> = { flavour: "Flavour", colour: "Colour", strength: "Nicotine strength", "nicotine shots": "Nicotine shots", resistance: "Resistance", size: "Size", type: "Type" };

// ---- Numbers read from the store's own words, for filters and the tanks. ----
const big = (s: string) => Math.round(parseFloat(s.replace(/,/g, "")) * (/k/i.test(s) ? 1000 : 1));
function puffs(full: string, text: string) {
  const a = full.match(/(\d+(?:\.\d+)?k|\d{1,3}(?:,\d{3})+|\d{3,6})\+?\s*[- ]?puffs?/i) ?? full.match(/\b(\d+(?:\.\d+)?k)\b/i) ?? text.match(/(\d+(?:\.\d+)?k|\d{1,3}(?:,\d{3})+|\d{3,6})\+?\s*[- ]?puffs?/i) ?? full.match(/\b(600|1500|2400|2500|3500|4000|5000|6000|7000|8000|9000|10000|12000|15000|20000|25000|30000|40000|50000|60000)\b/);
  const n = a ? big(a[1]) : 0; return n >= 200 && n <= 100000 ? n : undefined;
}
const mgs = (list: string[]) => { const s = new Set<number>(); for (const t of list) { const m = t.match(/(\d+(?:\.\d+)?)\s*mg/i); if (m && +m[1] <= 50) s.add(+m[1]); } return [...s].sort((a, b) => a - b); };

/** The parts of a new-style description, or the whole text for older products. */
function facts(specs: [string, string][], p: { pf?: number; mg: number[]; ml?: number; fixed: [string, string][] }) {
  const out: [string, string][] = [], put = (k: string, v: string) => { if (v && v.length <= 22 && !out.some(x => x[0] === k)) out.push([k, v]); };
  const find = (re: RegExp) => specs.find(([a]) => re.test(a))?.[1] ?? "";
  if (p.pf) put("Puffs", `Up to ${p.pf.toLocaleString("en-GB")}`);
  put("Bottle size", p.ml ? `${p.ml}ml` : find(/^(bottle size|e-liquid volume)$/i));
  const mg = p.mg; put("Nicotine", mg.length > 1 ? `${mg[0]}mg to ${mg.at(-1)}mg` : mg.length ? `${mg[0]}mg` : "");
  put("VG/PG", find(/^vg\/?\s?pg|vg:pg/i)); put("Pod capacity", find(/^(uk )?(prefilled )?pod capacity$/i)); put("Battery", (find(/^battery( capacity)?$/i).match(/\d[\d,]*\s?mAh/i) ?? [""])[0]);
  put("Output", find(/output$/i)); put("Charging", find(/^charging$/i)); put("Style", (find(/vaping style/i).match(/\b(MTL|RDL|DTL)\b/) ?? [""])[0]); put("Activation", find(/^activation$/i));
  for (const [k, v] of p.fixed) if (!/nicotine|size/i.test(k)) put(k, v);
  return out.slice(0, 4);
}

export function toProduct(r: Raw, kids: Raw[], x: Extra = {}, reviews: Review[] = [], alive?: (p: string) => boolean): Product {
  const axesRaw = r.attributes.filter(a => a.has_variations), names = axesRaw.map(a => a.terms.map(t => line(t.name)));
  const real = axesRaw.map((a, k) => ({ a, k })).filter(({ a }) => a.terms.length > 1);
  const axes: Axis[] = real.map(({ a, k }) => { const w = word(a.name, names[k]); return { name: LABEL[w], word: w, terms: names[k] }; });
  const fixed: [string, string][] = axesRaw.map((a, k) => ({ a, k })).filter(({ a }) => a.terms.length === 1).map(({ a, k }) => [LABEL[word(a.name, names[k])], names[k][0]]);
  let main: number | null = axes.findIndex(a => a.word === "flavour" || a.word === "colour"); if (main < 0) main = axes.findIndex(a => a.terms.length > 6); if (main < 0) main = null;

  const images: Img[] = [], at = new Map<string, number>(), put = (i: RawImg) => { const k = i.src; if (!at.has(k)) { at.set(k, images.length); images.push(img(i)); } return at.get(k)!; };
  r.images.forEach(put);
  const by = new Map(kids.map(k => [k.id, k])), shared = new Map<string, number>(); for (const k of kids) { const s = k.images[0]?.src; if (s) shared.set(s, (shared.get(s) ?? 0) + 1); }
  // Many options share one photo. Then the gallery photo whose file name matches the option's name is the right one.
  const file = r.images.map(i => [slugify(i.src.split("/").pop()!.replace(/\.\w+$/, "")).replace(/-/g, ""), i] as const);
  const photo = (k: Raw, term: string | null) => {
    const own = k.images[0]; if (!own) return null; const n = term ? slugify(term).replace(/-/g, "") : "";
    if ((shared.get(own.src) ?? 0) <= Math.max(1, axes.length > 1 ? axes.filter((_, j) => j !== main).reduce((a, b) => a * b.terms.length, 1) : 1)) return put(own);
    const hit = n && file.find(([f]) => f.startsWith(n) || (n.length > 5 && f.includes(n))); return hit ? put(hit[1]) : null;
  };
  const seen = new Set<string>(), opts: Opt[] = [];
  for (const v of r.variations) {
    const k = by.get(v.id); if (!k) continue;
    const val = real.map(({ a }) => { const q = v.attributes.find(y => y.name === a.name)?.value; if (!q) return null; const i = a.terms.findIndex(t => t.slug === q || un(t.name) === un(q)); return i < 0 ? null : i; });
    const price = +k.prices.price || 0, key = val.join("|"); if (!price || seen.has(key)) continue; seen.add(key);
    opts.push({ id: k.id, v: val, price, was: Math.max(price, +k.prices.regular_price || 0), stock: k.is_in_stock && k.is_purchasable, img: photo(k, main !== null && val[main] !== null ? axes[main].terms[val[main]!] : null) });
  }
  const price = opts.length ? Math.min(...opts.filter(o => o.stock).map(o => o.price).concat(opts.some(o => o.stock) ? [] : opts.map(o => o.price))) : +r.prices.price || 0;
  const cheap = opts.find(o => o.price === price && o.stock) ?? opts.find(o => o.price === price), was = cheap?.was ?? Math.max(price, +r.prices.regular_price || 0);
  const buyable = price > 0 && r.is_purchasable && (r.type === "simple" || opts.length > 0), stock = buyable && r.is_in_stock && (r.type === "simple" || opts.some(o => o.stock));

  const tiers: Tier[] = []; for (const [q, total] of x.tiers ?? []) if (total && !tiers.some(t => t[0] === q) && total < q * price) tiers.push([q, total]);
  const full = strip(r.name), cats = r.categories.map(c => c.slug), text = strip(r.description + " " + r.short_description);
  const specs = [...r.description.matchAll(/<th[^>]*>((?:(?!<\/th>)[\s\S])*)<\/th>\s*<td[^>]*>([\s\S]*?)<\/td>/g)].map(m => [dash(strip(m[1])), dash(strip(m[2]))] as [string, string]).filter(([a, b]) => a && b);
  const liquid = cats.some(c => /liquid|salt|shortfill|shots/.test(c)), device = cats.some(c => /kit|pod|puff|dispos/.test(c)) && !liquid;
  const strengths = [...axes.filter(a => a.word === "strength").flatMap(a => a.terms), ...fixed.filter(f => /nicotine/i.test(f[0])).map(f => f[1])], mg = mgs(strengths.length ? strengths : [full]);
  const ml = liquid ? +(full.match(/\b(\d{2,3})\s?ml\b/i)?.[1] ?? 0) || undefined : undefined, pf = device && !cats.some(c => /refillable|replacement-pods|coils/.test(c)) ? puffs(full, text) : undefined;
  const b = r.brands.find(y => y.name) ?? null, html = clean(r.description, alive), lead = clean(r.short_description, alive), good = reviews.filter(v => v.stars > 0);
  const p: Product = {
    id: r.id, slug: r.slug, name: name(r.name), full: un(r.name).replace(/\s+/g, " ").trim(), short: dash(first(r.name)), brand: b && { name: un(b.name), path: local(new URL(b.link, SITE).href) }, cats: r.categories.map(c => c.id),
    price, was, from: new Set(opts.map(o => o.price)).size > 1, stock, buyable, images, axes, main, opts, tiers, html, lead, facts: facts(specs, { pf, mg, ml, fixed }), specs,
    faq: (x.faq ?? []).map(([q, a]) => [dash(strip(q)).replace(/^\d+\.\s*/, ""), dash(strip(a))] as [string, string]).filter(([q, a]) => q && a), reviews, rating: good.length ? Math.round(good.reduce((a, v) => a + v.stars, 0) / good.length * 10) / 10 : 0,
    seo: { title: x.title || `${full} | Pure Vaper`, desc: x.desc || strip(r.short_description).slice(0, 155) },
  };
  const max = r.sold_individually ? 1 : r.add_to_cart?.maximum ?? 9999; if (max < 30) p.max = max; if (x.grp) p.grp = x.grp; if (pf) p.pf = pf; if (mg.length) p.mg = mg; if (ml) p.ml = ml; return p;
}

/** The card version of a product. cut: its cut-out photo, when there is one. */
export function toItem(p: Product, cut?: [number, number, number]): Item {
  const i: Item = { id: p.id, slug: p.slug, n: p.short, b: p.brand?.name ?? "", p: p.price, w: p.was }, m = p.main === null ? null : p.axes[p.main];
  if (p.from) i.from = 1; if (!p.stock) i.out = 1; if (p.tiers.length) i.t = p.tiers; if (p.pf) i.pf = p.pf; if (p.mg) i.mg = p.mg; if (p.ml) i.ml = p.ml;
  if (m) { i.kind = m.word; const on = m.terms.filter((_, k) => p.opts.some(o => o.stock && (o.v[p.main!] === k || o.v[p.main!] === null))); i.fl = on.length ? on : m.terms; }
  const oh = p.axes.find(a => a.word === "resistance"); if (oh) i.oh = oh.terms.map(t => t.match(/[\d.]+\s?(Ω|ohm)/i)?.[0].replace(/\s?(ohm)/i, "Ω") ?? "").filter(Boolean);
  if (cut) i.c = cut; else if (p.images[0]) i.i = p.images[0].s.slice(0, p.images[0].s.lastIndexOf(".")) + (p.images[0].t ?? p.images[0].s.slice(p.images[0].s.lastIndexOf(".")));
  return i;
}

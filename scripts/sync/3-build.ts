// Step 3: turns the copy in .cache/store/ into the files the site reads (data/). Run: node scripts/sync/3-build.ts
import fs from "node:fs"; import path from "node:path";
import { toItem, toProduct, img, type Raw, type Extra } from "../../lib/store/transform.ts";
import { clean, dash, local, strip, un } from "../../lib/store/text.ts";
import { HIDDEN_CATEGORIES, SHOW_DISPOSABLES, isDisposable, SITE } from "../../lib/store/rules.ts";
import { mark } from "../../lib/store/mark.ts"; import type { Brand, Category, Item, Product, Review } from "../../lib/store/types.ts";
const C = path.resolve(".cache/store"), D = path.resolve("data"), J = (f: string) => JSON.parse(fs.readFileSync(path.join(C, f + ".json"), "utf8"));
type RawCat = { id: number; name: string; slug: string; description: string; parent: number; count: number; image: null | { src: string; srcset?: string }; permalink: string };
const raw: Raw[] = J("products"), options: Raw[] = J("options"), cats: RawCat[] = J("categories"), brands: RawCat[] = J("brands"), revs: (Review & { p: number })[] = J("reviews");
type Page = Extra & { k: string; id: number; url: string; status: number; end?: string; robots: string };
const pages = new Map<string, Page>(); for (const l of fs.readFileSync(path.join(C, "pages.jsonl"), "utf8").split("\n")) if (l) { const x = JSON.parse(l); pages.set(x.k + x.id, x); }
// Deals the basket gives but the product page does not mention (found by scripts/check_hidden_deals.py).
(JSON.parse(fs.readFileSync("data/basket-deals.json", "utf8")) as { ids: number[]; tiers: [number, number][] }[]).forEach((g, k) => g.ids.forEach(id => { const x = pages.get("p" + id); if (x) Object.assign(x, { grp: k + 1, tiers: g.tiers.map(t => [...t, ""]) }); }));
const pathOf = (u: string) => local(u); // the shop's address, or the one it now sends that address to

// ---- Which addresses exist on the new site, so no text links to a missing page ----
const gone = raw.filter(p => !SHOW_DISPOSABLES && isDisposable(un(p.name), p.categories.map(c => c.slug), p.slug)), left = raw.filter(p => !gone.includes(p));
const alive = new Set<string>(["/", "/shop/", "/brands/"]); left.forEach(p => alive.add(pathOf(p.permalink)));
cats.filter(c => !HIDDEN_CATEGORIES.has(c.slug)).forEach(c => alive.add(pathOf(c.permalink))); brands.forEach(b => alive.add(pathOf(b.permalink)));
// The store's own pages and guides, with their names.
const other = fs.readFileSync("docs/data/url-inventory-2026-12-19.csv", "utf8").split("\n").map(l => l.match(/^(?:page|post|blog category),(\/[^,]+\/),(?:"((?:[^"]|"")*)"|([^,]*))/)).filter(m => !!m).map(m => [m[1], dash(un((m[2] ?? m[3]).replace(/""/g, '"')))] as [string, string]).filter(([u]) => !["/shop/", "/brands/"].includes(u)); other.forEach(([u]) => alive.add(u));
const cut = new Map<string, number>(), ok = (p: string) => { const u = p.replace(/[?#].*$/, ""); if (alive.has(u)) return true; if (skip.has(u)) return false; cut.set(u, (cut.get(u) ?? 0) + 1); return false; };

const skip = new Set(gone.map(p => pathOf(p.permalink)));
// ---- Products ----
const kids = new Map<number, Raw[]>(); for (const o of options) kids.set(o.parent, [...(kids.get(o.parent) ?? []), o]);
const by = new Map<number, Review[]>(); for (const { p, ...r } of revs) by.set(p, [...(by.get(p) ?? []), { by: r.by, stars: r.stars, text: dash(strip(r.text)), date: String(r.date).slice(0, 10) }]);
const cutouts: Record<string, [number, number, number]> = fs.existsSync(path.join(D, "cutouts.json")) ? JSON.parse(fs.readFileSync(path.join(D, "cutouts.json"), "utf8")) : {};
fs.mkdirSync(path.join(D, "products"), { recursive: true });
const all: Product[] = left.map(r => toProduct(r, kids.get(r.id) ?? [], pages.get("p" + r.id) ?? {}, by.get(r.id) ?? [], ok));
// Two products can share a first name ("Zeus Juice Nic Salts"). Then the card shows the full name.
const seen = new Map<string, number>(); for (const p of all) seen.set(p.short.toLowerCase(), (seen.get(p.short.toLowerCase()) ?? 0) + 1); for (const p of all) if (seen.get(p.short.toLowerCase())! > 1) p.short = p.name;
// Shop order: in stock first, then offers, then newest.
const rank = (p: Product) => (p.stock ? 0 : 4) + (p.tiers.length || p.was > p.price ? 0 : 1); all.sort((a, b) => rank(a) - rank(b) || b.id - a.id);
const items: Item[] = all.map(p => toItem(p, cutouts[p.id]));
for (const f of fs.readdirSync(path.join(D, "products"))) if (!all.some(p => p.id + ".json" === f)) fs.unlinkSync(path.join(D, "products", f));
for (const p of all) fs.writeFileSync(path.join(D, "products", p.id + ".json"), JSON.stringify(p));

// ---- Categories. A category shows its own products and those of the categories inside it.
// Under "Vape Brands" the live shop also shows everything from that brand, so this does too. ----
const kidsOf = (id: number) => cats.filter(c => c.parent === id && !HIDDEN_CATEGORIES.has(c.slug)).map(c => c.id), tree = (id: number): number[] => [id, ...kidsOf(id).flatMap(tree)];
const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "").replace(/(vapes?|pods|eliquid|ejuice)$/, ""), brandIds = new Map(raw.map(p => [p.id, p.brands.map(b => key(un(b.name)))]));
const drop = /<(script|style|svg|noscript)\b[\s\S]*?<\/\1>/g, keep = (s: string) => clean(s.replace(/<(?!\/?a\b)[^>]+>/g, " "), ok);
function words(c: RawCat): Pick<Category, "intro" | "guide" | "faq"> {
  const o = { intro: c.description ? clean(c.description, ok) : "", guide: [] as Category["guide"], faq: [] as [string, string][] }, f = path.join(C, "cat", c.id + ".html");
  if (!fs.existsSync(f)) return o; const h = fs.readFileSync(f, "utf8").replace(drop, ""); if (!/class="[^"]*pv-cat-seo-content/.test(h)) return o;
  const top = h.slice(h.indexOf("<h1")); o.intro = `<p>${keep(top.match(/<p[^>]*>([\s\S]*?)<\/p>/)![1])}</p>`;
  const from = h.search(/class="[^"]*pv-cat-seo-content/), body = h.slice(from, h.indexOf("Get Exclusive Vape Deals", from)), f0 = body.search(/class="[^"]*pv-cat-faq-section/), text = f0 > 0 ? body.slice(0, f0) : body;
  for (const [, t, s] of text.matchAll(/<(h2|h3|p|li)\b[^>]*>([\s\S]*?)<\/\1>/g)) { const v = keep(s); if (t === "h2") o.guide.push([dash(strip(s)), []]); else if (v && o.guide.length) o.guide.at(-1)![1].push([t, v]); }
  o.guide = o.guide.filter(g => g[1].length);
  if (f0 > 0) o.faq = [...body.slice(f0).matchAll(/<(button|summary|h3)[^>]*>([\s\S]*?)<\/\1>[\s\S]*?<p[^>]*>([\s\S]*?)<\/p>/g)].map(m => [dash(strip(m[2])).replace(/\s*\+$/, ""), keep(m[3])]);
  return o;
}
const meta = (k: string, c: RawCat) => { const x = pages.get(k + c.id); return { title: x?.title || `${un(c.name)} - Pure Vaper`, desc: x?.desc ?? "" }; };
const outCats: Category[] = cats.filter(c => !HIDDEN_CATEGORIES.has(c.slug)).map((c, order) => {
  const t = new Set(tree(c.id)), k = /\/vape-brands\/./.test(c.permalink) ? key(un(c.name)) : "";
  return { id: c.id, slug: c.slug, name: dash(un(c.name)), path: pathOf(c.permalink), parent: c.parent, order, seo: meta("c", c), ...words(c), items: all.filter(p => p.cats.some(x => t.has(x)) || (k && brandIds.get(p.id)!.includes(k))).map(p => p.id), kids: kidsOf(c.id), ...(c.image ? { img: img(c.image) } : {}) };
});
const main = brands.filter(b => new URL(b.permalink).pathname === pathOf(b.permalink) || !brands.some(x => x !== b && new URL(x.permalink).pathname === pathOf(b.permalink))); // a brand that the shop sends on to another brand joins it
const under = (b: RawCat) => brands.filter(x => x.id !== b.id && (x.parent === b.id || (pathOf(x.permalink).startsWith(pathOf(b.permalink)) && main.includes(x)))), upOf = (b: RawCat) => b.parent || main.find(x => under(x).includes(b))?.id || 0;
const outBrands: Brand[] = main.map(b => {
  const t = new Set([b.id, ...under(b).map(x => x.id), ...brands.filter(x => pathOf(x.permalink) === pathOf(b.permalink)).map(x => x.id)]), ids = new Set(left.filter(p => p.brands.some(x => t.has(x.id))).map(p => p.id));
  return { id: b.id, slug: b.slug, name: dash(un(b.name)), path: pathOf(b.permalink), parent: upOf(b), seo: meta("b", b), intro: b.description ? clean(b.description, ok) : "", guide: [], faq: [], items: all.filter(p => ids.has(p.id)).map(p => p.id), kids: under(b).map(x => x.id), ...(b.image ? { img: img(b.image) } : {}) };
});
const save = (f: string, d: unknown) => { fs.writeFileSync(path.join(D, f), JSON.stringify(d)); console.log(f, (fs.statSync(path.join(D, f)).size / 1024 | 0) + " KB"); };
// The live site compares these with the shop to notice what is new or changed (lib/store/live.ts).
save("marks.json", Object.fromEntries(left.map(p => [p.id, mark(p)]))); save("brand-ids.json", brands.map(b => b.id));
save("catalogue.json", items); save("categories.json", outCats); save("brands.json", outBrands);
save("meta.json", { readAt: fs.readFileSync(path.join(C, "read-at.txt"), "utf8"), left: gone.map(p => p.slug), pages: other });
// Extra facts the public feed leaves out, kept apart so a live refresh of a product can use them.
save("extras.json", Object.fromEntries([...pages.values()].filter(x => x.k === "p").map(x => [x.id, { title: x.title, desc: x.desc, ...(x.faq ? { faq: x.faq } : {}), ...(x.tiers ? { tiers: x.tiers } : {}), ...((x as { grp?: number }).grp ? { grp: (x as { grp?: number }).grp } : {}) }])));
console.log(all.length, "products,", all.filter(p => p.stock).length, "in stock,", gone.length, "disposables left out;", outCats.length, "categories,", outBrands.length, "brands");
console.log("empty categories:", outCats.filter(c => !c.items.length).map(c => c.slug), "empty brands:", outBrands.filter(c => !c.items.length).map(c => c.slug));
fs.writeFileSync(path.join(C, "cut.json"), JSON.stringify([...cut.keys()].filter(u => /^\/[\w%/.-]+\/$/.test(u))));
console.log("links to missing pages, unlinked:", [...cut].sort((a, b) => b[1] - a[1]).slice(0, 14)); console.log("not buyable:", all.filter(p => !p.buyable).map(p => p.slug).slice(0, 40)); void SITE; void local;

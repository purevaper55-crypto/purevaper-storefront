// What changed in WooCommerce since the last copy: new products, taken-off products, new categories and brands.
// This is why a product published in WordPress appears here by itself: its page, its categories, its brand, the search and the sitemap.
import "server-only";
import { unstable_cache } from "next/cache";
import { toItem, toProduct, type Extra, type Raw } from "./transform.ts"; import type { Item, Link } from "./types.ts";
import { HIDDEN_CATEGORIES, isDisposable, SHOP, SHOW_DISPOSABLES, SITE } from "./rules.ts"; import { local, strip, un } from "./text.ts";
import { pageFacts } from "./page-facts.ts"; import { mark } from "./mark.ts";

const API = SHOP + "/wp-json/wc/store/v1/products", HEAD = { "user-agent": "purevaper-storefront/1.0" };
export const EVERY = 900, LIVE = process.env.PV_DATA !== "snapshot";
export class Gone extends Error {}
export async function api<T>(q: string, tags: string[]): Promise<{ data: T; pages: number }> {
  const r = await fetch(API + q, { headers: HEAD, next: { revalidate: EVERY, tags }, signal: AbortSignal.timeout(12000) });
  if (r.status === 404) throw new Gone(q); if (!r.ok) throw new Error(`store ${r.status} ${q}`); return { data: await r.json(), pages: +(r.headers.get("x-wp-totalpages") ?? 1) };
}
export async function every<T>(q: string, tags: string[]) {
  const one = await api<T[]>(q + "&page=1", tags), out = [...one.data];
  for (let p = 2; p <= one.pages; p += 4) (await Promise.all([p, p + 1, p + 2, p + 3].filter(n => n <= one.pages).map(n => api<T[]>(q + "&page=" + n, tags)))).forEach(r => out.push(...r.data)); return out;
}

/** Price, old price, stock and a short mark of every product. The mark changes when its name, address, categories, brand or options change. */
export type Now = Record<string, [price: number, was: number, stock: 0 | 1, mark: string]>;
type Light = Pick<Raw, "id" | "name" | "slug" | "categories" | "brands" | "variations" | "prices" | "is_in_stock" | "is_purchasable">;
export const feed = unstable_cache(async () => {
  const out: Now = {}; for (const x of await every<Light>("?per_page=100&orderby=id&order=desc&_fields=id,name,slug,categories,brands,variations,prices.price,prices.regular_price,is_in_stock,is_purchasable", ["store"])) {
    if (!SHOW_DISPOSABLES && isDisposable(un(x.name), x.categories.map(c => c.slug), x.slug)) continue;
    out[x.id] = [+x.prices.price || 0, +x.prices.regular_price || 0, x.is_in_stock && x.is_purchasable ? 1 : 0, mark(x)];
  } return out;
}, ["feed"], { revalidate: EVERY, tags: ["store"] });

/** One new or changed product, as the lists need it. Read again only when its mark changes, or once a day. */
export type Fresh = { item: Item; cats: number[]; brands: number[]; specs: [string, string][]; words: string; date?: string; photos: string[]; extra?: Extra };
export const freshOne = (id: number, m: string, known: boolean) => unstable_cache(async (): Promise<Fresh> => {
  const raw = (await api<Raw>("/" + id, ["store", "p" + id])).data, kids = raw.type === "variable" ? await every<Raw>(`?type=variation&parent=${id}&per_page=100`, ["store", "p" + id]) : [];
  const extra = known ? undefined : await pageFacts(raw.permalink), date = known ? undefined : await fetch(`${SHOP}/wp-json/wp/v2/product/${id}?_fields=modified_gmt`, { headers: HEAD, signal: AbortSignal.timeout(12000) }).then(r => r.json()).then(x => x.modified_gmt as string).catch(() => undefined);
  const p = toProduct(raw, kids, extra); return { item: toItem(p), cats: p.cats, brands: raw.brands.map(b => b.id), specs: p.specs, words: strip(p.lead + " " + p.html), date, photos: p.images.slice(0, 3).map(i => i.s), extra };
}, ["fresh", String(id), m], { revalidate: 86400, tags: ["store", "p" + id] })();

/** The shop's categories and brands, to notice new ones. */
export type Group = { id: number; slug: string; name: string; path: string; parent: number; text: string };
type RawGroup = { id: number; slug: string; name: string; permalink: string; parent: number; description: string };
const groups = (kind: "categories" | "brands") => unstable_cache(async (): Promise<Group[]> => (await every<RawGroup>(`/${kind}?per_page=100`, ["store"])).filter(c => !HIDDEN_CATEGORIES.has(c.slug)).map(c => ({ id: c.id, slug: c.slug, name: un(c.name), path: local(new URL(new URL(c.permalink).pathname, SITE).href), parent: c.parent, text: c.description ?? "" })), ["groups", kind], { revalidate: EVERY, tags: ["store"] })();
export const shopCats = () => groups("categories"), shopBrands = () => groups("brands"); export type { Link };

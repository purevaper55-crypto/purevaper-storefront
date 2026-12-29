// Turns the basket on the shopper's device into a real WooCommerce basket and gives the address of WooCommerce's own checkout.
// A NEW basket every time: WooCommerce ignores a basket pass the browser has already used (docs/reports/pre-design-tests-2026-12-21.md). No order is made here.
import "server-only";
import { catalogue, product } from "./index"; import { SHOP } from "./rules"; import { un } from "./text";
export type Want = { id: number; vid: number; q: number; pick: string[] };
export type Handoff = { url: string; total: number; count: number; gone: { vid: number; pick: string[]; why: string }[] };
type Cart = { items: { id: number; quantity: number; totals: { line_total: string; line_total_tax: string } }[]; items_count: number };
type Live = { attributes: { name: string; has_variations: boolean; terms: { name: string }[] }[]; variations: { id: number; attributes: { name: string; value: string | null }[] }[] };
const API = SHOP + "/wp-json/wc/store/v1", same = (s: string) => un(s).toLowerCase().replace(/[^a-z0-9.%]+/g, "");
async function wc<T>(path: string, token = "", body?: unknown, tries = 3): Promise<{ data: T; token: string }> {
  for (let n = 1; ; n++) try {
    // Only reads are tried again after a break: an "add" that did arrive must not be added twice.
    const r = await fetch(API + path, { method: body ? "POST" : "GET", cache: "no-store", signal: AbortSignal.timeout(15000), headers: { "user-agent": "purevaper-storefront/1.0", "content-type": "application/json", ...(token ? { "cart-token": token } : {}) }, body: body ? JSON.stringify(body) : undefined });
    if (!r.ok) throw new Error("shop answered " + r.status); return { data: (await r.json()) as T, token: r.headers.get("cart-token") ?? "" };
  } catch (e) { if (body || n >= tries) throw e; await new Promise(f => setTimeout(f, 350 * n)); }
}
/** Some options say "any strength": WooCommerce then needs the shopper's choice in words, exactly as the shop writes it. */
async function words(w: Want) {
  const p = (await wc<Live>("/products/" + w.id)).data, v = p.variations.find(x => x.id === w.vid); if (!v) return undefined;
  return v.attributes.map(a => { const terms = p.attributes.find(t => t.has_variations && un(t.name) === un(a.name))?.terms.map(t => un(t.name)) ?? []; return { attribute: un(a.name), value: a.value ? un(a.value) : (terms.length === 1 ? terms[0] : terms.find(t => w.pick.some(k => same(k) === same(t)))) ?? "" }; });
}
async function fill(want: Want[], spoken: Map<Want, Awaited<ReturnType<typeof words>>>) {
  const { token } = await wc<Cart>("/cart"); if (!token) throw new Error("no basket pass"); const bad: { w: Want; code: string; why: string }[] = [];
  for (let i = 0; i < want.length; i += 25) {
    const part = want.slice(i, i + 25), r = await wc<{ responses: { status: number; body: { code?: string; message?: string } }[] }>("/batch", token, { requests: part.map(w => ({ path: "/wc/store/v1/cart/add-item", method: "POST", headers: { "Cart-Token": token }, body: { id: w.vid, quantity: w.q, ...(spoken.get(w) ? { variation: spoken.get(w) } : {}) } })) });
    r.data.responses.forEach((x, k) => { if (x.status >= 300) bad.push({ w: part[k], code: x.body?.code ?? "", why: un(String(x.body?.message ?? "")).replace(/<[^>]+>/g, "") }); });
  }
  return { token, bad };
}
export async function handoff(ask: Want[]): Promise<Handoff> {
  const by = new Map((await catalogue()).map(i => [i.id, i])), want: Want[] = [], gone: Handoff["gone"] = [], spoken = new Map<Want, Awaited<ReturnType<typeof words>>>();
  for (const w of ask) if (by.has(w.id)) want.push(w); else gone.push({ vid: w.vid, pick: w.pick, why: "No longer sold" });
  const unclear: Want[] = []; await Promise.all(want.map(async w => { const o = (await product(by.get(w.id)!.slug))?.opts.find(o => o.id === w.vid); if (o?.v.some(x => x === null)) unclear.push(w); }));
  const speak = async (l: Want[]) => { for (let i = 0; i < l.length; i += 4) await Promise.all(l.slice(i, i + 4).map(async w => { spoken.set(w, await words(w)); })); };
  await speak(unclear); let { token, bad } = await fill(want, spoken);
  const again = bad.filter(b => /variation|attribute/i.test(b.code) && !spoken.has(b.w)).map(b => b.w); // an option that needed words after all: start a clean basket with them
  if (again.length) { await speak(again); ({ token, bad } = await fill(want, spoken)); }
  const { data: cart } = await wc<Cart>("/cart", token); for (const b of bad) gone.push({ vid: b.w.vid, pick: b.w.pick, why: b.why || "Not available" });
  return { url: `${SHOP}/checkout/?session=${encodeURIComponent(token)}`, total: cart.items.reduce((a, i) => a + +i.totals.line_total + +i.totals.line_total_tax, 0), count: cart.items_count, gone };
}

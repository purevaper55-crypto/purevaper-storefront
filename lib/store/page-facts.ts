// What the public feed leaves out, read from the shop's own page of a product: Google title and description, questions, multi-buy prices.
// The same reading as scripts/sync/2-pages.mjs, for products that are newer than the last copy.
import { un } from "./text.ts"; import type { Extra } from "./transform.ts"; import { SHOP } from "./rules.ts";
const txt = (s: string) => un(s.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
export async function pageFacts(url: string): Promise<Extra> {
  try {
    const want = SHOP + new URL(url).pathname, r = await fetch(want, { headers: { "user-agent": "purevaper-storefront/1.0" }, signal: AbortSignal.timeout(20000) });
    if (!r.ok || new URL(r.url).host !== new URL(want).host) return {}; const h = await r.text(), o: Extra = {}, m = (re: RegExp) => un(h.match(re)?.[1] ?? "").trim();
    const title = m(/<title>([\s\S]*?)<\/title>/), desc = m(/<meta name="description" content="([^"]*)"/); if (title) o.title = title; if (desc) o.desc = desc;
    for (const [, s] of h.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) try { const j = JSON.parse(s); for (const n of j["@graph"] ?? [j]) if (n["@type"] === "FAQPage") o.faq = n.mainEntity.map((q: { name: string; acceptedAnswer?: { text?: string } }) => [txt(q.name), String(q.acceptedAnswer?.text ?? "")]); } catch { /* not readable: leave it out */ }
    const t = [...h.matchAll(/<tr class="pvbo-tier-row" data-qty="(\d+)">([\s\S]*?)<\/tr>/g)].map(([, q, b]) => { const s = txt(b), v = s.match(/£\s?([\d.,]+)\s*bundle total/i); return [+q, v ? Math.round(+v[1].replace(/,/g, "") * 100) : null, s] as [number, number | null, string]; }); if (t.length) o.tiers = t;
    return o;
  } catch { return {}; }
}

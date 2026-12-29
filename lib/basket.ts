"use client";
// The basket kept on this device. Prices follow the same sum as the live shop: options of one product count together towards its multi-buy price.
// At checkout these lines become a real WooCommerce basket (lib/store/handoff.ts), which has the last word on every price.
import { useSyncExternalStore } from "react";
import type { Tier } from "./store/types";
import { FREE_OVER } from "./store/rules"; import { price, type Sum } from "./deal"; export { cost, gbp, quid, step } from "./money";
export type Line = { id: number; vid: number; slug: string; name: string; opt: string; sub: string; img: string; price: number; tiers: Tier[]; q: number; grp?: number; mates?: number[]; /** the most the shop allows in one order */ max?: number; /** the chosen words, one per option */ pick?: string[] };
const KEY = "pv-basket", NONE: Line[] = []; let lines: Line[] | null = null; const subs = new Set<() => void>();
const load = (): Line[] => { if (typeof window === "undefined") return NONE; if (!lines) try { lines = JSON.parse(localStorage.getItem(KEY) ?? "[]"); } catch { lines = []; } return lines!; };
/** How many count together: the options of one product, or every product of its deal group. */
export const countOf = (id: number, l = load(), grp = l.find(x => x.id === id)?.grp) => l.filter(x => x.id === id || (!!grp && x.grp === grp)).reduce((a, x) => a + x.q, 0);
/** The percentage off pods + kit. 0 until the deal is live in WooCommerce: set NEXT_PUBLIC_PAIR_OFF=15 in the site's settings. */
export const PAIR = Number(process.env.NEXT_PUBLIC_PAIR_OFF ?? 0);
export const totals = (l = load()): Sum => price(l, PAIR);
export const total = (l = load()) => totals(l).sum;
/** Free delivery over £30, or with two or more iBreathe packs when that offer is the one that counts (the live basket does the same). */
export const isFree = (sum: number, l = load()) => { if (sum > FREE_OVER) return true; const t = totals(l); return t.kind === "brand" && t.grp === 1; };
export function announce() { const l = load(), sum = total(l); document.dispatchEvent(new CustomEvent("pv:basket", { detail: { n: l.reduce((a, x) => a + x.q, 0), sum, free: isFree(sum) } })); }
function set(l: Line[]) { lines = l; try { localStorage.setItem(KEY, JSON.stringify(l)); } catch {} subs.forEach(f => f()); announce(); }
/** The shop allows only one of a few products per order (its own setting). */
const cap = (l: Line[]) => l.map(x => { if (!x.max || x.q <= x.max) return x; document.dispatchEvent(new CustomEvent("pv:say", { detail: `You can have ${x.max} of ${x.name}${x.opt ? `, ${x.opt},` : ""} in one order.` })); return { ...x, q: x.max }; });
export function put(add: Line[]) { const l = load().map(x => ({ ...x })); for (const a of add) { const f = l.find(x => x.vid === a.vid && x.opt === a.opt && x.sub === a.sub); if (f) { f.q += a.q; f.price = a.price; f.tiers = a.tiers; f.grp = a.grp; f.mates = a.mates; f.max = a.max; f.pick = a.pick; } else l.push({ ...a }); } set(cap(l)); }
export function change(at: number, by: number) { set(cap(load().map((x, k) => (k === at ? { ...x, q: x.q + by } : x)).filter(x => x.q > 0))); }
export const clear = () => { set([]); sent(false); };
/** Marks that this basket went to the checkout, so the drawer can ask if the order was finished. */
export function sent(on: boolean) { try { if (on) localStorage.setItem("pv-sent", String(Date.now())); else localStorage.removeItem("pv-sent"); } catch {} }
export const wasSent = () => { try { return +(localStorage.getItem("pv-sent") ?? 0) > Date.now() - 2 * 864e5; } catch { return false; } };
export type Answer = { url: string; total: number; gone: { vid: number; pick: string[]; why: string }[] };
export async function toCheckout(l = load()): Promise<Answer> {
  const r = await fetch("/api/checkout/", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ lines: l.map(x => ({ id: x.id, vid: x.vid, q: x.q, pick: x.pick ?? [x.opt, ...x.sub.split(", ")].filter(Boolean) })) }) });
  const d = await r.json().catch(() => null); if (!r.ok || !d?.url) throw new Error(d?.say ?? "The checkout is not answering right now. Your basket is safe, please try again."); return d;
}
export const useBasket = () => useSyncExternalStore(f => { subs.add(f); return () => subs.delete(f); }, load, () => NONE);
if (typeof window !== "undefined") addEventListener("storage", e => { if (e.key === KEY) { lines = null; load(); subs.forEach(f => f()); announce(); } });
export const toast = (m: string) => document.dispatchEvent(new CustomEvent("pv:say", { detail: m }));
export const openBasket = () => document.dispatchEvent(new Event("pv:open-basket"));
export const calm = () => document.documentElement.classList.contains("calm");

// Prices in pence, written the shop's way. No browser code here, so pages can use it too.
import type { Tier } from "./store/types";
export const gbp = (p: number) => "£" + (p / 100).toFixed(2), quid = (p: number) => (p % 100 ? gbp(p) : "£" + p / 100);
/** The best multi-buy step this many reach. */
export const step = (t: Tier[], n: number) => t.filter(([q]) => q <= n).at(-1);
export const cost = (l: { price: number; tiers: Tier[] }, q: number, together: number) => { const s = step(l.tiers, together); return s ? Math.min(q * l.price, Math.round((q * s[1]) / s[0])) : q * l.price; };

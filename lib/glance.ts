// The comparison table and the price questions on category pages. Everything is read from the catalogue, so it is right on the day it is shown.
import type { Category, Item } from "./store/types"; import { specsOf, wordsOf } from "./store"; import { gbp, quid } from "./money";
type Row = { i: Item; cells: string[] };
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;"), isPod = (i: Item) => /\b(pods?|cartridges?|refills?)\b/i.test(i.n) && !/\bkits?\b/i.test(i.n), POWER = /(\d+(?:\.\d+)?)\s*W?\s*(?:to|-)\s*(\d+(?:\.\d+)?)\s*W\b|(\d+(?:\.\d+)?)\s*W\b/i;
const spec = (id: number, name: RegExp) => specsOf(id).find(([a]) => name.test(a))?.[1] ?? "";
/** Older products have no table of facts. A figure from their text counts only when it is the one figure of its kind there. */
const lone = (id: number, rx: RegExp) => { if (specsOf(id).length) return ""; const l = [...new Set((wordsOf(id).match(rx) ?? []).map(x => x.replace(/\s/g, "")))]; return l.length === 1 ? l[0] : ""; };
const battery = (id: number) => (spec(id, /^battery( capacity)?$/i).match(/\d[\d,]*\s?mAh/i)?.[0] ?? "").replace(/\s/g, "") || lone(id, /\d[\d,]{2,5}\s?mAh/gi), power = (id: number) => { const m = (spec(id, /^((max(imum)? )?(power )?output( power| range)?|power)$/i) || lone(id, /\b\d{1,2}\s?W\b/g)).match(POWER); return !m ? "" : m[3] ? `Up to ${m[3]}W` : `${m[1]} to ${m[2]}W`; };
const ohms = (i: Item) => { const l = i.oh?.length ? i.oh : [...new Set((spec(i.id, /resistance|^coil/i).match(/\d\.\d+\s?(?:Ω|ohm)/gi) ?? []).map(x => x.replace(/\s?ohm/i, "Ω").replace(/\s/g, "")))]; return l.slice(0, 5).join(", "); };
const ratio = (id: number) => { const m = spec(id, /^vg\s?[/:]?\s?pg/i).match(/(\d\d)\s?%?\s?VG\s?[/:]\s?(\d\d)\s?%?\s?PG/i); return m ? `${m[1]}/${m[2]}` : ""; }, mg = (i: Item) => (i.mg?.length ? i.mg.map(m => m + "mg").join(", ") : ""), puffs = (i: Item) => (i.pf ? `Up to ${i.pf.toLocaleString("en-GB")}` : ""), price = (i: Item) => (i.from ? "From " : "") + gbp(i.p);
/** Columns that nearly every row leaves empty are dropped. */
function table(head: string[], rows: Row[]) {
  if (rows.length < 3) return ""; const keep = head.map((_, k) => k === 0 || rows.filter(r => r.cells[k]).length >= Math.max(2, rows.length * 0.4));
  if (keep.filter(Boolean).length < 3) return "";
  return `<table><thead><tr>${head.filter((_, k) => keep[k]).map(h => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.cells.filter((_, k) => keep[k]).map((c, k) => (k ? `<td>${esc(c) || "See product"}</td>` : `<th scope="row"><a href="/product/${r.i.slug}/">${esc(r.i.n)}</a></th>`)).join("")}</tr>`).join("")}</tbody></table>`;
}
const HARD = ["Kit", "Battery", "Output", "Puffs", "Price"], PODS = ["Pods", "Resistance", "Puffs", "Price"], WET = ["E-liquid", "Size", "Strength", "VG/PG", "Price"];
export function compare(c: Category, items: Item[]): [string, [string, string][]][] {
  if (/vape-brands|3-for-|nic-shots|pouches|accessories|coils|best-selling/.test(c.path)) return [];
  const live = items.filter(i => !i.out), kit = live.filter(i => !isPod(i)), pod = live.filter(isPod), name = c.name.replace(/ Kits & Pods$/, ""), out: [string, [string, string][]][] = [], put = (h: string, t: string) => { if (t) out.push([h, [["table", t]]]); };
  if (/\/vape-kits\//.test(c.path)) { put(`${c.made === "series" ? name + " kits" : c.name} compared`, table(HARD, kit.slice(0, 12).map(i => ({ i, cells: [i.n, battery(i.id), power(i.id), puffs(i), price(i)] })))); if (c.made === "series") put(`${name} pods compared`, table(PODS, pod.slice(0, 8).map(i => ({ i, cells: [i.n, ohms(i), puffs(i), price(i)] })))); }
  else if (/\/vape-pods\//.test(c.path)) put(`${c.name} compared`, table(PODS, pod.slice(0, 12).map(i => ({ i, cells: [i.n, ohms(i), puffs(i), price(i)] }))));
  else if (/\/e-liquids\//.test(c.path)) { // no more than two from one brand, unless the page is about one brand
    const seen = new Map<string, number>(), l = (c.made === "brand" ? live : live.filter(i => { const n = seen.get(i.b) ?? 0; seen.set(i.b, n + 1); return n < 2; })).slice(0, 10); put(`${c.name} compared`, table(WET, l.map(i => ({ i, cells: [i.n, i.ml ? i.ml + "ml" : "", mg(i), ratio(i.id), price(i)] })))); }
  return out;
}
/** Price, strength and offer questions, for the pages this site makes. */
export function asked(c: Category, items: Item[]): [string, string][] {
  const live = items.filter(i => !i.out), have = c.faq.map(f => f[0].toLowerCase()).join(" "), out: [string, string][] = []; if (!c.made || live.length < 2) return out;
  const one = live.filter(i => !/box of|\(\d+ ?[x×]|multi ?pack|bundle/i.test(i.n)), l = one.length > 1 ? one : live, lo = Math.min(...l.map(i => i.p)), hi = Math.max(...l.map(i => i.p)), at = l.find(i => i.p === lo)!, link = (i: Item) => `<a href="/product/${i.slug}/">${esc(i.n)}</a>`;
  out.push([`How much do ${c.name} cost?`, lo === hi ? `They are ${gbp(lo)} each on this page.` : `Prices start at ${gbp(lo)}${l.filter(i => i.p === lo).length === 1 ? ` for ${link(at)}` : ""} and go up to ${gbp(hi)}.`]);
  const s = [...new Set(l.flatMap(i => i.mg ?? []))].filter(Boolean).sort((a, b) => a - b); if (/e-liquids/.test(c.path) && s.length > 1 && !/strength|mg/.test(have) && c.made !== "strength") out.push([`What nicotine strengths do ${c.name} come in?`, `${s.map(x => x + "mg").join(", ").replace(/, ([^,]+)$/, " and $1")}. The strengths for each flavour are on its product page.`]);
  const d = [...l].filter(i => i.t?.length).sort((a, b) => (b.pf ?? 0) - (a.pf ?? 0)).slice(0, 4); if (d.length && !/offer/.test(have)) out.push([`Is there a multi-buy offer on ${c.name}?`, `Yes. ${d.map(i => `${link(i)} is ${i.t![0][0]} for ${quid(i.t![0][1])}`).join(", ")}. You can mix the flavours or colours of one product.`]);
  return out;
}

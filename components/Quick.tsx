"use client";
// Choosing flavours without leaving a list. Opens from any button with data-quick="<product>". Also the "save for later" hearts.
import { useEffect, useMemo, useRef, useState } from "react";
import type { Item } from "@/lib/store/types"; import { UPLOADS } from "@/lib/store/rules"; import { cost, countOf, gbp, openBasket, put, quid, step, toast, useBasket, type Line } from "@/lib/basket"; import { find, has, photo, plural, start, type Pick } from "@/lib/options"; import { Svg } from "./Svg"; import { Qty } from "./Qty"; import { tone } from "./Card";
export type QuickData = Pick & { item: Item };
const small = (p: QuickData, n: number | null) => { const i = n === null ? undefined : p.images[n]; return i ? UPLOADS + (i.t ? i.s.slice(0, i.s.lastIndexOf(".")) + i.t : i.s) : ""; };
const SAVED = "pv-saved", saved = (): number[] => { try { return JSON.parse(localStorage.getItem(SAVED) ?? "[]"); } catch { return []; } };
export function Quick() {
  const [p, setP] = useState<QuickData | null>(null), [n, setN] = useState<Record<string, number>>({}), [q, setQ] = useState(""), [sel, setSel] = useState<(number | null)[]>([]), at = useRef<HTMLDialogElement>(null), basket = useBasket();
  useEffect(() => {
    const ac = new AbortController(); let busy = false;
    const hearts = () => { const l = saved(); document.querySelectorAll<HTMLElement>("[data-save]").forEach(b => { const on = String(l.includes(+b.dataset.save!)); if (b.getAttribute("aria-pressed") !== on) b.setAttribute("aria-pressed", on); }); }; hearts(); const mo = new MutationObserver(hearts); mo.observe(document.getElementById("app")!, { childList: true, subtree: true });
    document.addEventListener("click", async e => {
      const h = (e.target as Element).closest<HTMLElement>("[data-save]"); if (h) { const id = +h.dataset.save!, l = saved(), on = l.includes(id); try { localStorage.setItem(SAVED, JSON.stringify(on ? l.filter(x => x !== id) : [...l, id])); } catch {} hearts(); document.dispatchEvent(new Event("pv:saved")); return toast(on ? "Removed from saved" : "Saved on this device, no account needed"); }
      const b = (e.target as Element).closest<HTMLElement>("[data-quick]"); if (!b || busy) return; busy = true; b.setAttribute("aria-busy", "true");
      try {
        const r = await fetch(`/data/quick/${b.dataset.quick}/`); if (!r.ok) throw 0; const d: QuickData = await r.json(), img = d.item.c ? `/p/${d.id}.webp` : small(d, 0);
        if (!d.stock) return toast(`${d.name} is sold out.`);
        if (!d.axes.length) { const o = d.opts[0]; put([{ id: d.id, vid: o?.id ?? d.id, slug: d.slug, name: d.name, opt: "", sub: "", img, price: o?.price ?? d.price, tiers: d.tiers, grp: d.grp, mates: d.mates, q: 1 }]); return openBasket(); }
        setP(d); setN({}); setQ(""); setSel(start(d)); requestAnimationFrame(() => { at.current?.showModal(); at.current?.querySelector(".q-l")?.scrollTo(0, 0); });
      } catch { toast("That did not open. Please try again."); } finally { busy = false; b.removeAttribute("aria-busy"); }
    }, { signal: ac.signal });
    return () => { ac.abort(); mo.disconnect(); };
  }, []);
  // Rows: the flavours; or, for products without flavours, their strengths, sizes or resistances.
  const rowAxis = p ? p.main ?? 0 : 0, axis = p?.axes[rowAxis], rest = p ? p.axes.map((a, i) => ({ a, i })).filter(x => x.i !== rowAxis) : [];
  const rows = useMemo(() => { if (!p || !axis) return []; const w = q.toLowerCase().split(/\s+/).filter(Boolean); return axis.terms.map((t, i) => ({ t, i, ok: has(p, rowAxis, i) })).filter(r => w.every(x => r.t.toLowerCase().includes(x))).sort((a, b) => +b.ok - +a.ok); }, [p, axis, rowAxis, q]);
  if (!p || !axis) return <dialog className="quick" ref={at} aria-label="Choose options" />;
  const key = (i: number, s: (number | null)[] = sel) => s.map((x, k) => (k === rowAxis ? i : x)).join("|"), pick = (k: string) => k.split("|").map(x => (x === "" ? null : +x)), ls = Object.entries(n).filter(x => x[1] > 0).map(([k, c]) => ({ s: pick(k), c, o: find(p, pick(k)) })).filter(x => x.o), c = ls.reduce((a, x) => a + x.c, 0), had = countOf(p.id, basket, p.grp), all = c + had, sum = ls.reduce((a, x) => a + cost({ price: x.o!.price, tiers: p.tiers }, x.c, all), 0), full = ls.reduce((a, x) => a + x.c * x.o!.price, 0), on = step(p.tiers, all), next = p.tiers.find(t => t[0] > all), save = full - sum, W = axis.word, term = (s: (number | null)[]) => p.axes.map((a, i) => (i === rowAxis ? "" : a.terms[s[i] ?? 0])).filter(Boolean).join(", ");
  const bump = (i: number, by: number) => { const k = key(i); if (by > 0 && !find(p, pick(k))?.stock) return toast(`${axis.terms[i]} is sold out in ${term(sel)}.`); setN(x => ({ ...x, [k]: Math.max(0, (x[k] ?? 0) + by) })); }, soft = !p.item.c || (p.item.c as number[]).length > 3;
  const add = () => { put(ls.map<Line>(x => ({ id: p.id, vid: x.o!.id, slug: p.slug, name: p.name, opt: axis.terms[x.s[rowAxis] ?? 0], sub: term(x.s), img: small(p, photo(p, x.s[rowAxis] ?? 0) ?? 0), price: x.o!.price, tiers: p.tiers, grp: p.grp, mates: p.mates, max: p.max, q: x.c, pick: p.axes.map((a, i) => (x.s[i] === null ? "" : a.terms[x.s[i] ?? 0])).filter(Boolean) }))); at.current?.close(); openBasket(); };
  return <dialog className="quick" ref={at} aria-labelledby="qh" style={tone(p.item.c?.[2] ?? 255)}>
    <div className={"q-h" + (soft ? " soft" : "")} style={{ "--n": Math.min(all, 5) } as React.CSSProperties}><i className="lq-b" aria-hidden="true" /><img src={p.item.c ? `/p/${p.id}.webp` : small(p, 0)} alt="" /><div><h2 id="qh">{p.name}</h2><p>{p.item.from ? "From " : ""}<b>{gbp(p.price)}</b>{p.was > p.price ? <> <s>{gbp(p.was)}</s></> : null}</p><p><a href={`/product/${p.slug}/`}>See full details</a></p></div><button type="button" className="round" onClick={() => at.current?.close()} aria-label="Close"><Svg n="x" /></button></div>
    {p.tiers.length > 0 && <ul className="q-t">{p.tiers.map(t => <li key={t[0]} className={c && on?.[0] === t[0] ? "on" : ""}><b>{t[0]} for {quid(t[1])}</b><small>{gbp(Math.round(t[1] / t[0]))} each</small></li>)}</ul>}
    {rest.map(({ a, i }) => <fieldset className="q-seg" key={i}><legend>{a.name}</legend><div className="seg">{a.terms.map((t, k) => <label key={t}><input type="radio" name={"q" + i} checked={sel[i] === k} onChange={() => setSel(s => s.map((x, j) => (j === i ? k : x)))} /><span>{t}</span></label>)}</div></fieldset>)}
    {axis.terms.length > 8 && <label className="ff q-f"><Svg n="find" /><span className="vh">Find a {W}</span><input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={`Find one of ${axis.terms.length} ${plural(W)}`} autoComplete="off" /></label>}
    <ul className="q-l">{rows.map(({ t, i, ok }) => { const k = n[key(i)] ?? 0, ph = p.main === null ? "" : small(p, photo(p, i)), o = find(p, pick(key(i))); return <li key={i} className={(ok ? "" : "out") + (k ? " has" : "")}>{p.main !== null && <i className={"th" + (ph ? "" : " gap")}>{ph && <img src={ph} alt="" loading="lazy" />}</i>}<span>{t}{p.item.from && o ? <small className="q-p">{gbp(o.price)}</small> : null}</span>{ok ? <Qty q={k} name={t} zero onChange={by => bump(i, by)} /> : <small>Sold out</small>}</li>; })}{!rows.length && <li className="q-none">No {W} matches that.</li>}</ul>
    <div className="q-s" aria-live="polite"><p><b>{c ? `${c} chosen` : `Choose your ${plural(W)}`}{had ? `, ${had} in basket` : ""}</b><span className={(c && next && next[0] - all <= 2) || save > 2 ? "yes" : ""}>{c && next && next[0] - all <= 2 ? `Add ${next[0] - all} more for ${next[0]} for ${quid(next[1])}` : save > 2 ? `You save ${gbp(save)}` : p.tiers.length ? `Mix any ${plural(W)} for the multi-buy price` : ""}</span></p><strong>{c ? gbp(sum) : ""}</strong><button type="button" className="cta" disabled={!c} onClick={add}>{c ? `Add ${c} to basket` : "Add to basket"}</button></div>
  </dialog>;
}

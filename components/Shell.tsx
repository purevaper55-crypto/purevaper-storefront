"use client";
// Everything that is on every page and reacts: menu, clock, footer, basket drawer, flavour panel, 18+ check, cookie notice, messages.
import { useEffect, useRef, useState } from "react"; import { usePathname, useRouter } from "next/navigation";
import { startNav } from "@/lib/client/nav"; import { UK } from "@/lib/client/dispatch"; import { startFooter } from "@/lib/client/footer"; import { startGate } from "@/lib/client/gate";
import { announce, change, clear, countOf, gbp, isFree, PAIR, sent, step, toCheckout, totals, useBasket, wasSent, type Answer, type Line } from "@/lib/basket"; import { FREE_OVER } from "@/lib/store/rules";
import { Svg } from "./Svg"; import { Qty } from "./Qty"; import { Quick } from "./Quick";

export function Shell() {
  const router = useRouter(), path = usePathname(), [say, setSay] = useState(""), [cookie, setCookie] = useState(false), drawer = useRef<HTMLDialogElement>(null), first = useRef(true);
  useEffect(() => {
    UK(); startNav(); startFooter(); announce(); startGate(() => { try { if (!localStorage.getItem("pv-cookies")) setCookie(true); } catch {} });
    let t = 0; const ac = new AbortController(), on = { signal: ac.signal };
    document.addEventListener("pv:say", e => { setSay((e as CustomEvent<string>).detail); clearTimeout(t); t = window.setTimeout(() => setSay(""), 3800); }, on);
    const open = () => { const d = drawer.current; if (d && !d.open) d.showModal(); }; document.addEventListener("pv:open-basket", open, on);
    // Links in the menu, footer and store texts change page without a full reload.
    const link = (e: Event) => { const a = (e.target as Element).closest?.("a[href]"); const h = a?.getAttribute("href") ?? ""; return a && /^\/(?!\/)/.test(h) && !a.hasAttribute("target") && !/^\/(data|api|my-account|checkout)\//.test(h) ? h : ""; };
    document.addEventListener("click", e => {
      const act = (e.target as Element).closest<HTMLElement>("[data-act]")?.dataset.act; if (act === "basket") return open(); if (act === "cookies") return setCookie(true);
      if (act === "motion") { const still = document.documentElement.classList.contains("calm"); try { localStorage.setItem("pv-motion", still ? "on" : "off"); } catch {} return location.reload(); }
      if (e.target instanceof HTMLDialogElement && !e.target.classList.contains("gate")) return e.target.close();
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; const h = link(e); if (!h) return; e.preventDefault(); router.push(h);
    }, on);
    let w = 0; document.addEventListener("pointerover", e => { const h = link(e); clearTimeout(w); if (h) w = window.setTimeout(() => router.prefetch(h), 90); }, on);
    return () => { ac.abort(); clearTimeout(t); };
  }, [router]);
  useEffect(() => { if (first.current) { first.current = false; return; } document.dispatchEvent(new Event("pv:page")); document.querySelectorAll<HTMLDialogElement>("dialog[open]:not(.gate)").forEach(d => d.close()); }, [path]);
  const answer = (v: "essential" | "all") => { try { localStorage.setItem("pv-cookies", v); } catch {} setCookie(false); };
  return <>
    <Drawer at={drawer} /><Quick />
    <div className="cookie" role="region" aria-label="Cookie choices" hidden={!cookie}><p><b>Your cookie choice</b> We always use the cookies that keep your basket working. We only use others, such as analytics, if you say yes.</p><div><button type="button" className="ghost" onClick={() => answer("essential")}>Only essential</button><button type="button" className="ghost" onClick={() => answer("all")}>Allow all</button></div></div>
    <p className="toast" role="status" hidden={!say}>{say}</p>
  </>;
}

function Drawer({ at }: { at: React.RefObject<HTMLDialogElement | null> }) {
  const lines = useBasket(), T = totals(lines), sum = T.sum, ids = [...new Set(lines.map(l => l.id))], close = () => at.current?.close();
  const [busy, setBusy] = useState(false), [word, setWord] = useState(""), [ask, setAsk] = useState<Answer | null>(null), [back, setBack] = useState(false), key = lines.map(l => l.vid + "x" + l.q).join();
  useEffect(() => { setAsk(null); setWord(""); }, [key]);
  useEffect(() => { const on = () => { setBusy(false); setBack(wasSent()); }; on(); addEventListener("pageshow", on); document.addEventListener("pv:open-basket", on); return () => { removeEventListener("pageshow", on); document.removeEventListener("pv:open-basket", on); }; }, []);
  const leave = (a: Answer) => { sent(true); setBusy(true); location.href = a.url; };
  async function go() {
    if (busy) return; if (ask) return leave(ask); setBusy(true); setWord("");
    try { const a = await toCheckout(lines); if (!a.gone.length && a.total <= sum) return leave(a); setAsk(a); } catch (e) { setWord(e instanceof Error ? e.message : ""); } setBusy(false);
  }
  const lost = ask?.gone.map(g => { const l = lines.find(x => x.vid === g.vid); return l ? [l.name, l.opt, l.sub].filter(Boolean).join(", ") : ""; }).filter(Boolean) ?? [], none = !!ask && ask.total === 0;
  const row = (l: Line) => { const n = lines.indexOf(l); return <li className="ln" key={n}><span className="pic">{l.img && <img src={l.img} alt="" />}</span><span className="nm">{l.opt || l.sub || l.name}{l.opt && l.sub ? <small>{l.sub}</small> : null}</span><Qty q={l.q} name={l.opt || l.name} onChange={by => change(n, by)} /><b className="lp">{gbp(T.line[n])}</b></li>; };
  return <dialog className="drawer" aria-label="Basket" ref={at}>
    <div className="dr-h"><h2>Your basket</h2><button type="button" className="round" onClick={close} aria-label="Close basket"><Svg n="x" /></button></div>
    <div className="free"><p>{!sum ? "Free UK delivery over £30" : isFree(sum, lines) ? "You have free UK delivery" : `${gbp(FREE_OVER + 1 - sum)} away from free UK delivery`}</p><i style={{ "--w": Math.min(100, (sum / (FREE_OVER + 1)) * 100) + "%" } as React.CSSProperties} /></div>
    <ul className="lines">{!lines.length && <li className="empty">Your basket is empty.</li>}{ids.map(id => { const l = lines.filter(x => x.id === id), n = countOf(id, lines), s = (l[0].grp ? T.kind === "brand" && T.grp === l[0].grp : T.kind === "more") ? step(l[0].tiers, n) : undefined, pair = T.kind === "pair" && l.some(x => T.line[lines.indexOf(x)] < x.q * x.price); return [<li className="grp" key={"g" + id}><b><a href={`/product/${l[0].slug}/`}>{l[0].name}</a></b>{s ? <small>{n} at {gbp(Math.round(s[1] / s[0]))} each</small> : pair ? <small>Pods + kit, {PAIR}% off</small> : null}</li>, ...l.map(row)]; })}</ul>
    <div className="dr-f"><p className="sub"><span>Subtotal</span><b>{gbp(sum)}</b></p>{T.lost && <p className="hint">You can get only one discount at a time.</p>}<p className="hint">Delivery is added at checkout. Second Class £3, First Class £5, Special Delivery £9.99.</p><div role="status">{word && <p className="dr-n">{word}</p>}{ask && <div className="dr-n">{lost.length > 0 && <><b>Not available right now</b><ul>{lost.map(x => <li key={x}>{x}</li>)}</ul></>}{none ? null : <p>Your basket at the checkout: <b>{gbp(ask.total)}</b></p>}</div>}{back && lines.length > 0 && !ask && !busy && <p className="dr-n">Finished your order? <button type="button" className="lk" onClick={() => { clear(); setBack(false); }}>Empty this basket</button></p>}</div><button type="button" className="cta" disabled={!sum || none} aria-busy={busy} onClick={go}>{busy ? "Opening secure checkout" : ask ? (lost.length ? "Continue without " + (lost.length > 1 ? "them" : "it") : "Continue to checkout") : "Go to secure checkout"}</button><p className="pay"><span>Visa</span><span>Mastercard</span><span>Apple Pay</span><span>Google Pay</span></p></div>
  </dialog>;
}

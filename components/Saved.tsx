"use client";
import { useEffect, useState } from "react"; import type { Item } from "@/lib/store/types"; import { Card } from "./Card"; import { gbp, openBasket, total, useBasket } from "@/lib/basket";
/** The products with a heart, kept on this device only. */
export function Saved() {
  const [l, setL] = useState<Item[] | null>(null), [bad, setBad] = useState(false);
  useEffect(() => { let live = true; const read = async () => { let ids: number[] = []; try { ids = JSON.parse(localStorage.getItem("pv-saved") ?? "[]"); } catch {} if (!ids.length) return setL([]); try { const r = await fetch(`/data/saved/${ids.slice(-200).join("-")}/`); if (!r.ok) throw 0; const d = await r.json(); if (live) { setL(d); setBad(false); } } catch { if (live) setBad(true); } }; read(); document.addEventListener("pv:saved", read); return () => { live = false; document.removeEventListener("pv:saved", read); }; }, []);
  if (bad) return <p className="sv-e">Your saved products did not load. Please refresh the page.</p>;
  if (!l) return <p className="sv-e" role="status">Loading your saved products</p>;
  return l.length ? <ul className="k-list">{l.map(i => <Card key={i.id} i={i} />)}</ul> : <div className="sv-e"><p>Nothing saved yet. Press the heart on any product and it waits for you here.</p><p className="go"><a className="cta" href="/shop/">Shop all products</a></p></div>;
}
/** The /basket/ address: the same basket as the drawer, which opens by itself. */
export function BasketPage() {
  const l = useBasket(), n = l.reduce((a, x) => a + x.q, 0), [up, setUp] = useState(false); useEffect(() => { setUp(true); const t = setTimeout(() => countAny() && openBasket(), 350); return () => clearTimeout(t); }, []);
  return !up || !n ? <><p>{up ? "Your basket is empty." : " "}</p><p className="go"><a className="cta" href="/shop/">Shop all products</a></p></> : <><p>{n} {n === 1 ? "item" : "items"}, {gbp(total(l))}</p><p className="go"><button type="button" className="cta" onClick={openBasket}>Open basket and check out</button><a href="/shop/">Continue shopping</a></p></>;
}
const countAny = () => { try { return JSON.parse(localStorage.getItem("pv-basket") ?? "[]").length > 0; } catch { return false; } };

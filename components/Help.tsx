"use client";
// Two small tools on the help pages. Neither sends anything to us: one opens Royal Mail's tracking page, the other the shopper's own email app.
import { useState } from "react";
export function Track() {
  const [n, setN] = useState(""), [bad, setBad] = useState(false);
  return <form className="tool" noValidate onSubmit={e => { e.preventDefault(); const c = n.replace(/\s+/g, "").toUpperCase(); if (!/^[A-Z0-9]{9,27}$/.test(c)) return setBad(true); setBad(false); window.open("https://www.royalmail.com/track-your-item#/tracking-results/" + c, "_blank", "noopener"); }}>
    <label htmlFor="trk">Royal Mail tracking number</label><div><input id="trk" value={n} onChange={e => { setN(e.target.value); setBad(false); }} autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder="e.g. AB123456789GB" aria-invalid={bad} aria-describedby="trk-m" /><button type="submit" className="cta">Track</button></div><p id="trk-m" role="status">{bad ? "Check the number: it is the long code of letters and numbers in your shipping confirmation email." : <>Opens Royal Mail in a new tab. Have an account? See your orders in <a href="/my-account/orders/">My Account</a>.</>}</p></form>;
}
export function Write() {
  const [f, setF] = useState({ name: "", order: "", text: "" }), [bad, setBad] = useState(false), set = (k: keyof typeof f) => (e: { target: { value: string } }) => { setF({ ...f, [k]: e.target.value }); setBad(false); };
  return <form className="tool wide" noValidate onSubmit={e => { e.preventDefault(); if (!f.text.trim()) return setBad(true); location.href = `mailto:info@purevaper.co.uk?subject=${encodeURIComponent(f.order ? "Order " + f.order : "Question for Pure Vaper")}&body=${encodeURIComponent(f.text.trim() + (f.name ? "\n\n" + f.name : ""))}`; }}>
    <h2>Write to us</h2><div className="two"><p><label htmlFor="w-n">Your name</label><input id="w-n" value={f.name} onChange={set("name")} autoComplete="name" /></p><p><label htmlFor="w-o">Order number, if you have one</label><input id="w-o" value={f.order} onChange={set("order")} autoComplete="off" /></p></div><p><label htmlFor="w-t">Your message</label><textarea id="w-t" rows={5} value={f.text} onChange={set("text")} aria-invalid={bad} aria-describedby="w-m" /></p><button type="submit" className="cta">Open in my email app</button><p id="w-m" role="status">{bad ? "Please write your message first." : "Your email app opens with the message ready. Press send there."}</p></form>;
}

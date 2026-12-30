"use client";
// Movement on the product page: sections ease in once as they are reached, the reading guide follows you, the delivery line counts down.
import { useEffect } from "react"; import { UK } from "@/lib/client/dispatch"; import { calm } from "@/lib/basket"; import { row, snug } from "@/lib/frame";
export function Live() {
  useEffect(() => {
    const app = document.getElementById("main")!, $ = (s: string) => app.querySelector<HTMLElement>(s), $$ = (s: string) => [...app.querySelectorAll<HTMLElement>(s)], still = calm(), eyes: IntersectionObserver[] = [], ac = new AbortController();
    const eta = () => { const { wall, work, next, CUTOFF } = UK() as { wall: () => { day: Date; secs: number }; work: (d: Date) => boolean; next: (d: Date) => Date; CUTOFF: number }, end = CUTOFF * 60, { day, secs } = wall(), mins = Math.ceil(secs / 60), today = work(day) && mins < end, arrive = next(today ? day : next(day)), left = end - mins, name = arrive.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }), b = $("[data-eta]"); if (b) b.textContent = today ? `Order within ${left >= 60 ? Math.floor(left / 60) + "h " : ""}${left % 60}m for estimated delivery ${name}` : `Order now for estimated delivery ${name}`; };
    eta(); const clock = setInterval(eta, 30000);
    const guide = () => { const ul = $(".index ul"), L = ul?.offsetParent ? [...ul.querySelectorAll("a")] : []; if (!ul || !L.length) return; const at = 160, secs = L.map(a => document.getElementById(a.getAttribute("href")!.slice(1))!.getBoundingClientRect()), k = Math.max(0, secs.findLastIndex(r => r.top < at)), mid = (n: number) => L[n].parentElement!.offsetTop + L[n].offsetHeight / 2, next = secs[k + 1]?.top ?? secs[k].bottom, part = Math.min(1, Math.max(0, (at - secs[k].top) / (next - secs[k].top)));
      ul.style.setProperty("--y", mid(k) + (k < L.length - 1 ? (Math.max(0, part - 0.65) / 0.35) * (mid(k + 1) - mid(k)) : 0) + "px"); L.forEach((a, n) => { a.classList.toggle("on", n === k); a.classList.toggle("past", n < k); if (n === k) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); }); };
    let tick = 0; const later = () => { tick ||= requestAnimationFrame(() => { tick = 0; guide(); }); }; addEventListener("scroll", later, { passive: true, signal: ac.signal }); addEventListener("resize", later, { signal: ac.signal }); guide();
    app.addEventListener("click", e => { const a = (e.target as Element).closest('a[href^="#"]'), t = a && document.getElementById(a.getAttribute("href")!.slice(1)); if (t) { e.preventDefault(); t.scrollIntoView({ behavior: still ? "auto" : "smooth" }); } }, { signal: ac.signal });
    const fits = [...$$(".sp-f, .st-f > div").map(snug), ...$$(".lineup").map(row)];
    if (!still) {
      const num = (b: HTMLElement) => { const m = b.textContent!.match(/^([\d.,]+)(.*)$/), to = m && +m[1].replace(/,/g, ""), full = b.textContent; if (!m || !to) return; const dp = (m[1].split(".")[1] ?? "").length, t0 = performance.now(), go = (t: number) => { const x = Math.min(1, (t - t0) / 900), v = to * (1 - (1 - x) ** 3); b.textContent = x < 1 ? (m[1].includes(",") ? Math.round(v).toLocaleString("en-GB") : v.toFixed(dp)) + m[2] : full; if (x < 1) requestAnimationFrame(go); }; requestAnimationFrame(go); };
      const els = new Set<HTMLElement>(); for (const g of [".dl > *", ".dl-p li", ".rw", ".over > div:first-child", ".lineup img", "#features h2", ".top3 li", ".ticks li", ".sp > div:last-child", "#how h2", ".steps li", ".parts .cell", ".parts > section > h2", ".revs li", ".also h2"]) $$(g).forEach((x, n) => { x.classList.add("rv"); x.style.setProperty("--d", Math.min(n % 8, 7) * 55 + "ms"); els.add(x); });
      const io = new IntersectionObserver(es => es.forEach(x => { if (!x.isIntersecting && x.boundingClientRect.top > 0) return; x.target.classList.add("in"); io.unobserve(x.target); x.target.querySelectorAll<HTMLElement>("[data-num]").forEach(num); }), { rootMargin: "99999px 0px -7% 0px" }); els.forEach(x => io.observe(x)); eyes.push(io);
    }
    return () => { clearInterval(clock); ac.abort(); eyes.forEach(x => x.disconnect()); fits.forEach(f => f?.()); };
  }, []);
  return null;
}

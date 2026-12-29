import type { Item } from "@/lib/store/types"; import { gbp, quid } from "@/lib/money"; import { plural } from "@/lib/options"; import { UPLOADS } from "@/lib/store/rules"; import { Svg } from "./Svg";
export const tone = (h: number) => ({ "--h": h, "--v": h > 60 && h < 130 ? 0.87 : 0.78 }) as React.CSSProperties;
export const short = (n: number) => (n >= 1000 ? n / 1000 + "K" : String(n));
export const pic = (i: Item) => (i.c ? `/p/${i.id}.webp` : i.i ? UPLOADS + i.i : "");
export const isSoft = (i: Item) => !i.c || (i.c as number[]).length > 3;
/** The big word behind the product: puffs for vapes, bottle size or strength for liquids. */
const mark = (i: Item) => (i.pf ? short(i.pf) : i.ml ? i.ml + "ml" : i.mg?.length === 1 && i.mg[0] ? i.mg[0] + "mg" : "");
export function Card({ i, eager, hit }: { i: Item; eager?: boolean; hit?: string[] }) {
  const src = pic(i), m = mark(i), simple = !i.fl && !i.from && !(i.mg && i.mg.length > 1) && !i.oh, t = i.t?.[0];
  return <li className={"kit" + (isSoft(i) ? " soft" : "") + (i.out ? " gone" : "")} data-id={i.id} style={tone(i.c?.[2] ?? 255)}>
    <div className="tile">{m && <span className={"pf" + (m.length > 4 ? " long" : "")} aria-hidden="true">{m}</span>}<i className="lq-b" aria-hidden="true" />{src && <span className="k-one"><img src={src} width={i.c?.[0] ?? 300} height={i.c?.[1] ?? 300} alt="" decoding="async" {...(eager ? { fetchPriority: "high" as const } : { loading: "lazy" as const })} /></span>}</div>
    {i.out ? <span className="off no">Sold out</span> : t ? <span className="off">{t[0]} for {quid(t[1])}</span> : null}
    <button type="button" className="k-save" data-save={i.id} aria-pressed="false" aria-label={`Save ${i.n} for later`}><Svg n="heart" /></button>
    <div className="kt">{i.b && <p className="kb">{i.b}</p>}<h3><a href={`/product/${i.slug}/`}>{i.n}</a></h3>
      <p className="kf">{i.pf ? <span>Up to {i.pf.toLocaleString("en-GB")} puffs</span> : null}{i.fl && i.kind ? <span>{i.fl.length} {i.fl.length === 1 ? i.kind : plural(i.kind)}</span> : null}{!i.pf && !!i.mg?.length && i.mg.some(Boolean) ? <span>{i.mg.length > 1 ? `${i.mg[0]}mg to ${i.mg.at(-1)}mg` : `${i.mg[0]}mg`}</span> : null}{i.oh?.length ? <span>{i.oh.join(", ")}</span> : null}</p>
      {hit?.length ? <p className="hit"><b>{hit[0]}</b>{hit.length > 1 ? ` and ${hit.length - 1} more` : ""}</p> : null}
      <div className="kp"><p>{i.from ? <small>From </small> : null}<b className={i.w > i.p ? "cut" : ""}>{gbp(i.p)}</b>{i.w > i.p ? <> <s>{gbp(i.w)}</s></> : null}</p>
        {i.out ? <a className="pickb" href={`/product/${i.slug}/`} aria-label={`See ${i.n}`}>See</a> : <button type="button" className="pickb" data-quick={i.slug} aria-label={simple ? `Add ${i.n}` : `Choose options for ${i.n}`}>{simple ? "Add" : "Choose"}</button>}</div></div></li>;
}

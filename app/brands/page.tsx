import type { Metadata } from "next"; import { brands, ready } from "@/lib/store"; import { Crumbs, Ld } from "@/components/Ld"; import { crumbLd } from "@/lib/seo";
export const metadata: Metadata = { title: { absolute: "Brands - Pure Vaper" }, description: "All the vape and e-liquid brands at Pure Vaper from A to Z. Pick a brand to see its kits, pods and e-liquids.", alternates: { canonical: "/brands/" } };
export default async function Page() {
  await ready();
  const l = brands().filter(b => b.items.length).sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase())), g = new Map<string, typeof l>(); for (const b of l) { const k = /^[a-z]/i.test(b.name) ? b.name[0].toUpperCase() : "0-9"; g.set(k, [...(g.get(k) ?? []), b]); }
  const c = [{ name: "Home", path: "/" }, { name: "Brands", path: "/brands/" }];
  return <main id="main"><Ld g={[crumbLd(c)]} /><div className="ch"><Crumbs l={c} /><div className="wrap ch-t"><h1>Brands</h1><div className="ch-i"><p>{l.length} brands, A to Z.</p></div></div></div>
    <div className="wrap az"><nav className="az-l" aria-label="Jump to a letter">{[...g.keys()].map(k => <a key={k} href={"#" + k}>{k}</a>)}</nav>{[...g].map(([k, bs]) => <section key={k} id={k}><h2>{k}</h2><ul>{bs.map(b => <li key={b.id}><a href={b.path}>{b.name} <small>{b.items.length}</small></a></li>)}</ul></section>)}</div></main>;
}

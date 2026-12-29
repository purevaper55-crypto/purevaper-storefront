// Rows of plain links to the pages closest to this one. They come from the products the pages share (lib/store/index.ts), never from a typed list.
import type { Link } from "@/lib/store/types";
export function Hubs({ rows, first }: { rows: [string, Link[]][]; first?: boolean }) {
  const l = rows.filter(r => r[1].length); if (!l.length) return null;
  return <nav className={"wrap hubs" + (first ? " first" : "")} aria-label="Related pages">{l.map(([t, a]) => <div key={t}><h2>{t}</h2><p>{a.map(x => <a key={x.path} href={x.path}>{x.name}</a>)}</p></div>)}</nav>;
}

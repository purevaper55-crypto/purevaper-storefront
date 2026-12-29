import { json } from "@/lib/seo";
export const Ld = ({ g }: { g: object[] }) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json(g) }} />;
export function Crumbs({ l }: { l: { name: string; path: string }[] }) { return <nav className="wrap crumbs" aria-label="Breadcrumb"><ol>{l.map((x, k) => <li key={x.path + k} aria-current={k === l.length - 1 ? "page" : undefined}>{k === l.length - 1 ? x.name : <a href={x.path}>{x.name}</a>}</li>)}</ol></nav>; }

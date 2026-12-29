import type { Metadata } from "next"; import { about } from "@/lib/seo"; import { notFound } from "next/navigation";
import { guides } from "@/lib/store/content"; import { brand, brands, cards, categories, common, known, ready } from "@/lib/store"; import type { Brand } from "@/lib/store/types"; import { split, View } from "@/components/View";
export const revalidate = 900; export const generateStaticParams = async () => [];
type P = { params: Promise<{ path: string[] }> };
const sum = (b: Brand) => about(b.seo.desc, b.name, `${b.items.length} ${b.items.length === 1 ? "product" : "products"} to choose from.`);
const get = async (params: P["params"]) => { await ready(); const [path, page] = split((await params).path.map(decodeURIComponent)); return { b: brand("/brand/" + path), page }; };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { b, page } = await get(params); if (!b) return {}; return { title: { absolute: b.seo.title + (page > 1 ? `, page ${page}` : "") }, description: page > 1 ? undefined : sum(b), alternates: { canonical: page > 1 ? `${b.path}page/${page}/` : b.path } }; }
export default async function Page({ params }: P) {
  const { b, page } = await get(params); if (!b) notFound(); const items = await cards(b.items), mine = new Set(b.items), up = brands().find(x => x.id === b.parent);
  // Links to the brand's own category pages ("IVG Nic Salts") and to the ranges inside a bigger brand.
  const subs = [...b.kids.map(k => brands().find(x => x.id === k)!).filter(k => k?.items.length).map(k => ({ name: k.name, path: k.path })), ...categories().filter(c => c.id < 0 && c.items.length && c.items.every(i => mine.has(i))).map(c => ({ name: c.name, path: c.path }))];
  const near = common(b.items, 0.25, 6).filter(x => !subs.some(s => s.path === x.path)), rows: [string, { name: string; path: string }[]][] = [[`${b.name} by type`, subs], ["Shop the category", near], ["Popular", known(items)], ["Guides", guides(b.items)]];
  return <View list={"b" + b.id} name={b.name} path={b.path} crumbs={[{ name: "Home", path: "/" }, { name: "Brands", path: "/brands/" }, ...(up ? [{ name: up.name, path: up.path }] : []), { name: b.name, path: b.path }]} items={items} page={page} desc={sum(b)} brand={{ name: b.name, path: b.path }} intro={b.intro} parts={subs} rows={rows} unit={["product", "products"]} />;
}

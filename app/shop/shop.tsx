import type { Metadata } from "next"; import { cards, catalogue, categories, ready } from "@/lib/store"; import { View } from "@/components/View";
// The live shop's own title and description stay as they are (the client 2026-12-25); DESC is for the structured data.
const DESC = "Every product at Pure Vaper in one place: pod kits, prefilled pods, nic salts, e-liquids, shortfills, coils and accessories";
export const shopMeta = (page: number): Metadata => ({ title: { absolute: "Shop - Pure Vaper" + (page > 1 ? `, page ${page}` : "") }, description: "Products Archive - Pure Vaper" + (page > 1 ? `, page ${page}` : ""), alternates: { canonical: page > 1 ? `/shop/page/${page}/` : "/shop/" } });
export async function Shop({ page }: { page: number }) {
  await ready(); const main = ["vape-kits", "vape-pods", "e-liquids", "nic-salts", "shortfills-e-liquids", "nicotine-pouches", "coils", "vape-accessories"].map(s => categories().find(c => c.slug === s)!).filter(Boolean);
  const ways = await Promise.all(main.map(async c => { const l = await cards(c.items); return { name: c.name, path: c.path, item: l.find(i => !i.out && i.c && i.c.length < 4) ?? l[0] }; }));
  return <View list="all" name="Shop" path="/shop/" crumbs={[{ name: "Home", path: "/" }, { name: "Shop", path: "/shop/" }]} items={await catalogue()} page={page} desc={DESC} intro="" unit={["product", "products"]} find="Find a product or flavour" ways={ways} waysTitle="Shop by category" />;
}

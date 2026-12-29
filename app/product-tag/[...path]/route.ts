// The old shop had 429 tag pages ("100ml", "elf-bar", "6000-puffs"). Each one leads to the brand or category that holds the same products.
import { brands, categories, ready } from "@/lib/store";
const E = "/product-category/e-liquids/", S = E + "shortfills-e-liquids/";
const RULES: [RegExp, string][] = [[/disposable/, "/product-category/vape-kits/prefilled-pod-kits/"], [/^600-puffs?$/, "/product-category/vape-brands/elf-bar/elf-bar-600-puffs/"], [/puff(s)?$|^\d+k$|^\d{4,5}$/, "/product-category/vape-kits/big-puff-vape-kits/"], [/nic-shot/, E + "nic-shots/"], [/nic-salt|^(5|10|20)mg$|^10ml$|intense-salts/, E + "nic-salts/"], [/200ml/, S + "200ml-shortfills/"], [/50ml/, S + "50ml-shortfills/"],
  [/shortfill|100ml|vape-juice|sub-ohm|high-vg|70-30|80-20|75-25|78-22|70vg/, S], [/prefilled-pods?$/, "/product-category/vape-pods/prefilled-pods/"], [/replacement-pod|^pods$/, "/product-category/vape-pods/replacement-pods/"], [/prefilled/, "/product-category/vape-kits/prefilled-pod-kits/"], [/pod-kit|refillable|vape-kit|starter/, "/product-category/vape-kits/"], [/liquid|juice|mg$|ml$|^\d\d-\d\d|pg|vg|mtl|dtl/, E]];
export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  await ready(); const t = (await params).path[0].toLowerCase(), live = new Set(categories().filter(c => c.items.length).map(c => c.path));
  const brand = brands().filter(b => b.items.length && (t === b.slug || t.startsWith(b.slug + "-"))).sort((a, b) => b.slug.length - a.slug.length)[0]?.path, rule = RULES.find(([r, p]) => r.test(t) && live.has(p))?.[1];
  return new Response(null, { status: 301, headers: { location: brand ?? rule ?? "/shop/", "cache-control": "public, s-maxage=86400" } });
}

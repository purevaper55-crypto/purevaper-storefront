// The sitemaps, at the same addresses as on the old shop (/sitemap_index.xml, /product-sitemap1.xml ...; the rewrite is in next.config.ts), plus one for brands.
import { brands, catalogue, categories, dates, photosOf, ready } from "@/lib/store"; import { contentIndex, pages, posts } from "@/lib/store/content"; import { SITE, UPLOADS } from "@/lib/store/rules";
export const revalidate = 3600;
type U = { p: string; d?: string; img?: string[] }; const PER = 200;
const x = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"), day = (d?: string) => (d ? d.replace(/Z?$/, "+00:00") : undefined), last = (l: (string | undefined)[]) => l.filter((d): d is string => !!d).sort().at(-1);
async function lists(): Promise<[string, U[]][]> {
  await ready(); const D = dates(), items = [...(await catalogue())].sort((a, b) => a.id - b.id), group = (l: { path: string; items: number[] }[]) => l.filter(c => c.items.length).map(c => ({ p: c.path, d: last(c.items.map(i => D[i])) }));
  const words = (l: ReturnType<typeof posts>) => l.map(a => ({ p: a.path, d: a.modified })), newest = last(Object.values(D)), post = words(posts()), prod: [string, U[]][] = [];
  for (let k = 0; k * PER < items.length; k++) prod.push([`product-sitemap${k + 1}`, items.slice(k * PER, (k + 1) * PER).map(i => ({ p: `/product/${i.slug}/`, d: D[i.id], img: photosOf(i.id) }))]);
  return [["page-sitemap", [{ p: "/", d: newest }, { p: "/shop/", d: newest }, { p: "/brands/" }, { p: "/blog/", d: last(post.map(a => a.d)) }, ...words(pages())]], ["product_cat-sitemap", group(categories())], ["product_brand-sitemap", group(brands())], ...prod, ["post-sitemap", post],
    ["category-sitemap", contentIndex().cats.map(c => ({ p: `/category/${c.slug}/`, d: last(posts().filter(a => a.cats.includes(c.slug)).map(a => a.modified)) }))], ["local-sitemap", [{ p: "/locations.kml" }]]];
}
export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const n = (await params).name, all = await lists(), head = '<?xml version="1.0" encoding="UTF-8"?>\n', send = (s: string) => new Response(head + s, { headers: { "content-type": "application/xml; charset=utf-8" } });
  if (n === "sitemap_index") return send(`<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${all.map(([k, l]) => { const d = day(last(l.map(u => u.d))); return `<sitemap><loc>${SITE}/${k}.xml</loc>${d ? `<lastmod>${d}</lastmod>` : ""}</sitemap>`; }).join("\n")}\n</sitemapindex>`);
  const l = all.find(([k]) => k === n)?.[1]; if (!l) return new Response("Not found", { status: 404 });
  return send(`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${l.map(u => `<url><loc>${x(SITE + u.p)}</loc>${u.d ? `<lastmod>${day(u.d)}</lastmod>` : ""}${(u.img ?? []).map(i => `<image:image><image:loc>${x(SITE + UPLOADS + i)}</image:loc></image:image>`).join("")}</url>`).join("\n")}\n</urlset>`);
}

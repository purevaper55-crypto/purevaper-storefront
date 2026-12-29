// A plain list of the main pages for AI tools. The old shop had this file too.
import { brands, categories, ready } from "@/lib/store"; import { pages, posts } from "@/lib/store/content"; import { SITE } from "@/lib/store/rules";
export const revalidate = 86400;
export async function GET() {
  await ready();
  const li = (l: { name: string; path: string; n?: number }[]) => l.map(c => `- [${c.name}](${SITE}${c.path})${c.n ? `: ${c.n} ${c.n === 1 ? "product" : "products"}` : ""}`).join("\n"), top = <T extends { items: number[]; name: string; path: string }>(l: T[], min: number) => [...l].filter(c => c.items.length >= min).sort((a, b) => b.items.length - a.items.length).map(c => ({ name: c.name, path: c.path, n: c.items.length }));
  return new Response(`# Pure Vaper\n\n> Vape Store stocking a huge range of eLiquids and Nicotine Salts\n\nUK online vape shop. Sales are only to adults aged 18 or over. Free UK delivery on orders over £30. Orders placed before 5pm on working days are sent the same day.\n\n## Shop by category\n\n${li(top(categories(), 5))}\n\n## Shop by brand\n\n${li(top(brands(), 5))}\n\n## Guides and reviews\n\n${li(posts().map(a => ({ name: a.title, path: a.path })))}\n\n## Help and policies\n\n${li(pages().map(a => ({ name: a.title, path: a.path })))}\n\n## All pages\n\n- [Sitemap](${SITE}/sitemap_index.xml)\n`, { headers: { "content-type": "text/plain; charset=utf-8" } });
}

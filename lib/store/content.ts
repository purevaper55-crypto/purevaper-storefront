// The info pages and the blog, as made by scripts/sync/5-content.ts.
import "server-only"; import fs from "node:fs"; import path from "node:path"; import { cache } from "react"; import type { Article, Brief, ContentIndex } from "./content-types";
const at = (f: string) => path.join(process.cwd(), "data/content", f), index = cache(() => JSON.parse(fs.readFileSync(at("index.json"), "utf8")) as ContentIndex);
/** The light copy of a photo made by scripts/photos/words.py: a small one for phones, a large one for the rest. */
const photos = cache(() => JSON.parse(fs.readFileSync(path.join(process.cwd(), "data/word-photos.json"), "utf8")) as Record<string, [string, number, number]>);
export const light = (src: string) => { const p = photos()[src]; return p ? { src: `${p[0]}-1200.webp`, srcSet: p[1] > 640 ? `${p[0]}-640.webp 640w, ${p[0]}-1200.webp ${Math.min(1200, p[1])}w` : undefined } : { src, srcSet: undefined }; };
const lightHtml = (h: string) => h.replace(/<img src="([^"]+)"/g, (_, s: string) => { const p = light(s); return `<img src="${p.src}"${p.srcSet ? ` srcset="${p.srcSet}" sizes="(max-width:860px) 92vw, 460px"` : ""}`; });
export const contentIndex = index; export const posts = () => index().list.filter(a => a.kind === "post").sort((a, b) => b.date.localeCompare(a.date)); export const pages = () => index().list.filter(a => a.kind === "page");
export const article = cache((slug: string): Article | null => (index().list.some(a => a.slug === slug) ? read(slug) : null));
function read(slug: string): Article { const a = JSON.parse(fs.readFileSync(at(slug + ".json"), "utf8")) as Article; return { ...a, html: lightHtml(a.html) }; }
/** Guides about these products: most of what the guide covers must be in the list, or the one product is in it. */
export const guides = (ids: number[], n = 4) => { const own = new Set(ids); return posts().map(p => ({ p, s: p.products.filter(x => own.has(x)).length })).filter(x => x.s && (ids.length === 1 || x.s >= x.p.products.length / 2)).sort((a, b) => b.s / b.p.products.length - a.s / a.p.products.length || b.s - a.s).slice(0, n).map(({ p }) => ({ name: p.title, path: p.path })); };
/** Other guides on the same thing: the more products two guides share, the closer they are; then the same blog category, then the newest. */
export function related(a: Article, n = 3): Brief[] { const own = new Set(a.products), w = new Set(a.title.toLowerCase().match(/[a-z0-9]{4,}/g) ?? []); return posts().filter(p => p.slug !== a.slug).map((p, k) => ({ p, s: p.products.filter(x => own.has(x)).length * 3 + (p.title.toLowerCase().match(/[a-z0-9]{4,}/g) ?? []).filter(x => w.has(x)).length * 2 + (p.cats.some(c => a.cats.includes(c) && c !== "new") ? 1 : 0) - k / 100 })).sort((x, y) => y.s - x.s).slice(0, n).map(x => x.p); }
export const day = (d: string) => new Date(d + "Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
export const author = (by: string) => (!by || /^purevaper$/i.test(by) ? "Pure Vaper" : by);

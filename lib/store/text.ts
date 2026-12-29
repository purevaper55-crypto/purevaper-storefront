// Turns the store's text into page text. The words stay the same; long dashes, old layout code and dead addresses go.
import sanitize from "sanitize-html"; import { filterPage, searchPage } from "./searches.ts";
import fs from "node:fs"; import path from "node:path";

/** Old addresses in the store's texts and where they lead now (scripts/sync/2c-moved.mjs). */
export const MOVED: Record<string, string> = (() => { try { return JSON.parse(fs.readFileSync(path.join(process.cwd(), "data/moved.json"), "utf8")); } catch { return {}; } })();

const NAMED: Record<string, string> = { nbsp: " ", pound: "£", ndash: "–", mdash: "—", rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”", hellip: "…", lt: "<", gt: ">", quot: '"', apos: "'", amp: "&", trade: "™", reg: "®", deg: "°", times: "×", bull: "•", frac12: "½" };
export const un = (s: string | null | undefined) => String(s ?? "").replace(/&(?:#(\d+)|#x([0-9a-f]+)|(\w+));/gi, (all, d, x, n) => (d ? String.fromCodePoint(+d) : x ? String.fromCodePoint(parseInt(x, 16)) : NAMED[n] ?? all));
export const strip = (s: string | null | undefined) => un(String(s ?? "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
/** House rule: no long dashes on the page. " – " becomes ": ", "5–10" becomes "5 to 10". */
export const dash = (s: string) => s.replace(/(\d)\s?[–—]\s?(\d)/g, "$1 to $2").replace(/^\s*[–—]\s*/, "").replace(/\s+(?:–|—)\s+|\s*—\s*|\s+–|–\s+/g, ": ").replace(/–/g, "-").replace(/:\s*:/g, ":");
/** For names of options: "Mango – Ice" becomes "Mango - Ice". */
export const line = (s: string) => un(s).replace(/\s*[–—]\s*/g, " - ").replace(/\s+/g, " ").trim();
export const name = (s: string) => dash(un(s).replace(/\s*\|\s*/g, ", ").replace(/’/g, "'").replace(/\s+/g, " ").trim());
/** The part of a product name before its details. */
export const first = (s: string) => un(s).replace(/’/g, "'").split(/ [–—|] /)[0].replace(/\s+/g, " ").trim();
export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** An address on the store becomes the same address on this site. */
export function local(href: string) {
  const h = href.trim().replace(/^h+ttps?:/i, "https:");
  const m = h.match(/^(?:https?:)?\/\/(?:(?:www|checkout)\.)?purevaper\.co\.uk(\/.*)?$/i);
  if (!m) return h;
  const p = m[1] || "/";
  if (/^\/wp-content\//.test(p)) return p;
  if (/^\/\?/.test(p)) { const q = new URLSearchParams(p.slice(2)).get("s"); if (q) return searchPage(q) ?? "/shop/?s=" + encodeURIComponent(q).replace(/%20/g, "+"); } // the live shop's search links
  const [, path, rest] = p.match(/^([^?#]*)(.*)$/)!;
  const full = /\.\w+$|\/$/.test(path) ? path : path + "/", q = new URLSearchParams(rest.match(/^\?([^#]*)/)?.[1] ?? ""); if (/^\?.*(pv_|filter_)/.test(rest)) return filterPage(full, q) ?? (MOVED[full] || full); // view settings of the old shop
  return (MOVED[full] || full) + rest;
}

const OK = ["h2", "h3", "h4", "p", "ul", "ol", "li", "strong", "em", "b", "i", "br", "table", "thead", "tbody", "tr", "th", "td", "a", "section", "div", "small", "blockquote", "img"];
/** Keeps the words, headings, lists, tables and links. Drops scripts, styles and copied-in layout code. */
export function clean(html: string, alive: (path: string) => boolean = () => true) {
  const out = sanitize(html, {
    allowedTags: OK, allowedAttributes: { a: ["href", "rel"], section: ["class"], img: ["src", "alt", "loading"], th: ["colspan"], td: ["colspan"] },
    allowedClasses: { section: ["pv-*"] }, allowedSchemes: ["https", "http", "mailto", "tel"],
    transformTags: {
      h1: "h2", h5: "h4", h6: "h4",
      a: (tag, at) => { const href = local(at.href ?? ""); return !href || (href.startsWith("/") && !alive(href)) ? { tagName: "span", attribs: {} as Record<string, string> } : { tagName: "a", attribs: href.startsWith("/") ? { href } : { href, rel: "noopener" } as Record<string, string> }; },
      img: (tag, at) => ({ tagName: "img", attribs: { src: /purevaper\.co\.uk\/wp-content/.test(at.src ?? "") ? at.src.replace(/^.*?purevaper\.co\.uk/, "") : "", alt: at.alt ?? "", loading: "lazy" } }),
    },
    exclusiveFilter: f => (f.tag === "img" && !f.attribs.src) || (["p", "h2", "h3", "h4", "li", "ul", "ol", "strong", "div"].includes(f.tag) && !f.text.trim() && !f.mediaChildren?.length),
    textFilter: t => dash(t.replace(/&nbsp;|\u00a0/g, " ")),
  });
  // Tables scroll sideways inside their own box on phones, never the page. Plain wrappers are no longer needed.
  return out.replace(/<\/?div>/g, "").replace(/<table>/g, '<div class="tbl"><table>').replace(/<\/table>/g, "</table></div>").replace(/\s+/g, " ").trim();
}

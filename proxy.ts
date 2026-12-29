// Addresses with "?" that the live shop made and Google picked up (855 of them): view settings, sort orders, option choices and "add to basket" links.
// They all show the same page as the clean address, so they go there for good. Only addresses with one of these words ever reach this file.
import { NextResponse, type NextRequest } from "next/server"; import { filterPage, searchPage } from "./lib/store/searches";
const OLD = /^(add-to-cart|quantity|variation_id|products-per-page|pv_per_page|pv_view|filtering|orderby|category-view-mode|product_count|per_page|shop_view|filter_|query_type_|min_price|max_price|rating_filter|attribute_|pv_)/;
export function proxy(req: NextRequest) {
  const u = new URL(req.url), q = u.searchParams, s = q.get("s"), go = (to: string, code: number) => NextResponse.redirect(new URL(to, u.origin), code);
  if (u.pathname === "/" && s !== null) { const at = searchPage(s); return at ? go(at, 301) : go("/shop/?s=" + encodeURIComponent(s).replace(/%20/g, "+"), 307); }
  const newest = u.pathname === "/shop/" && q.get("orderby") === "date"; let hit = false;
  const list = filterPage(u.pathname, q);
  for (const k of [...q.keys()]) if (OLD.test(k)) { q.delete(k); hit = true; }
  if (!hit) return NextResponse.next(); if (list) return go(list, 301); if (newest) q.set("sort", "new"); const rest = q.toString();
  return go(u.pathname + (rest ? "?" + rest : ""), 301);
}
// Next reads this list without running it, so every word is written out.
export const config = { matcher: [
  { source: "/", has: [{ type: "query", key: "s" }] },
  { source: "/((?!api|_next).*)", has: [{ type: "query", key: "pv_brand[]" }] }, { source: "/((?!api|_next).*)", has: [{ type: "query", key: "pv_product_search" }] },
  { source: "/((?!api|_next).*)", has: [{ type: "query", key: "add-to-cart" }] }, { source: "/((?!api|_next).*)", has: [{ type: "query", key: "variation_id" }] },
  { source: "/((?!api|_next).*)", has: [{ type: "query", key: "products-per-page" }] },
  { source: "/((?!api|_next).*)", has: [{ type: "query", key: "pv_per_page" }] },
  { source: "/((?!api|_next).*)", has: [{ type: "query", key: "pv_view" }] },
  { source: "/((?!api|_next).*)", has: [{ type: "query", key: "filtering" }] },
  { source: "/((?!api|_next).*)", has: [{ type: "query", key: "orderby" }] },
  { source: "/((?!api|_next).*)", has: [{ type: "query", key: "category-view-mode" }] },
  { source: "/((?!api|_next).*)", has: [{ type: "query", key: "product_count" }] },
  { source: "/((?!api|_next).*)", has: [{ type: "query", key: "per_page" }] },
  { source: "/((?!api|_next).*)", has: [{ type: "query", key: "filter_product_brand" }] },
  { source: "/((?!api|_next).*)", has: [{ type: "query", key: "min_price" }] },
  { source: "/((?!api|_next).*)", has: [{ type: "query", key: "max_price" }] },
  { source: "/((?!api|_next).*)", has: [{ type: "query", key: "rating_filter" }] },
  { source: "/((?!api|_next).*)", has: [{ type: "query", key: "attribute_flavour" }] },
  { source: "/((?!api|_next).*)", has: [{ type: "query", key: "attribute_flavours" }] },
  { source: "/((?!api|_next).*)", has: [{ type: "query", key: "attribute_colour" }] },
  { source: "/((?!api|_next).*)", has: [{ type: "query", key: "attribute_colours" }] },
  { source: "/((?!api|_next).*)", has: [{ type: "query", key: "attribute_color" }] },
  { source: "/((?!api|_next).*)", has: [{ type: "query", key: "attribute_nicotine-strength" }] },
  { source: "/((?!api|_next).*)", has: [{ type: "query", key: "attribute_strength" }] },
  { source: "/((?!api|_next).*)", has: [{ type: "query", key: "attribute_pa_strength" }] },
  { source: "/((?!api|_next).*)", has: [{ type: "query", key: "attribute_size" }] },
  { source: "/((?!api|_next).*)", has: [{ type: "query", key: "attribute_resistance" }] },
  { source: "/((?!api|_next).*)", has: [{ type: "query", key: "attribute_nic-shot" }] },
  { source: "/((?!api|_next).*)", has: [{ type: "query", key: "attribute_nicotine-shots" }] },
  { source: "/((?!api|_next).*)", has: [{ type: "query", key: "attribute_coil-type" }] },
  { source: "/((?!api|_next).*)", has: [{ type: "query", key: "attribute_coil-resistance" }] },
  { source: "/((?!api|_next).*)", has: [{ type: "query", key: "attribute_type" }] },
] };

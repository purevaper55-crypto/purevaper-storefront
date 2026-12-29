// The shop's photos, at the addresses Google and customers already know. WordPress is asked once per photo; after that the copy near the visitor answers.
import { SHOP } from "@/lib/store/rules";
const OK = /\.(jpe?g|png|webp|gif|avif)$/i, KEEP = "public, max-age=2592000, s-maxage=31536000, stale-while-revalidate=2592000";
export async function GET(req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const parts = (await params).path, gone = (status: number) => new Response(null, { status, headers: { "cache-control": status === 404 ? "public, s-maxage=3600" : "no-store" } });
  if (!OK.test(parts.at(-1) ?? "") || parts.some(p => /^\.+$|[\\/]|%2f/i.test(p)) || /wc-logs|woocommerce_/.test(parts[0])) return gone(404);
  if (new URL(SHOP).host === req.headers.get("host")) return gone(508); // SHOP_URL still points at this site: stop instead of asking ourselves for ever
  try {
    const r = await fetch(`${SHOP}/wp-content/uploads/${parts.map(p => encodeURIComponent(decodeURIComponent(p))).join("/")}`, { headers: { "user-agent": "purevaper-storefront/1.0" }, cache: "no-store", signal: AbortSignal.timeout(15000) });
    if (!r.ok || !/^image\//.test(r.headers.get("content-type") ?? "")) return gone(r.status === 404 || r.ok ? 404 : 502);
    const h = new Headers({ "cache-control": KEEP, "x-content-type-options": "nosniff" }); for (const k of ["content-type", "content-length", "last-modified", "etag"]) { const v = r.headers.get(k); if (v && !(k === "content-length" && r.headers.get("content-encoding"))) h.set(k, v); }
    return new Response(r.body, { headers: h });
  } catch { return gone(502); }
}

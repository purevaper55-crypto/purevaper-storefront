// Old "?add-to-cart=" addresses are not blocked: Google has to open them once to see that they moved (proxy.ts).
// Search engines and AI assistants may read every page. The basket and the small data answers are of no use to them.
import { SITE } from "@/lib/store/rules";
export const dynamic = "force-static";
export const GET = () => new Response(`User-agent: *\nDisallow: /api/\nDisallow: /wp-admin/\n\nSitemap: ${SITE}/sitemap_index.xml\n`, { headers: { "content-type": "text/plain; charset=utf-8" } });

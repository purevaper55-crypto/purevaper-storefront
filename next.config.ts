import type { NextConfig } from "next";
import fs from "node:fs";
/** Where WordPress keeps the accounts and the checkout. At launch: SHOP_URL=https://checkout.purevaper.co.uk, or these addresses would send people in a circle. */
const SHOP = (process.env.SHOP_URL ?? "https://purevaper.co.uk").replace(/\/$/, "");
/** Every old address and its new home, made by scripts/redirects.py. */
const old: Record<string, string> = JSON.parse(fs.readFileSync("data/redirects.json", "utf8"));

const config: NextConfig = {
  trailingSlash: true, // the live shop's addresses end with a slash
  poweredByHeader: false,
  agentRules: false, // AGENTS.md is ours, Next must not write into it
  experimental: { agentUpgrade: false },
  outputFileTracingIncludes: { "/*": ["./data/**/*"] }, // the shop's copy travels with the site
  outputFileTracingExcludes: { "/*": ["./design/**/*", "./docs/**/*", "./.cache/**/*", "./scripts/**/*", "./public/**/*"] },
  async headers() {
    return [
      { source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }, // until launch: Google must not see two shops
      { source: "/:dir(p|w|nav|home)/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }] },
    ];
  },
  async rewrites() { return [{ source: "/:name(sitemap_index|[a-z_]+-sitemap\\d*).xml", destination: "/data/sitemap/:name/" }]; },
  async redirects() {
    return [
      ...["my-account", "checkout"].flatMap(p => [{ source: `/${p}/`, destination: `${SHOP}/${p}/`, permanent: false }, { source: `/${p}/:rest+/`, destination: `${SHOP}/${p}/:rest+/`, permanent: false }]), // sign-in, orders, payment pages stay in WooCommerce
      { source: "/", has: [{ type: "query", key: "wc-api", value: "(?<w>.*)" }], destination: `${SHOP}/?wc-api=:w`, permanent: false }, // payment answers sent to the old address
      ...["wc-api", "wp-admin"].map(p => ({ source: `/${p}/:rest*`, destination: `${SHOP}/${p}/:rest*`, permanent: false })), { source: "/wp-login.php", destination: `${SHOP}/wp-login.php`, permanent: false },
      ...Object.entries(old).map(([source, destination]) => ({ source, destination, permanent: true })),
      ...Object.entries(old).filter(([a]) => /^\/(product-category|brand|category)\//.test(a)).map(([a, destination]) => ({ source: `${a}page/:n/`, destination, permanent: true })), // their second, third ... pages
      { source: "/product-category/shortfills/:rest+/", destination: "/product-category/e-liquids/shortfills-e-liquids/", permanent: true },
      { source: "/product-category/disposable-vapes/:rest+/", destination: "/product-category/vape-kits/prefilled-pod-kits/", permanent: true },
      { source: "/blog/page/:n/", destination: "/blog/", permanent: true }, { source: "/author/:rest+/", destination: "/about-us/", permanent: true }, { source: "/feed/", destination: "/blog/", permanent: true }, { source: "/sitemap.xml", destination: "/sitemap_index.xml", permanent: true },
    ];
  },
};
export default config;

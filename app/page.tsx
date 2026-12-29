import "../styles/home.css"; import type { Metadata } from "next";
import { catalogue, categories } from "@/lib/store"; import { home, homeText } from "@/lib/ui/home"; import { Home } from "@/components/Home";
export const revalidate = 900;
export const metadata: Metadata = { title: { absolute: homeText.title }, description: homeText.desc, alternates: { canonical: "/" }, openGraph: { title: homeText.title, description: homeText.desc, url: "/", siteName: "Pure Vaper", locale: "en_GB" } };
export default async function Page() {
  const h = home(new Map((await catalogue()).map(i => [i.slug, i])), new Map(categories().filter(c => c.made === "flavour").map(c => [c.path, c.items.length])));
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: h.ld }} /><main id="main" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: h.body + `<script type="application/json" id="hd">${h.data}</script>` }} /><Home /></>;
}

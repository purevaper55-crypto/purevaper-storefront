import "./globals.css";
import type { Metadata, Viewport } from "next"; import localFont from "next/font/local";
import { header } from "@/lib/ui/nav"; import { footer } from "@/lib/ui/footer"; import { catalogue } from "@/lib/store"; import { SITE } from "@/lib/store/rules"; import { Shell } from "@/components/Shell"; import { Gate } from "@/components/Gate";
const geist = localFont({ src: "./fonts/geist-latin.woff2", weight: "100 900", variable: "--geist", display: "swap" });
export const metadata: Metadata = { metadataBase: new URL(SITE), robots: { index: false, follow: false }, formatDetection: { telephone: false } };
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#ffffff" };
export const revalidate = 900;
// Before the first paint: calm for people who asked for less movement, and a cover until the age check has been answered.
const early = `(function(d){try{var m=localStorage.getItem("pv-motion");if(m==="off"||(m!=="on"&&matchMedia("(prefers-reduced-motion: reduce)").matches))d.classList.add("calm");if(!(+localStorage.getItem("pv-adult")>Date.now()))d.classList.add("ask-age")}catch(e){}})(document.documentElement)`;
export default async function Layout({ children }: { children: React.ReactNode }) {
  const by = new Map((await catalogue()).map(i => [i.slug, i]));
  return <html lang="en-GB" className={geist.variable} suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: early }} /></head><body>
    <a className="skip" href="#main">Skip to content</a>
    <div className="contents" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: header(by) }} />
    <div id="app">{children}<div className="contents" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: footer }} /></div>
    <Gate /><Shell />
  </body></html>;
}

import type { Metadata } from "next"; import { Crumbs } from "@/components/Ld"; import { BasketPage } from "@/components/Saved";
export const metadata: Metadata = { title: { absolute: "Basket - Pure Vaper" }, description: "Your basket at Pure Vaper, kept on this device.", robots: { index: false, follow: true }, alternates: { canonical: "/basket/" } };
export default function Page() { return <main id="main"><Crumbs l={[{ name: "Home", path: "/" }, { name: "Basket", path: "/basket/" }]} /><div className="wrap plain"><h1>Basket</h1><BasketPage /></div></main>; }

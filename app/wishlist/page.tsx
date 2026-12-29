import type { Metadata } from "next"; import { Crumbs } from "@/components/Ld"; import { Saved } from "@/components/Saved";
export const metadata: Metadata = { title: { absolute: "Wishlist - Pure Vaper" }, description: "The products you saved at Pure Vaper, kept on this device.", alternates: { canonical: "/wishlist/" } };
export default function Page() { return <main id="main"><div className="ch in-h"><Crumbs l={[{ name: "Home", path: "/" }, { name: "Wishlist", path: "/wishlist/" }]} /><div className="wrap"><h1>Wishlist</h1></div></div><div className="wrap sv"><Saved /></div></main>; }

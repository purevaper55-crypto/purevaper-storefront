import { Shop, shopMeta } from "./shop";
export const revalidate = 900; export const metadata = shopMeta(1);
export default function Page() { return <Shop page={1} />; }

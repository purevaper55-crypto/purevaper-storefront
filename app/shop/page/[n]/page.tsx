import { notFound } from "next/navigation"; import { Shop, shopMeta } from "../../shop";
export const revalidate = 900; export const generateStaticParams = async () => [];
type P = { params: Promise<{ n: string }> };
export const generateMetadata = async ({ params }: P) => shopMeta(+(await params).n || 1);
export default async function Page({ params }: P) { const { n } = await params; if (!/^\d{1,4}$/.test(n) || +n < 2) notFound(); return <Shop page={+n} />; }

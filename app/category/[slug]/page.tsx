import type { Metadata } from "next"; import { notFound } from "next/navigation"; import { contentIndex } from "@/lib/store/content"; import { Blog } from "@/components/Blog";
type P = { params: Promise<{ slug: string }> }; export const dynamicParams = false;
export const generateStaticParams = async () => contentIndex().cats.map(c => ({ slug: c.slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> { const s = (await params).slug, c = contentIndex().cats.find(x => x.slug === s); return c ? { title: { absolute: c.seo.title }, description: c.seo.desc || `${c.name}: guides and news from Pure Vaper.`, alternates: { canonical: c.path } } : {}; }
export default async function Page({ params }: P) { const s = (await params).slug; if (!contentIndex().cats.some(c => c.slug === s)) notFound(); return <Blog at={s} />; }

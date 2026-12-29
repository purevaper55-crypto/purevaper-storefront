import type { Metadata } from "next"; import { contentIndex } from "@/lib/store/content"; import { Blog } from "@/components/Blog";
export const metadata: Metadata = { title: { absolute: contentIndex().blog.title.replace(/^blog\b/, "Blog") }, description: contentIndex().blog.desc || "Explore our latest articles, guides and UK vaping information.", alternates: { canonical: "/blog/" } };
export default function Page() { return <Blog />; }

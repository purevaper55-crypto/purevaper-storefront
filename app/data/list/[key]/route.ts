import { listOf } from "@/lib/store";
export const dynamic = "force-static"; export const revalidate = 900; export const generateStaticParams = async () => [];
export async function GET(_: Request, { params }: { params: Promise<{ key: string }> }) { const { key } = await params, l = /^(all|[cb]-?\d+)$/.test(key) ? await listOf(key) : null; return l ? Response.json(l) : new Response("Not found", { status: 404 }); }

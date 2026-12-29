// The cards for the Wishlist page: /data/saved/12-34-56/
import { cards } from "@/lib/store";
export async function GET(_: Request, { params }: { params: Promise<{ ids: string }> }) { const { ids } = await params; if (!/^\d+(-\d+){0,199}$/.test(ids)) return new Response("Not found", { status: 404 }); return Response.json(await cards(ids.split("-").map(Number)), { headers: { "cache-control": "public, max-age=300" } }); }

import { catalogue, notSold } from "@/lib/store"; import { extra } from "@/lib/ui/nav";
export const dynamic = "force-static"; export const revalidate = 900;
export async function GET() { return Response.json({ ...extra(await catalogue()), instead: notSold() }); }

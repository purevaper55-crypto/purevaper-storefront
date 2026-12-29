// The "Go to secure checkout" button. In: the basket lines. Out: the address of WooCommerce's checkout with the same basket in it.
import { handoff, type Want } from "@/lib/store/handoff";
export const maxDuration = 60;
const no = (status: number, say: string) => Response.json({ say }, { status, headers: { "cache-control": "no-store" } });
export async function POST(req: Request) {
  const from = req.headers.get("origin"); if (from && new URL(from).host !== req.headers.get("host")) return no(403, "Not allowed.");
  let want: Want[]; try {
    const b = (await req.json()) as { lines?: unknown }; if (!Array.isArray(b.lines) || !b.lines.length || b.lines.length > 250) return no(400, "The basket could not be read.");
    want = b.lines.map((l: Record<string, unknown>) => ({ id: Number(l.id), vid: Number(l.vid), q: Number(l.q), pick: (Array.isArray(l.pick) ? l.pick : []).slice(0, 6).map(x => String(x).slice(0, 160)) }));
    if (want.some(w => ![w.id, w.vid, w.q].every(n => Number.isInteger(n) && n > 0) || w.q > 999)) return no(400, "The basket could not be read.");
  } catch { return no(400, "The basket could not be read."); }
  try { return Response.json(await handoff(want), { headers: { "cache-control": "no-store" } }); } catch (e) { console.error("checkout handoff", e instanceof Error ? e.message : e); return no(502, "The checkout is not answering right now. Your basket is safe, please try again."); }
}

import { createHash } from "node:crypto";
type M = { name: string; slug: string; categories: { id: number }[]; brands: { id: number }[]; variations: { id: number }[] };
const ids = (l: { id: number }[]) => l.map(x => x.id).sort((a, b) => a - b).join();
/** A short fingerprint of what puts a product in the lists. Used by the copy script (data/marks.json) and by the live site, which compares the two. */
export const mark = (x: M) => createHash("sha1").update([x.name, x.slug, ids(x.categories), ids(x.brands), ids(x.variations)].join("|")).digest("base64").slice(0, 8);

/** A photo on the store's own image folder: the full file, and the ends of its small (300) and medium (600) copies. */
export type Img = { s: string; t?: string; m?: string };
/** One choice the shopper makes, such as Flavour or Nicotine Strength. */
export type Axis = { name: string; word: string; terms: string[] };
/** One buyable option. v holds a term number per axis; null means the store accepts any. */
export type Opt = { id: number; v: (number | null)[]; price: number; was: number; stock: boolean; img: number | null };
/** Multi-buy step: this many for this total, in pence. */
export type Tier = [qty: number, total: number];
export type Review = { by: string; stars: number; text: string; date: string };
export type Link = { name: string; path: string };

/** What a product card needs. Kept small: thousands of these are sent to filter a big category. */
export type Item = {
  id: number; slug: string; n: string; b: string; p: number; w: number; from?: 1; out?: 1;
  /** multi-buy steps */ t?: Tier[];
  /** puffs, nicotine strengths in mg, bottle size in ml, coil resistance */ pf?: number; mg?: number[]; ml?: number; oh?: string[];
  /** flavours or colours: name, option id, in stock, small photo */ fl?: string[]; kind?: string;
  /** cut-out photo: width, height, colour; or, without one, the store's own photo */ c?: [number, number, number]; i?: string;
};

export type Product = {
  id: number; slug: string; name: string; /** the name letter for letter as the shop has it */ full: string; short: string; /** the most one order may hold */ max?: number; brand: Link | null; cats: number[];
  price: number; was: number; from: boolean; stock: boolean; buyable: boolean;
  images: Img[]; axes: Axis[]; main: number | null; opts: Opt[]; tiers: Tier[];
  html: string; lead: string; facts: [string, string][]; specs: [string, string][];
  faq: [string, string][]; reviews: Review[]; rating: number;
  /** products with the same number count together towards the multi-buy price (data/basket-deals.json) */ grp?: number; /** the pods of this kit, or the kits of these pods */ mates?: number[];
  seo: { title: string; desc: string }; pf?: number; mg?: number[]; ml?: number;
};

export type Category = {
  id: number; slug: string; name: string; path: string; parent: number; order: number;
  seo: { title: string; desc: string }; intro: string; guide: [string, [string, string][]][]; faq: [string, string][];
  /** product ids in shop order */ items: number[]; kids: number[]; img?: Img;
  /** pages this site makes itself (planned.ts) */ made?: "brand" | "strength" | "series" | "flavour"; /** for flavours: what an option must match */ mark?: string;
};
export type Brand = Omit<Category, "order">;

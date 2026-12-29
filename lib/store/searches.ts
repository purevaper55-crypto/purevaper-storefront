// The live shop's menu and texts link to search results ("/?s=oxva&post_type=product"), which Google does not rank. Each one now has a real page.
// Used by proxy.ts (old addresses, permanent redirect) and by text.ts (links inside the shop's own texts).
const C = "/product-category/", B = "/brand/", K = C + "vape-kits/", P = C + "vape-pods/", E = C + "e-liquids/", N = E + "nic-salts/", S = E + "shortfills-e-liquids/", COILS = C + "coils/";
export const SEARCHES: Record<string, string> = {
  oxva: B + "oxva/", "oxva pod": P + "oxva-pods/", "oxva xlim pods": K + "oxva-xlim/", ivg: B + "ivg/", hayati: B + "hayati/", "lost mary": B + "lost-mary/", "lost mary pod": P + "lost-mary-pods/", "lost mary nic salt": N + "lost-mary-nic-salts/",
  vaporesso: B + "vaporesso/", "vaporesso pod": P + "vaporesso-pods/", "vaporesso xros pods": K + "vaporesso-xros/", uwell: B + "uwell/", "uwell pod": K + "uwell-caliburn/", "uwell caliburn pods": K + "uwell-caliburn/",
  voopoo: B + "voopoo/", "voopoo pod": K + "voopoo-argus/", "voopoo argus pods": K + "voopoo-argus/", crystal: B + "ske/", "ske crystal": B + "ske/", "ske crystal pod": P + "ske-pods/", geekvape: B + "geekvape/", aspire: B + "aspire/", smok: B + "smok/",
  "aspire coils": COILS, "voopoo coils": COILS, "smok coils": COILS, "geekvape coils": COILS, "vaporesso coils": COILS,
  riot: B + "riot-squad/", doozy: B + "doozy/", "pukka juice": B + "pukka-juice/", "pukka juice salt": N + "pukka-juice-nic-salts/", "nasty juice": B + "nasty-juice/", "vampire vape": B + "vampire-vape/", "zeus juice": B + "zeus-juice/", "bar juice 5000": B + "bar-juice-5000/", elfliq: "/product/elfliq-nic-salt-e-liquid/",
  "3mg 10ml": E + "10ml-e-liquids/", "6mg 10ml": E + "10ml-e-liquids/", "12mg 10ml": E + "10ml-e-liquids/", "18mg 10ml": E + "10ml-e-liquids/", "10ml nic salts": N + "10ml-nic-salts/", "50/50 e-liquid": E,
  "50ml shortfill": S + "50ml-shortfills/", "100ml shortfill": S + "100ml-shortfills/", "150ml shortfill": S, "200ml shortfill": S + "200ml-shortfills/",
  "refillable pod": P + "replacement-pods/", "prefilled pod": P + "prefilled-pods/", "vape battery": C + "vape-accessories/batteries/", charger: C + "vape-accessories/", "vape tank": K + "refillable-vape-kits/", "big puff vape kit": K + "big-puff-vape-kits/",
};
/** The shop's texts also link to filtered lists ("nic-salts/?pv_brand[]=ivg"). Those have pages now too. */
const SALTS: Record<string, string> = { ivg: "ivg", hayati: "hayati", doozy: "doozy", elux: "elux", "dinner-lady": "dinner-lady", ske: "ske-crystal", "ske-crystal": "ske-crystal", "lost-mary": "lost-mary", "riot-squad": "riot-squad", "nasty-juice": "nasty-juice", "pukka-juice": "pukka-juice", "just-juice": "just-juice", element: "element", "dr-frost": "dr-frost", "ultimate-puff": "ultimate-puff" };
export const filterPage = (path: string, q: URLSearchParams) => { const b = q.get("pv_brand[]") || q.get("pv_brand") || q.get("filter_product_brand"); if (path !== N || !b) return; return b === "elf-bar" ? SEARCHES.elfliq : SALTS[b] ? `${N}${SALTS[b]}-nic-salts/` : B + b + "/"; };
export const searchPage = (q: string) => SEARCHES[q.toLowerCase().replace(/\s+/g, " ").trim()];

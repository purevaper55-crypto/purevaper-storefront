// The brand and strength pages in the menu that WooCommerce does not have ("Hayati Nic Salts"). the client 2026-12-23: wanted in the menu.
// This site builds them itself from the products' own brand, category and strength, so nothing has to be created in WooCommerce.
// If a category with the same address is created there later, that one is used instead.
export const PLANNED: [title: string, path: string, brands: string[] | null, mg?: number][] = [
  ["Hayati Nic Salts", "/product-category/e-liquids/nic-salts/hayati-nic-salts/", ["Hayati", "Hayati Pro"]],
  ["IVG Nic Salts", "/product-category/e-liquids/nic-salts/ivg-nic-salts/", ["IVG"]],
  ["Lost Mary Nic Salts", "/product-category/e-liquids/nic-salts/lost-mary-nic-salts/", ["Lost Mary"]],
  ["SKE Crystal Nic Salts", "/product-category/e-liquids/nic-salts/ske-crystal-nic-salts/", ["SKE", "SKE Crystal"]],
  ["Riot Squad Nic Salts", "/product-category/e-liquids/nic-salts/riot-squad-nic-salts/", ["Riot Squad", "Riot"]],
  ["Nasty Juice Nic Salts", "/product-category/e-liquids/nic-salts/nasty-juice-nic-salts/", ["Nasty Juice", "Nasty"]],
  ["Dinner Lady Nic Salts", "/product-category/e-liquids/nic-salts/dinner-lady-nic-salts/", ["Dinner Lady"]],
  ["Dr Frost Nic Salts", "/product-category/e-liquids/nic-salts/dr-frost-nic-salts/", ["Dr Frost", "Dr. Frost"]],
  ["Ultimate Puff Nic Salts", "/product-category/e-liquids/nic-salts/ultimate-puff-nic-salts/", ["Ultimate Puff", "UltimatePuff"]],
  ["Doozy Nic Salts", "/product-category/e-liquids/nic-salts/doozy-nic-salts/", ["Doozy", "Doozy Vape Co", "Doozy Vape"]],
  ["Elux Nic Salts", "/product-category/e-liquids/nic-salts/elux-nic-salts/", ["Elux"]],
  ["Pukka Juice Nic Salts", "/product-category/e-liquids/nic-salts/pukka-juice-nic-salts/", ["Pukka Juice"]],
  ["Just Juice Nic Salts", "/product-category/e-liquids/nic-salts/just-juice-nic-salts/", ["Just Juice", "JustJuice"]],
  ["Element Nic Salts", "/product-category/e-liquids/nic-salts/element-nic-salts/", ["Element"]],
  ["Vaporesso Vape Kits", "/product-category/vape-kits/vaporesso-vape-kits/", ["Vaporesso"]],
  ["OXVA Vape Kits", "/product-category/vape-kits/oxva-vape-kits/", ["OXVA"]],
  ["Hayati Vape Kits", "/product-category/vape-kits/hayati-vape-kits/", ["Hayati", "Hayati Pro"]],
  ["IVG Vape Kits", "/product-category/vape-kits/ivg-vape-kits/", ["IVG"]],
  ["Elf Bar Vape Kits", "/product-category/vape-kits/elf-bar-vape-kits/", ["Elf Bar", "Elfbar"]],
  ["Lost Mary Vape Kits", "/product-category/vape-kits/lost-mary-vape-kits/", ["Lost Mary"]],
  ["SKE Vape Kits", "/product-category/vape-kits/ske-vape-kits/", ["SKE", "SKE Crystal"]],
  ["VOOPOO Vape Kits", "/product-category/vape-kits/voopoo-vape-kits/", ["Voopoo"]],
  ["Uwell Vape Kits", "/product-category/vape-kits/uwell-vape-kits/", ["Uwell"]],
  ["Aspire Vape Kits", "/product-category/vape-kits/aspire-vape-kits/", ["Aspire"]],
  ["IVG Pods", "/product-category/vape-pods/ivg-pods/", ["IVG"]],
  ["Elf Bar Pods", "/product-category/vape-pods/elf-bar-pods/", ["Elf Bar", "Elfbar"]],
  ["Vaporesso Pods", "/product-category/vape-pods/vaporesso-pods/", ["Vaporesso"]],
  ["OXVA Pods", "/product-category/vape-pods/oxva-pods/", ["OXVA"]],
  ["Lost Mary Pods", "/product-category/vape-pods/lost-mary-pods/", ["Lost Mary"]],
  ["SKE Pods", "/product-category/vape-pods/ske-pods/", ["SKE", "SKE Crystal"]],
  ["Elux Pods", "/product-category/vape-pods/elux-pods/", ["Elux"]],
  ["IVG Shortfills", "/product-category/e-liquids/shortfills-e-liquids/ivg-shortfills/", ["IVG"]],
  ["Dinner Lady Shortfills", "/product-category/e-liquids/shortfills-e-liquids/dinner-lady-shortfills/", ["Dinner Lady"]],
  ["Riot Squad Shortfills", "/product-category/e-liquids/shortfills-e-liquids/riot-squad-shortfills/", ["Riot Squad", "Riot"]],
  ["Nasty Juice Shortfills", "/product-category/e-liquids/shortfills-e-liquids/nasty-juice-shortfills/", ["Nasty Juice", "Nasty"]],
  ["Moreish Puff Shortfills", "/product-category/e-liquids/shortfills-e-liquids/moreish-puff-shortfills/", ["Moreish Puff", "Moreish"]],
  ["Ultimate Puff Shortfills", "/product-category/e-liquids/shortfills-e-liquids/ultimate-puff-shortfills/", ["Ultimate Puff", "UltimatePuff"]],
  ["Kingston Shortfills", "/product-category/e-liquids/shortfills-e-liquids/kingston-shortfills/", ["Kingston", "Kingston E-liquids"]],
  ["Just Juice Shortfills", "/product-category/e-liquids/shortfills-e-liquids/just-juice-shortfills/", ["Just Juice", "JustJuice"]],
  ["Doozy Shortfills", "/product-category/e-liquids/shortfills-e-liquids/doozy-shortfills/", ["Doozy", "Doozy Vape Co", "Doozy Vape"]],
  ["Tasty Fruity Shortfills", "/product-category/e-liquids/shortfills-e-liquids/tasty-fruity-shortfills/", ["Tasty Fruity"]],
  ["5mg Nic Salts", "/product-category/e-liquids/nic-salts/5mg-nic-salts/", null, 5],
  ["10mg Nic Salts", "/product-category/e-liquids/nic-salts/10mg-nic-salts/", null, 10],
  ["20mg Nic Salts", "/product-category/e-liquids/nic-salts/20mg-nic-salts/", null, 20],
];

// ---- Pages built from Search Console data (the client 2026-12-25: "we need to create the proper category pages"). ----
// Why each one exists, and which ideas were left out, is in docs/reports/seo-category-report-2026-12-25.pdf.
/** kind: a device range (kits and their pods together) or an e-liquid flavour. in: the shop categories it is filled from. rx: what the product name, or for flavours one of its options, must match. */
export type Made = { name: string; path: string; kind: "series" | "flavour"; in: string[]; rx: string };
const C = "/product-category/", KP = [C + "vape-kits/", C + "vape-pods/"], range = (name: string, slug: string, rx: string): Made => ({ name, path: `${C}vape-kits/${slug}/`, kind: "series", in: KP, rx }), flavour = (name: string, slug: string, rx: string): Made => ({ name, path: `${C}e-liquids/${slug}-e-liquids/`, kind: "flavour", in: [C + "e-liquids/"], rx });
export const MADE: Made[] = [
  range("Vaporesso XROS Kits & Pods", "vaporesso-xros", "\\bxros\\b"), range("OXVA XLIM Kits & Pods", "oxva-xlim", "\\bxlim\\b"), range("Vaporesso LUXE Kits & Pods", "vaporesso-luxe", "\\bluxe\\b"),
  range("Uwell Caliburn Kits & Pods", "uwell-caliburn", "\\bcaliburn\\b"), range("VOOPOO Argus Kits & Pods", "voopoo-argus", "\\bargus\\b"),
  range("Hayati Pro Max Kits & Pods", "hayati-pro-max", "\\bhayati pro max\\b"), range("Hayati Pro Ultra Plus Kits & Pods", "hayati-pro-ultra", "\\bhayati pro ultra\\b"),
  flavour("Menthol & Mint E-Liquids", "menthol-mint", "\\b(menthol|mint|spearmint|peppermint|mentol)\\b"), flavour("Tobacco E-Liquids", "tobacco", "\\btobacco\\b"), flavour("Blue Razz E-Liquids", "blue-raspberry", "\\bblue (sour )?ra[sz]"),
  flavour("Watermelon E-Liquids", "watermelon", "watermelon"), flavour("Mango E-Liquids", "mango", "\\bmango"), flavour("Grape E-Liquids", "grape", "\\bgrapes?\\b"), flavour("Blueberry E-Liquids", "blueberry", "blueberr"), flavour("Cherry E-Liquids", "cherry", "\\bcherr"),
  flavour("Strawberry E-Liquids", "strawberry", "strawberr"), flavour("Cola E-Liquids", "cola", "\\bcola\\b"), flavour("Dessert & Custard E-Liquids", "dessert-custard", "\\b(custard|ice cream|cream(y)?|cheesecake|cake|cookies?|donuts?|doughnuts?|vanilla|caramel|tart|pie|crumble|pudding|pancake|waffle|milkshake|shakes?|macaroon|brownies?|strudel|fudge)\\b"),
  flavour("Sweet & Bubblegum E-Liquids", "sweet-bubblegum", "\\b(bubble ?gum|candy|gumm(y|ies)|sherbets?|floss|jelly|sour straws?|sour shockers|sweets|cola bottles|chews?|lollipops?|pastels)\\b"), flavour("Lemonade E-Liquids", "lemonade", "lemonade"),
  flavour("Apple E-Liquids", "apple", "\\bapples?\\b"), flavour("Pineapple E-Liquids", "pineapple", "pineapple"),
];

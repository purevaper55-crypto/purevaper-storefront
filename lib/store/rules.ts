// Shop rules decided by the client, all in one place.

/** House rule: no disposables. Set to true to bring them back everywhere (lists, search, their own pages). */
export const SHOW_DISPOSABLES = false;
export const DISPOSABLE_CATEGORY = "disposable-vapes";
/** Named "Disposable" in the shop but rechargeable (the client 2026-12-25), in stock, and shown in Google (clicks or impressions): on sale at the same address with the same title. */
export const RECHARGEABLE = new Set(["elf-bar-lychee-ice", "elf-bar-energy-ice", "elf-bar-cotton-candy-ice", "elf-bar-mango", "elf-bar-blueberry", "elf-bar-apple-peach", "elf-bar-cream-tobacco", "elf-bar-mango-milk-ice", "elf-bar-pink-lemonade", "elf-bar-cola", "elf-bar-kiwi-passion-fruit-guava", "elf-bar-elfberg", "elf-bar-banana-ice", "instafill-3500-puffs-disposable-vape-refillable-pod-kit", "elf-bar-grape", "elf-bar-strawberry-banana", "elf-bar-strawberry-energy", "elf-bar-blue-razz-lemonade", "elf-bar-pineapple-peach-mango", "elf-bar-strawberry-ice-cream-600", "elf-bar-watermelon-600", "elf-bar-strawberry-ice"]);
export const isDisposable = (name: string, categorySlugs: string[], slug: string) => !RECHARGEABLE.has(slug) && (/disposable/i.test(name) || categorySlugs.includes(DISPOSABLE_CATEGORY));

/** Categories that are not for shoppers. */
export const HIDDEN_CATEGORIES = new Set(["uncategorised", ...(SHOW_DISPOSABLES ? [] : [DISPOSABLE_CATEGORY])]);

/** Free UK delivery is on orders over this many pence. */
export const FREE_OVER = 3000;

export const SITE = "https://purevaper.co.uk";
/** Where WordPress answers: checkout, account and basket. The same address until launch, then https://checkout.purevaper.co.uk (set SHOP_URL). */
export const SHOP = (process.env.SHOP_URL ?? SITE).replace(/\/$/, "");
/** The shop's photos, at the same addresses as always. app/wp-content/uploads fetches them from WordPress once and keeps them. */
export const UPLOADS = "/wp-content/uploads/";

export type Article = {
  slug: string; path: string; kind: "page" | "post"; title: string; seo: { title: string; desc: string }; date: string; modified: string; by: string; cats: string[];
  image?: { src: string; w: number; h: number; alt: string }; thumb?: { src: string; w: number; h: number };
  facts: [string, string][]; lead: string; html: string; toc: { id: string; text: string }[]; faq: [string, string][]; /** products the text links to */ products: number[]; mins: number;
};
export type Brief = Omit<Article, "html" | "lead" | "toc" | "faq" | "facts" | "image"> & { about: string };
export type BlogCat = { slug: string; name: string; path: string; seo: { title: string; desc: string } };
export type ContentIndex = { list: Brief[]; cats: BlogCat[]; blog: { title: string; desc: string } };

import { contentIndex, posts } from "@/lib/store/content"; import { crumbLd } from "@/lib/seo"; import { SITE } from "@/lib/store/rules"; import { Crumbs, Ld } from "./Ld"; import { Posts } from "./Post";
/** The blog's front page, or one of its categories. */
export function Blog({ at }: { at?: string }) {
  const { cats } = contentIndex(), all = posts(), c = cats.find(x => x.slug === at), l = c ? all.filter(p => p.cats.includes(c.slug)) : all, path = c?.path ?? "/blog/", title = c?.name ?? "Latest News & Guides", crumbs = [{ name: "Home", path: "/" }, { name: "Blog", path: "/blog/" }, ...(c ? [{ name: c.name, path }] : [])];
  return <main id="main"><Ld g={[{ "@type": c ? "CollectionPage" : "Blog", "@id": SITE + path, url: SITE + path, name: title, inLanguage: "en-GB", [c ? "hasPart" : "blogPost"]: l.map(p => ({ "@type": "BlogPosting", headline: p.title, url: SITE + p.path, datePublished: p.date + "Z" })) }, crumbLd(crumbs)]} />
    <div className="ch bl-h"><Crumbs l={crumbs} /><div className="wrap ch-t"><h1>{title}</h1><div className="ch-i"><p>Explore our latest articles, guides and UK vaping information.</p></div></div>
      <nav className="wrap bl-c" aria-label="Blog categories"><a href="/blog/" aria-current={c ? undefined : "page"}>All <small>{all.length}</small></a>{cats.filter(x => x.slug !== "new").concat(cats.filter(x => x.slug === "new")).map(x => <a key={x.slug} href={x.path} aria-current={x === c ? "page" : undefined}>{x.name} <small>{all.filter(p => p.cats.includes(x.slug)).length}</small></a>)}</nav></div>
    <div className="wrap bl"><Posts l={l} lead={l.length > 3 && !!l[0].thumb} /></div></main>;
}

const B='https://purevaper.co.uk/wp-json/wc/store/v1';
const pct=(a,p)=>a.sort((x,y)=>x-y)[Math.min(a.length-1,Math.floor(a.length*p))];
import fs from 'fs'; const P=JSON.parse(fs.readFileSync('all.json'));
async function run(name,urls,conc,headers){const t=[],st={};let i=0;await Promise.all(Array.from({length:conc},async()=>{while(i<urls.length){const u=urls[i++],s=performance.now();try{const r=await fetch(u,{headers});await r.arrayBuffer();st[r.status]=(st[r.status]||0)+1}catch(e){st[e.cause?.code||e.message]=(st[e.cause?.code||e.message]||0)+1}t.push(performance.now()-s)}}));console.log(name,JSON.stringify(st),'median',Math.round(pct(t,.5)),'ms p95',Math.round(pct(t,.95)),'ms')}
const slugs=P.filter((_,i)=>i%56==0).map(p=>p.slug);
await run('node default UA',slugs.slice(0,10).map(s=>`${B}/products?slug=${s}`),2,{});
await run('named UA, 6 at once',slugs.map(s=>`${B}/products?slug=${s}`),6,{'user-agent':'purevaper-storefront/1.0'});
await run('new basket x12',Array(12).fill(B+'/cart'),3,{'user-agent':'purevaper-storefront/1.0'});

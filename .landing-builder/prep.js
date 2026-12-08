#!/usr/bin/env node
// prep.js <handle> : seed spec from sibling store (if any), print compact facts + spec summary + fact flags, write image contact sheet
const fs=require('fs'),path=require('path');
const R='/Users/kareem/Desktop/Orca/Projects/';const root=R+'osvanaa/';
const {stripHtml}=require(process.env.HOME+'/.claude/shopify-landing-kit/scripts/lib.js');
const handle=process.argv[2];const noSheet=process.argv.includes('--nosheet');
const prods=JSON.parse(fs.readFileSync(root+'.landing-builder/products.json')).products;
const p=prods.find(x=>x.handle===handle);if(!p){console.log('no product');process.exit(1)}
const prog=JSON.parse(fs.readFileSync(root+'.landing-builder/progress.json')).products[handle];
const sp=root+'.landing-builder/specs/'+handle+'.json';fs.mkdirSync(root+'.landing-builder/specs',{recursive:true});
let seeded=null;
if(!fs.existsSync(sp)){for(const d of ['kidoora','petovaa']){const f=R+d+'/.landing-builder/specs/'+handle+'.json';if(fs.existsSync(f)){const s=JSON.parse(fs.readFileSync(f));s.suffix=prog.suffix;if(s.benefits.length>4){console.log('TRIMMED benefits, dropped: '+JSON.stringify(s.benefits.slice(4)));s.benefits=s.benefits.slice(0,4)}fs.writeFileSync(sp,JSON.stringify(s,null,2));seeded=d;break}}}
const have=fs.existsSync(sp);
let match=null;
if(seeded||have){const d=seeded||'kidoora';for(const dd of [d,'kidoora','petovaa']){const pj=R+dd+'/.landing-builder/products.json';if(!fs.existsSync(pj))continue;const q=JSON.parse(fs.readFileSync(pj)).products.find(x=>x.handle===handle);if(!q)continue;
 const b=u=>(u||'').split('/').pop().split('?')[0];
 const norm=h=>stripHtml(h).replace(/\s+/g,' ').toLowerCase();
 match={src:dd,img:p.images.nodes.map(i=>b(i.url)).join()===q.images.nodes.map(i=>b(i.url)).join()||p.images.nodes.map(i=>i.width+'x'+i.height).join()===q.images.nodes.map(i=>i.width+'x'+i.height).join(),imgN:p.images.nodes.length+'/'+q.images.nodes.length,desc:norm(p.descriptionHtml)===norm(q.descriptionHtml),title:p.title===q.title,opt:JSON.stringify(p.options)===JSON.stringify(q.options)};break}}
if(match)console.log('SIBLING '+JSON.stringify(match));
const exact=match&&match.img&&match.desc&&match.opt;
const desc=stripHtml(p.descriptionHtml);
const mf=p.metafields.nodes.map(m=>m.namespace+'.'+m.key+'='+String(m.value).replace(/\s+/g,' ').slice(0,700));
const vs=p.variants.nodes;const prices=[...new Set(vs.map(v=>v.price))];
console.log('# '+p.title+'\nvendor:'+p.vendor+' type:'+p.productType+' tags:'+p.tags.join(',')+' | suffix:'+prog.suffix+' | imgs:'+p.images.nodes.length+' | seeded:'+seeded);
console.log('options: '+p.options.map(o=>o.name+' ['+o.values.slice(0,14).join(' / ')+(o.values.length>14?' ...+'+(o.values.length-14):'')+']').join(' ; '));
console.log('variants:'+vs.length+' avail:'+vs.filter(v=>v.availableForSale).length+' price:'+prices.join(',')+' cmp:'+[...new Set(vs.map(v=>v.compareAtPrice).filter(Boolean))].join(','));

if(!exact){const ld=(p.metafields.nodes.find(m=>m.key==='long_description')||{}).value||'';const i=ld.indexOf('Key Features');if(i>=0)console.log('MF-KEY: '+ld.slice(i).split('\n').map(l=>l.replace(/\s—\s.*$/,'').trim()).filter(l=>l&&!/ipsum|lorem|dolor|tempor|consectetur/i.test(l)).join(' | ').slice(0,1200))}
if(!exact)console.log('DESC: '+desc.slice(0,2200)+(desc.length>2200?' ...[+'+(desc.length-2200)+']':''));
if(have){
 const spec=JSON.parse(fs.readFileSync(sp));
 const corpus=(p.title+' '+desc+' '+p.options.map(o=>o.name+' '+o.values.join(' ')).join(' ')+' '+mf.join(' ')+' '+p.tags.join(' ')+' variants '+vs.length+' '+vs.map(v=>v.title).join(' ')+p.metafields.nodes.map(m=>m.value).join(' ')).toLowerCase().replace(/(\d),(\d)/g,'$1$2');
 const strs=[];(function w(o,k){if(typeof o==='string'){if(!/^(shopify:|petovaa|pl-|lp-|scheme-)/.test(o))strs.push(o)}else if(o&&typeof o==='object')for(const kk in o){if(['suffix','handle','type','icon','product_image_index'].includes(kk))continue;w(o[kk],kk)}})(spec);
 const text=strs.join(' ').toLowerCase().replace(/(\d),(\d)/g,'$1$2');
 const nums=[...new Set(text.match(/\d+(\.\d+)?/g)||[])].filter(n=>!corpus.includes(n));
 console.log('\nFLAG numbers not in source: '+(nums.join(' ')||'none'));if(exact&&nums.length)console.log('DESC: '+desc.slice(0,1800));
 const risky=text.match(/\b(cure[sd]?|treats?|prevents?|clinically|proven|guarantee[d]?|best|#1|revolutionary|ultimate|game-changer|reviews?|rated|customers say|bestseller|limited|hurry|only \d+ left)\b/g);
 console.log('FLAG risky words: '+([...new Set(risky||[])].join(' ')||'none'));
 console.log('\nSPEC badge="'+spec.badge+'"\n benefits='+JSON.stringify(spec.benefits));
 const used=new Set([0]);
 for(const s of spec.sections){const st=s.settings||{};if(s.from_default){console.log(' - default:'+s.from_default);continue}
  if(st.product_image_index!=null)used.add(st.product_image_index);
  console.log(' - '+s.type.replace('petovaa-','')+' scheme='+(st.color_scheme||st.faq_scheme)+(st.cta_scheme?'/'+st.cta_scheme:'')+' lay='+(st.layout||st.style||st.image_position||'')+(st.media_style?'/'+st.media_style:'')+' img='+(st.product_image_index??'-')+' | '+(st.heading||st.faq_heading||st.specs_heading||'')+' | blocks='+(s.blocks||[]).length);
  if(st.image_alt&&!exact)console.log('     alt: '+st.image_alt);
 }
 global.used=[...used];
}
(async()=>{
 if(noSheet||exact){if(exact)console.log('EXACT sibling match: facts/images verified, no sheet');return}
 const puppeteer=require(process.env.HOME+'/.claude/shopify-landing-kit/node_modules/puppeteer-core');
 const idx=[...new Set([...(global.used||[]),0,1,2,3,4,5,6,7,8,9,10,11])].filter(i=>i<p.images.nodes.length).sort((a,b)=>a-b).slice(0,12);
 const html='<body style="margin:0;background:#fff;display:grid;grid-template-columns:repeat(4,240px);gap:4px">'+idx.map(i=>`<div style="position:relative"><img src="${p.images.nodes[i].url}&width=300" style="width:240px;height:240px;object-fit:contain;background:#eee"><b style="position:absolute;left:4px;top:4px;background:#000;color:#fff;font:bold 18px sans-serif;padding:2px 6px">${i}</b></div>`).join('')+'</body>';
 const b=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new'});
 const pg=await b.newPage();await pg.setViewport({width:984,height:Math.ceil(idx.length/4)*244});await pg.setContent(html,{waitUntil:'networkidle0',timeout:60000});
 await pg.screenshot({path:root+'.landing-builder/sheets/'+handle.slice(0,24)+'.jpg',type:'jpeg',quality:70});await b.close();console.log('\nsheet: indices '+idx.join(',')+' -> sheets/'+handle.slice(0,24)+'.jpg');
})();

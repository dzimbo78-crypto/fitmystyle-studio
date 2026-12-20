import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {makeProject} from '../site/domain.mjs';
import {normalizeOffer,createShoppingPlan} from '../site/shopping-core.mjs';
import {generateEdits} from '../site/elegance.mjs';
import {storesForMarket} from '../site/shopping-stores.mjs';
import {internationalGarment} from '../tools/public-retail-html.mjs';
const catalog=JSON.parse(await readFile(new URL('../site/data/retail-europe.json',import.meta.url))).offers.map(normalizeOffer);
const now=Date.parse('2026-12-12T12:00Z');
const fx={rates:{PLN:1,DKK:0.60}};
function setup(){
 const p=makeProject();
 p.shopping=createShoppingPlan();
 const m=p.members.find(m=>m.group==='adult'&&m.shape==='male');
 return {p,m,pick:(rows=catalog)=>generateEdits(p,m,rows,fx,now)};
}
test('Elegant sets use actual offers, preserve existing basket and account for shipping',()=>{
 const {p,pick}=setup(),original=structuredClone(p);
 const options=pick();
 assert.ok(options.length>=2);
 assert.deepEqual(p,original);
 assert.equal(new Set(options.map(s=>s.key)).size,options.length);
 for(const set of options){
  assert.ok(set.totals.total<=80000);
  assert.ok(set.totals.shipping>0);
  assert.ok(set.rows.every(r=>catalog.includes(r.offer)&&r.offer.market==='PL'&&r.offer.image));
 }
 p.shopping.items=options[0].add;
 assert.equal(pick().find(o=>o.key===options[0].key).delta,0);
});
test('No stale, unavailable, disallowed, overspent or size-mismatched products',()=>{
 const {p,pick,m}=setup();
 for(const patch of [{availability:'out'},{checkedAt:'2026-10-10'},{sizesKnown:true,sizes:['XXS']}]){
  p.shopping.memberPreferences[m.id]={clothingSize:'M'};
  assert.equal(pick(catalog.map(o=>({...o,...patch}))).length,0);
 }
 p.shopping.budget=15;assert.equal(pick().length,0);
 Object.assign(p.shopping,{budget:5000,market:'DK',currency:'DKK',storeIds:['selected']});
 assert.ok(pick().some(s=>s.rows.length===4&&s.rows.every(r=>r.offer.storeId==='selected')));
 p.shopping.allowUnknownSizes=false;assert.equal(pick().length,0);
});
test('Store routes match thumbnails and product hosts for reviewed listings',()=>{
 for(const o of catalog.filter(o=>o.id.startsWith('eu-'))){
  assert.ok(storesForMarket(o.market).some(s=>s.id===o.storeId&&new URL(s.url).hostname===new URL(o.url).hostname));
  assert.ok(o.image.startsWith('https://'));
 }
 for(const [name,slot] of [['Płaszcz zimowy','outer'],['Sztyblety','shoes'],['SLIM FIT SKJORTE','top'],['175 FLEX CHINOS','bottom'],['ULDBLANDING FRAKKE','outer']])assert.equal(internationalGarment(name).category,slot);
});

import {searchOffers} from '../site/shopping-core.mjs';
import {productLinks} from '../tools/public-retail-html.mjs';
import {template} from '../site/atelier.mjs';
test('Compose from a product, keep other pieces, refuse unavailable pins',()=>{
 const {p,m,pick}=setup(),first=pick()[0];
 const [top,...rest]=first.rows;
 const pins=Object.fromEntries(rest.map(r=>[r.slot,r.offer.id]));
 const next=generateEdits(p,m,catalog,fx,now,{pins,required:['top'],exclude:[top.offer.id],omit:first.missing});
 assert.ok(next.length);
 for(const edit of next){
  assert.notEqual(edit.rows[0].offer.id,top.offer.id);
  assert.deepEqual(edit.rows.slice(1),rest);
  assert.equal(template(edit.rows)>=2,!!pins.outer);
 }
 assert.deepEqual(generateEdits(p,m,catalog,fx,now,{pins:{top:'missing'}}),[]);
});
test('Translated tailoring searches and URL admission for structured collections',()=>{
 const rows=[{name:'Hvid skjorte',garmentKind:'shirt'},{name:'Kurtka',garmentKind:'outer'}];
 assert.deepEqual(searchOffers(rows,{query:'biała koszula'}),[rows[0]]);
 assert.deepEqual(searchOffers(rows,{query:'płaszcz'}),[]);
 const html='<script type="application/ld+json">{"@type":"ItemList","itemListElement":[{"item":{"url":"/p/a"}},{"url":"/p/a"},{"url":"https://bad.example/p/b"}]}</script>';
 assert.deepEqual(productLinks(html,'https://shop.example/',v=>v.startsWith('https://shop.example/p/')),['https://shop.example/p/a']);
});

import {currentSeason,springOffers,seasonalEdits,fitsSeason} from '../site/seasons.mjs';
test('Northern seasons and distinct inspiration palettes',()=>{
 assert.deepEqual(Array.from({length:12},(_,i)=>currentSeason(new Date(2026,i,15))),[3,3,0,0,0,1,1,1,2,2,2,3]);
 for(const woman of [true,false])for(let i=0;i<4;i++)
  assert.notDeepEqual(seasonalEdits(i,woman)[0].target,seasonalEdits(i,woman,1)[0].target);
});
test('Seasonal womenswear keeps audience, date, shipping and budget constraints',()=>{
 const {p}=setup(),woman=p.members.find(m=>m.shape==='female'&&m.group==='adult');
 const rows=[...springOffers.map(normalizeOffer),...catalog.filter(o=>o.category==='bottom').slice(0,1).map(o=>({...o,name:'Spodnie w kant',market:'PL',audience:'woman',currency:'PLN',price:99,availability:'in',sizesKnown:false,sizes:[]}))].map(o=>({...o,checkedAt:'2026-12-20'}));
 for(let season=0;season<4;season++){
  const sets=generateEdits(p,woman,rows,fx,Date.parse('2026-12-21'),{season});
  assert.ok(sets.length);
  assert.ok(sets.every(s=>s.totals.total<=80000&&s.rows.every(r=>r.offer.audience==='woman'&&fitsSeason(r.offer,r.slot,season))));
 }
 assert.equal(fitsSeason({name:'Golf',garmentKind:'sweater'},'top',1),false);
 assert.equal(fitsSeason({name:'Botki'},'shoes',1),false);
});

import {safeText as esc} from './domain.mjs';
import {searchOffers,sizeStatus} from './shopping-core.mjs?v=7';
import {shopSearchURL,storesForMarket} from './shopping-stores.mjs?v=7';

const denim=['Granatowe jeansy','indigo jeans','bottom','navy',/jean|denim|dżins/i];
const boots=['Brązowe sztyblety','brown chelsea boots','shoes','brown',/sztyblet|botki|chelsea|boots/i];
export const looks=[
 ['Karmel i espresso',[
  ['Karmelowy trencz','camel trench coat','outer','beige',/trencz|płaszcz|coat/i],denim,boots,
  ['Brązowy golf','brown turtleneck','top','brown',/golf|turtleneck|rollneck/i]]],
 ['Skóra i dzianina',[
  ['Brązowa kurtka skórzana','brown leather jacket','outer','brown',/skór|leather/i],
  ['Grafitowe jeansy','charcoal jeans','bottom','grey',denim[4]],
  ['Brązowe trzewiki','brown lace up boots','shoes','brown',/trzewik|boots/i],
  ['Kremowy golf','cream turtleneck','top','white',/golf|turtleneck|rollneck/i]]],
 ['Czerń i ecru',[
  ['Czarna koszula','black shirt','top','black',/koszul[aeę]|^shirt |hemd|skjorte/i],
  ['Spodnie ecru w kant','ivory tailored trousers','bottom','white',/kant|elegan|garnitur|tailored|chino/i],
  ['Czarne sztyblety','black chelsea boots','shoes','black',boots[4]]]],
 ['Butelkowa zieleń',[
  ['Zielony kardigan','green cardigan','top','green',/kardigan|cardigan/i],
  ['Grafitowe spodnie w kant','charcoal tailored trousers','bottom','grey',/kant|elegan|garnitur|tailored|chino/i],
  ['Bordowe mokasyny','burgundy loafers','shoes','red',/mokasyn|loafer/i],
  ['Biała koszula','white shirt','top','white',/koszul[aeę]|^shirt |hemd|skjorte/i],
  ['Granatowy krawat','navy tie','extra','navy',/krawat|neck tie/i]]]
];
const accessories=[
 ['Zegarek','watch','extra','',/zegarek|watch/i],
 ['Pasek skórzany','leather belt','extra','',/pasek|belt/i],
 ['Portfel','wallet','extra','',/portfel|wallet/i]
];
const positions=[[26,26],[25,54],[24,80],[94,26],[94,49],[94,71],[56,25],[54,10]];
export function parts(index){
 const rows=looks[index][1];
 return [...rows.slice(0,3),...accessories,...rows.slice(3)];
}
export function similar(offers,person,market,item,sizeFor){
 const [,,category,color,pattern]=item;
 const rank=o=>Number(pattern.test(o.name))*8+Number(o.colorFamily===color)*4+Number(sizeStatus(o,sizeFor(o))==='listed')*2;
 return searchOffers(offers,{person,market,category,hasPhoto:true})
 .filter(o=>sizeStatus(o,sizeFor(o))!=='mismatch'&&(pattern.test(o.name)||
  (category!=='extra'&&o.colorFamily===color&&(
   category==='top'?(/koszula/i.test(item[0])?o.garmentKind==='shirt':o.garmentKind==='sweater'):
   category==='bottom'?!/dres|jogg|szort|bermud|short|legg|piżam/i.test(o.name):
   category==='shoes'?/półbut|trzewik|sztyblet|mokasyn|botki|boot|loafer/i.test(o.name):true))))
 .sort((a,b)=>rank(b)-rank(a)||Date.parse(b.checkedAt)-Date.parse(a.checkedAt)).slice(0,6);
}
export function board(index,selected,person,market,size){
 const items=parts(index),[name,en,category]=items[selected];
 const who=person.group==='adult'?person.shape==='male'?['męskie','men']:person.shape==='female'?['damskie','women']:['','']:person.group==='child'?['dziecięce','kids']:['niemowlęce','baby'];
 const query=(market==='PL'?name+' '+who[0]:en+' '+who[1])+(category==='extra'?'':' '+size);
 const links=storesForMarket(market).sort((a,b)=>Number(!!b.search)-Number(!!a.search)).map(s=>
  `<a href="${esc(shopSearchURL(s.id,query,market))}" rel="noopener noreferrer" target="_blank">${esc(s.name)}${s.search?'':' · strona główna'} ↗</a>`);
 return `<div class="lb-stage" style="background-position:${index%2*100}% ${index>1?100:0}%" role="group" aria-label="Stylizacja męska · ${looks[index][0]}">
 ${items.map(([title],i)=>`<button type="button" class="lb-pin" style="left:${positions[i][0]}%;top:${positions[i][1]}%" data-piece="${i}" aria-label="${title}" title="${title}" aria-pressed="${i===selected}"></button>`).join('')}
 </div><div class="lb-menu"><div class="lb-nav"><button data-slide="-1" aria-label="Poprzednia stylizacja">←</button><span>0${index+1} / 04</span><button data-slide="1" aria-label="Następna stylizacja">→</button></div>
 <h3>${looks[index][0]}</h3><small>Inspiracja męska · oferty dla ${esc(person.name)}</small>
 <div class="lb-list">${items.map(([title],i)=>`<button data-piece="${i}" aria-pressed="${i===selected}">${title}</button>`).join('')}</div>
 <details><summary>Szukaj w sklepach ↗</summary>${links.join('')}</details></div>`;
}

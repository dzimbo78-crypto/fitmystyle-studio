import {seasonalEdits,fitsSeason,currentSeason,seasons} from './seasons.mjs';
import {audienceMatches,shoppingTotals,priceAge,sizeStatus,personShoppingSize,convertMinor} from './shopping-core.mjs?v=7';

// Seasonal editorial rules. The rotation uses current inventory, not sales or popularity data.
export const edits=[
 {name:'Klasyczna koszula',top:'shirt',palette:['white','blue','navy','grey','black']},
 {name:'Ciepła paleta',top:'sweater',palette:['brown','beige','white','navy','grey']},
 {name:'Na wieczór',top:'shirt',palette:['black','white','grey','beige']},
 {name:'Miękka dzianina',top:'sweater',palette:['green','grey','navy','black','brown']}
];
export function styleSlot(o){
 if(/dres|sport|jogg|cargo|szort|shorts|piżam|legging|hoodie|softshell|parka|puchow|sneaker|t-shirt|dziecięc|chłopięc|print|nadruk|sweat|bermud|linen shorts/i.test(o.name))return;
 if(o.category==='top'&&['shirt','sweater','blouse'].includes(o.garmentKind))return 'top';
 if(o.category==='bottom'&&/chino|kant|garnitur|tailored|elegan|wełn|sheren|lazaro|formal|slacks|habitbuks|flare|palazzo|z paskiem|z wiskoz/i.test(o.name))return 'bottom';
 if(o.category==='shoes'&&/chelsea|sztyblet|loafer|mokasyn|półbut|oxford|derby|botki|kozak|czółenk|balerin|sandał|pumps|støvler/i.test(o.name))return 'shoes';
 if(o.category==='outer'&&/płaszcz|frakke|trencz|wełn|skórzan|leather|mantel|overcoat|marynark|żakiet|blazer/i.test(o.name))return 'outer';
}
export function generateEdits(project,person,offers,fx,now=Date.now(),{pins={},exclude=[],required=[],omit=[],variant=0,season=currentSeason(new Date(now))}={}){
 const plan=project.shopping;
 if(person.group!=='adult')return [];
 const slots=['top','bottom','shoes','outer'];
 const groups=Object.fromEntries(slots.map(s=>[s,[]]));
 for(const o of offers){
  if(o.market!==plan.market||!o.image||o.availability==='out'||!audienceMatches(o,person)||
    plan.storeIds.length&&!plan.storeIds.includes(o.storeId))continue;
  const slot=styleSlot(o);
  if(!slot||(!pins[slot]&&!fitsSeason(o,slot,season))||omit.includes(slot)||exclude.includes(o.id)||pins[slot]&&pins[slot]!==o.id)continue;
  if(Date.parse(o.checkedAt)>now+60000)continue;
  const size=personShoppingSize(person,plan,slot),status=sizeStatus(o,size),age=priceAge(o,now);
  if(status==='mismatch'||(!plan.allowUnknownSizes&&status!=='listed')||
    (!plan.allowOlderPrices&&(age===null||age>14)))continue;
  const value=convertMinor(o.price,o.currency,plan.currency,fx);
  if(value===null)continue;
  groups[slot].push({offer:o,slot,size,value,quality:(status==='listed'?8:0)+(o.availability==='in'?2:0)-(age>14?10:0)});
 }
 // Reward colours independently observed across stores, once per retailer.
 const colours=new Map();
 for(const x of Object.values(groups).flat()){
  const age=priceAge(x.offer,now),colour=x.offer.colorFamily;
  if(age===null||age>14||colour==='multi')continue;
  if(!colours.has(colour))colours.set(colour,new Set());
  colours.get(colour).add(x.offer.storeId);
 }
 const seen=new Set(),results=[];
 const styles=seasonalEdits(season,person.shape==='female',variant);
 for(const edit of styles){
  const base=shoppingTotals(project,plan,fx);
  let states=[{rows:[],score:0,totals:base}];
  for(const slot of slots){
   const ranked=groups[slot].map(x=>{
    const rank=edit.palette.indexOf(x.offer.colorFamily);
    const exact=edit.target[slot]===x.offer.colorFamily?18:0;
    const type=slot==='top'&&(x.offer.garmentKind===edit.top||edit.top==='shirt'&&x.offer.garmentKind==='blouse')?24:0;
    const layer=slot==='outer'&&(/płaszcz|coat|frakke/i.test(x.offer.name)===(season===3))?10:0;
    return {...x,score:x.quality+Math.min(4,colours.get(x.offer.colorFamily)?.size||0)+(rank<0?-5:10-rank)+exact+type+layer};
   }).sort((a,b)=>b.score-a.score||a.value-b.value);
   const options=[...new Set([...ranked.slice(0,7),...ranked.slice().sort((a,b)=>a.value-b.value).slice(0,3)])];
   const next=pins[slot]||required.includes(slot)||slot==="top"||slot==="bottom"?[]:states.slice();
   for(const state of states)for(const x of options){
    const rows=[...state.rows,{memberId:person.id,quantity:1,offer:x.offer,size:x.size,slot}];
    const add=rows.filter(r=>!plan.items.some(i=>i.memberId===person.id&&i.offer.id===r.offer.id));
    if(add.length+plan.items.length>72)continue;
    const totals=shoppingTotals(project,{...plan,items:[...plan.items,...add]},fx);
    if(totals.unknown.length||totals.overBudget||totals.people.some(p=>p.overCap)||plan.maxStores&&totals.groups.length>plan.maxStores)continue;
    const contrast=slot==='bottom'&&rows[0].offer.colorFamily===x.offer.colorFamily?5:0;
    next.push({rows,add,totals,score:state.score+x.score+(slot==='outer'?25:slot==='shoes'?55:100)-contrast});
   }
   const best=next.sort((a,b)=>b.score-a.score||a.totals.total-b.totals.total).slice(0,28);
   states=[...new Set([...best,...next.sort((a,b)=>a.totals.total-b.totals.total).slice(0,4)])];
  }
  const choice=states.find(s=>s.rows.length>=2&&!seen.has(s.rows.map(r=>r.offer.id).join('|'))&&s.rows.some(r=>r.slot==='top')&&s.rows.some(r=>r.slot==='bottom'));
  if(!choice)continue;
  const key=choice.rows.map(r=>r.offer.id).join('|');
  seen.add(key);
  const name=seasons[season]+' · '+({shirt:'Koszula',blouse:'Bluzka',sweater:'Dzianina'}[choice.rows[0].offer.garmentKind]);
  results.push({...choice,key,name,missing:slots.filter(s=>!choice.rows.some(r=>r.slot===s)),delta:choice.totals.total-base.total});
 }
 return results;
}

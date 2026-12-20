export const seasons=['Wiosna','Lato','Jesień','Zima'];
export const currentSeason=(date=new Date())=>Math.floor((date.getMonth()+10)%12/3);
const palettes=[
 ['blue beige brown navy','white grey black beige','green beige brown brown','white navy brown grey'],
 ['navy white brown','white beige brown','green white beige','blue beige navy'],
 ['black beige brown brown','black black black red','grey grey black black','brown navy brown green'],
 ['white grey black beige','black black black black','red black black grey','green navy brown navy']
];
const feminine=['white black black beige','white beige beige','black black black red','white beige brown brown'];
const alternate=[
 ['white grey brown beige','green white brown','black grey brown brown','red black black black'],
 ['blue beige black navy','black white black','white brown brown beige','black black black grey']
];
export function seasonalEdits(index,female,variant=0){
 const picks=palettes[index].slice();
 if(female)picks.unshift(feminine[index]);
 if(variant)picks.unshift(alternate[Number(female)][index]);
 return picks.map((p,i)=>{
  const [top,bottom,shoes,outer]=p.split(' ');
  return {target:{top,bottom,shoes,outer},palette:p.split(' '),top:index===1||index===0&&i!==2||index>1&&i===3?'shirt':'sweater'};
 });
}
export function fitsSeason(o,slot,index){
 if(index===1)return slot!=='outer'&&o.garmentKind!=='sweater'&&!/botki|kozak|sztyblet|chelsea|boots|wełn|støvler|zimow/i.test(o.name);
 if(index===0)return !/kozak|zimow|ocieplan|overcoat|płaszcz/i.test(o.name);
 if(/sandał|sandal|lniana|linen/i.test(o.name))return false;
 return index!==3||!/balerin|czółenk|mokasyn|loafer/i.test(o.name);
}

const sourcePage='https://www.reserved.com/pl/pl/taliowana-koszula-z-bawelna-238kr-00x';
export const springOffers=[
 ['Taliowana koszula z bawełną','taliowana-koszula-z-bawelna','238KR-00X-001-1-1334876',99.99,'shirt','white','Biały'],
 ['Jednorzędowa marynarka','jednorzedowa-marynarka','223KY-59X-050-1-1301487',199.99,'outer','navy','Granatowy'],
 ['Bluzka z lyocellem','bluzka-z-lyocellem','561KS-01X-050-1-1316708',69.99,'blouse','white','Ecru'],
 ['Bluzka z bawełną','bluzka-z-bawelna','238LQ-01X-002-1-1334790_1',149.99,'blouse','white','Ecru'],
 ['Bluzka z modalem','bluzka-z-modalem','186KW-01X-050-1-1303673',49.99,'blouse','white','Ecru'],
 ['Bluzka z modalem','bluzka-z-modalem','186KW-95X-002-1-1317244',59.99,'blouse','grey','Szary']
].map(([name,slug,file,price,garmentKind,colorFamily,color])=>{
 const sku=file.slice(0,9).toLowerCase();
 return {id:'reserved-'+sku,storeId:'reserved',market:'PL',currency:'PLN',audience:'woman',gender:'female',
 name,price,colorFamily,color,garmentKind,category:garmentKind==='outer'?'outer':'top',sourcePage,
 url:'https://www.reserved.com/pl/pl/'+slug+'-'+sku,checkedAt:'2026-12-20T20:47:00Z',
 image:'https://static.reserved.com/media/catalog/product/cache/1200/a4e40ebdc3e371adff845072e1c73f37/'+file[0]+'/'+file[1]+'/'+file+'.jpg',
 source:'verified-page',availability:'unknown',sizes:[],sizesKnown:false};
});

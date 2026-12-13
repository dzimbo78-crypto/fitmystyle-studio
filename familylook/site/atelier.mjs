import {COLORS} from './shopping-core.mjs?v=7';

const swatches={...COLORS,green:'#294438',brown:'#68412f',white:'#eeeae1',black:'#25252a',navy:'#253349',grey:'#797979',multi:'#81766a'};
export function fabric(offer){
 const color=offer?.color||'';
 const hex=/grafit|charcoal|antracit/i.test(color)?'#474749':/camel|karmel/i.test(color)?'#b58251':
  /bordo|burgund/i.test(color)?'#592733':swatches[offer?.colorFamily]||'#454040';
 return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
}
export function template(rows){
 return Number(rows.find(r=>r.slot==='top')?.offer.garmentKind==='sweater')+
   2*Number(rows.some(r=>r.slot==='outer'));
}
// Source is a local colour-keyed studio plate. Retail photos never enter the canvas.
export function paint(ctx,source,rows){
 const t=template(rows),x=[34,418,802,1202][t],w=376,h=977;
 const dyes=Object.fromEntries(rows.map(r=>[r.slot,fabric(r.offer)]));
 if(!dyes.shoes)dyes.shoes=[52,46,43];
 ctx.drawImage(source,x,0,w,h,0,0,w,h);
 const pixels=ctx.getImageData(0,0,w,h),d=pixels.data;
 for(let i=0;i<d.length;i+=4){
  const y=Math.floor(i/(4*w)),r=d[i],g=d[i+1],b=d[i+2];
  const lum=.25*r+.6*g+.15*b;
  const slot=b>r+3&&b>g+1?'bottom':y>825?'shoes':r>g+12&&r>b+14&&y<440?'top':t>=2&&y<650?'outer':y<333?'top':'bottom';
  const pivot=slot==='top'?(t%2?93:126):slot==='outer'?35:slot==='bottom'?52:43;
  const dye=dyes[slot];
  const sat=Math.max(r,g,b)-Math.min(r,g,b);
  const a=Math.max(0,Math.min(1,y>850?(sat-4)/9:r-g>28?1:(185-lum)/45));
  if(!a)continue;
  const shade=lum/pivot;
  for(let j=0;j<3;j++){
   const tone=shade<1?dye[j]*shade**.78:dye[j]+(255-dye[j])*(lum-pivot)/(255-pivot);
   d[i+j]+=a*(tone-d[i+j]);
  }
 }
 ctx.putImageData(pixels,0,0);
}
let plate;
export async function dress(canvas,rows){
 if(!plate){plate=new Image();plate.src=new URL('./assets/atelier.webp',import.meta.url).href;}
 try{
  await plate.decode();
  if(!canvas.isConnected)return;
  paint(canvas.getContext('2d',{willReadFrequently:true}),plate,rows);
  canvas.dataset.ready='true';
 }catch{plate=null;canvas.closest('figure')?.remove();}
}

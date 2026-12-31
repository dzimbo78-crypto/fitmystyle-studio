import {seasons,currentSeason,springOffers,fitsSeason} from './seasons.mjs';
import {dress} from './atelier.mjs';
import {generateEdits,styleSlot} from './elegance.mjs?v=11';
import {board,parts,similar} from './lookbook.mjs?v=9';
import {safeText as esc,chooseTemplate} from './domain.mjs';
import {memberColor} from './photo-catalog.mjs';
import {storesForMarket,storeName,merchantLabel,shopSearchURL} from './shopping-stores.mjs?v=9';
import {COLORS,SLOTS,CURRENCIES,moneyMinor,money,normalizeOffer,normalizeShopping,convertMinor,shoppingTotals,searchOffers,shoppingVariants,priceAge,sizeStatus,personShoppingSize,offerReasons,synchronizeShoppingOffers} from './shopping-core.mjs?v=7';
import {MARKETS,marketName,marketCurrency,marketSearchTerms} from './shopping-markets.mjs?v=7';
import {getRefresh,mergeCatalogs} from './shopping-refresh.mjs?v=9';
import {shoppingCSV,shoppingReport} from './shopping-exports.mjs?v=9';
let counter=0;const uid=()=>globalThis.crypto?.randomUUID?.()||`shop-${Date.now().toString(36)}-${++counter}`;
const colorNames={white:'Biały / ecru',beige:'Beżowy',brown:'Brązowy',green:'Zielony',navy:'Granatowy',black:'Czarny',grey:'Szary',blue:'Niebieski',pink:'Różowy',red:'Czerwony',yellow:'Żółty',orange:'Pomarańczowy',purple:'Fioletowy',multi:'Wielokolorowy'};
const categories={all:'Wszystkie',top:'Góra',bottom:'Dół',onepiece:'Sukienki i komplety',shoes:'Buty',outer:'Okrycia',extra:'Dodatki'};
const kinds={all:'Każdy fason',tee:'T-shirt',crewneck:'Bluza',hoodie:'Bluza z kapturem',sweater:'Sweter / kardigan',shirt:'Koszula',polo:'Polo',pants:'Spodnie',dress:'Sukienka',bodysuit:'Body',set:'Komplet',shoes:'Buty',outer:'Okrycie',extra:'Dodatek'};
const count=(n,one,few,many)=>`${n.toLocaleString('pl-PL')} ${n===1?one:n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?few:many}`;
const products=n=>count(n,'produkt','produkty','produktów'),shops=n=>count(n,'sklep','sklepy','sklepów');
const options=obj=>Object.entries(obj).map(([id,name])=>`<option value="${id}">${name}</option>`).join('');
const action=(key,value,label,cls='')=>`<button type="button" ${key}="${esc(value)}" class="${cls}">${label}</button>`;
export function createShoppingStudio(host,{onChange=()=>{},onSelect=()=>{}}={}){
 let project,selectedId,offers=[],base=[],lastRefresh=null,fx=null,loaded=false,loading=false,error='',message='',query='',category='all',kind='all',storeId='all',color='all',sort='match',maxPrice='',onlySize=false,page=1,replaceId=null,searchTimer,destroyed=false,tab='catalog',variants=[],compareIds=[],detailId=null;
 const marketOffers=()=>offers.filter(o=>o.market===plan().market);
 const perPage=24,$=s=>host.querySelector(s),all=s=>[...host.querySelectorAll(s)],person=()=>project?.members.find(m=>m.id===selectedId)||project?.members[0],plan=()=>project.shopping;
 host.innerHTML=`<div class="shop-layout"><div class="shop-browser"><div class="shop-view-tabs" role="tablist" aria-label="Widok zakupów"><button id="lookbook" data-view="book" role="tab" aria-selected="false">Stylizacje</button><button data-view="catalog" role="tab" aria-selected="true">Katalog</button><button data-view="family" role="tab" aria-selected="false">Rodzina</button><button data-view="favorites" role="tab" aria-selected="false">Ulubione <span data-favorite-count>0</span></button><button data-view="compare" role="tab" aria-selected="false">Porównaj <span data-compare-count>0</span></button></div>
 <div class="shop-tools"><button data-settings aria-expanded="false">Rynek i rozmiary</button>
 <button data-open-plan>Lista i budżet · <strong data-plan-value></strong> ›</button></div>
 <div class="shop-settings" hidden><div class="section-heading shop-heading"><div><span class="eyebrow dark">ZAKUPY</span><h2>Zestawy ze sklepów</h2><p data-catalog-summary>Ładowanie katalogu…</p><small data-recent></small></div><button class="shop-refresh" data-refresh>Pobierz aktualizacje ↻</button></div>
 <div class="shop-market-bar"><label for="shop-market">Kraj zakupów</label><select id="shop-market" data-market></select><small data-market-status></small></div>
 <div class="shop-persons" aria-label="Osoba w wyszukiwarce sklepów"></div>
 <div class="prefs-slot"></div></div><section class="edition" hidden aria-label="Automatyczny dobór eleganckich ubrań"></section><button data-more aria-expanded="false">Podobne produkty</button><div class="lb-board" hidden></div><div class="shop-search-tools"><div class="shop-search-bar"><label class="shop-query">Szukaj produktów<input type="search" data-query placeholder="np. beżowa bluza, lniana koszula, body" maxlength="100"></label><label>Sortowanie<select data-sort><option value="match">Do projektu</option><option value="price">Cena rosnąco</option><option value="price-desc">Cena malejąco</option><option value="fresh">Data sprawdzenia</option></select></label></div>
 <div class="shop-category-pills" aria-label="Element stroju">${Object.entries(categories).map(([id,name])=>`<button data-cat="${id}" aria-pressed="${id==='all'}">${name}</button>`).join('')}</div>
 <details class="shop-filter-panel"><summary>Filtry <span data-filter-count></span></summary><div class="shop-filters"><label>Sklep<select data-store><option value="all">Wszystkie sklepy</option></select></label><label>Kolor<select data-color><option value="all">Wszystkie kolory</option>${options(colorNames)}</select></label><label>Fason<select data-kind>${options(kinds)}</select></label><label>Cena maks.<input data-max inputmode="decimal" placeholder="Bez limitu" maxlength="12"></label></div><label class="shop-size-filter"><input type="checkbox" data-recent-only> Ceny do 14 dni</label><label class="shop-size-filter"><input type="checkbox" data-size-filter> Rozmiar podany w źródle</label><button class="shop-text-button" data-reset-filters>Wyczyść filtry</button></details>
 <div class="shop-person-preferences"><label>Rozmiar ubrania<input data-pref="clothingSize" maxlength="20" placeholder="np. M / 110"></label><label>Rozmiar butów<input data-pref="shoeSize" maxlength="20" placeholder="np. 39"></label><label>Limit produktów<input data-pref="cap" inputmode="decimal" maxlength="12" placeholder="Bez limitu"></label></div>
 <details class="shop-direct"><summary>Otwórz sklepy na tym rynku ↗</summary><div data-store-links></div></details></div>
 <div class="shop-result-meta"><span data-results-count></span><span data-catalog-date></span></div><p class="shop-message" role="status" aria-live="polite" data-message></p>
 <div class="shop-offers"></div><div class="shop-pages"><button data-prev>← Poprzednie</button><span data-page></span><button data-next>Następne →</button></div>
 <div class="shop-family-board" hidden></div><div class="shop-comparison" hidden></div><div class="shop-variants" hidden></div>
 <details class="shop-saved"><summary>Zapisane zestawy <span data-saved-count>0 / 6</span></summary><button class="shop-refresh" data-save-look>Zapisz bieżący zestaw</button><div data-saved-looks></div></details>
 <details class="shop-custom"><summary>Dodaj ofertę z dowolnego sklepu lub własną szafę</summary><form data-manual><div class="shop-manual-grid"><label>Nazwa ubrania<input name="name" required maxlength="140"></label><label>Link do produktu<input name="url" type="url" placeholder="https://sklep.pl/produkt"></label><label>Link do zdjęcia (opcjonalnie)<input name="image" type="url" placeholder="https://…/zdjecie.jpg"></label><label>Cena<input name="price" inputmode="decimal" value="0" maxlength="12" required></label><label>Waluta<select name="currency">${CURRENCIES.map(c=>`<option>${c}</option>`).join('')}</select></label><label>Element<select name="slot">${options(SLOTS)}</select></label><label>Rozmiar<input name="size" maxlength="20"></label></div><label class="shop-checkbox"><input type="checkbox" name="owned"> Mam już to ubranie — koszt zakupu 0</label><button type="submit" class="shop-primary">Dodaj do zestawu</button></form></details>
 <details class="shop-sources"><summary>Źródła i daty cen</summary><div data-sources></div><p>Daty dotyczą odczytu publicznej oferty. Dostępność i dostawę potwierdza sklep. Ceny starsze niż 14 dni wymagają włączenia w preferencjach doboru.</p></details></div>
 <dialog class="plan-dialog" aria-label="Lista i budżet"><button data-close-plan>Zamknij ×</button><aside class="shop-plan"><details class="shop-budget-fold" open><summary><span>Zestaw i budżet</span><strong data-compact-total>0,00 zł</strong><small data-compact-count></small></summary><div class="shop-budget-fold-content"><div class="shop-plan-head"><h3>Budżet rodziny</h3><span data-plan-count></span></div><div class="shop-budget-controls"><label>Budżet<input data-budget inputmode="decimal" value="800" maxlength="12"></label><label>Waluta<select data-currency>${CURRENCIES.map(c=>`<option>${c}</option>`).join('')}</select></label></div><div class="shop-budget-meter" role="meter" aria-label="Wykorzystanie budżetu" aria-valuemin="0" aria-valuemax="100"><span></span></div><div class="shop-budget-status" data-budget-status></div><div class="shop-totals"></div>
 <label class="shop-scope">Zakres zestawu<select data-scope><option value="main">Główny element każdej osoby</option><option value="outfit">Góra + dół / sukienka</option><option value="complete">Ubranie + buty</option></select></label><div class="shop-include"><label><input type="checkbox" data-include="includeOuterwear"> Okrycia</label><label><input type="checkbox" data-include="includeAccessories"> Dodatki</label></div>
 <details class="shop-selection-settings"><summary>Preferencje doboru</summary><label>Okazja<select data-occasion><option value="everyday">Na co dzień</option><option value="smart">Elegancko</option><option value="sport">Swobodnie / sportowo</option><option value="warm">Na chłodniejsze dni</option></select></label><label>Maksymalnie sklepów<select data-max-stores><option value="0">Bez limitu</option>${[1,2,3,4,5].map(n=>`<option>${n}</option>`).join('')}</select></label><label class="shop-checkbox"><input type="checkbox" data-unknown-sizes> Uwzględniaj rozmiary do sprawdzenia</label><label class="shop-checkbox"><input type="checkbox" data-older-prices> Uwzględniaj ceny starsze niż 14 dni</label><details><summary>Sklepy do automatycznego doboru</summary><div data-allowed-stores></div></details></details>
 <div class="shop-auto"><button data-generate class="shop-primary">Porównaj 3 propozycje</button><button data-auto="balanced">Dobierz do projektu</button><button data-auto="cheap">Wariant budżetowy</button></div><div class="shop-coverage"></div>
 <details class="shop-items-panel" open><summary>Wybrane produkty</summary><div class="shop-cart"></div><div class="shop-owned"></div></details><details class="shop-delivery"><summary>Dostawa i rezerwa</summary><label>Rezerwa na jeden sklep<input data-reserve inputmode="decimal" maxlength="12" value="15"></label><p>Wpisz rzeczywisty koszt przy sklepie, jeśli go znasz. Wartość 0 zastępuje rezerwę.</p><div data-shipping></div></details><p class="shop-fx" data-fx></p><div class="shop-export"><button data-report>Lista zakupów / druk</button><button data-csv>Eksport CSV ↓</button><button data-clear>Wyczyść listę</button></div><p class="shop-warning" data-warning></p></div></details></aside></dialog></div>
 <dialog class="art-dialog" aria-label="Inspiracja"><button data-close-art>Zamknij ×</button><div class="zoom-image"></div></dialog><dialog class="shop-detail" aria-label="Szczegóły produktu"><div data-detail-content></div></dialog>`;
 function emit(keepVariants=false){if(!keepVariants)variants=[];onChange(project);renderPlan();renderVariants();drawEdits();if(tab==='family')renderFamily();}
 function announce(text){message=text;$('[data-message]').textContent=text;}
 function currentColor(m=person()){return memberColor(m,project,project.members.indexOf(m));}
 function currentSize(o){return personShoppingSize(person(),plan(),o.category);}
 function saveFocus(){const e=document.activeElement;if(!host.contains(e))return()=>{};const attrs=['data-item-size','data-item-qty','data-shipping-store','data-pref'];const a=attrs.find(a=>e.hasAttribute(a));if(!a)return()=>{};const v=e.getAttribute(a),start=e.selectionStart;return()=>{const n=all('['+a+']').find(n=>n.getAttribute(a)===v);n?.focus({preventScroll:true});if(n&&start!==null&&n.type!=='number')n.setSelectionRange(start,start);};}
 function applyCatalog(refresh) {
  offers=mergeCatalogs(base,refresh);
  const available=offers.filter(o=>o.availability!=='out'),stores=new Set(available.map(o=>o.storeId)),countries=new Set(available.map(o=>o.market));
  $('[data-catalog-summary]').textContent=products(available.length)+' · '+shops(stores.size)+' · '+count(countries.size,'kraj','kraje','krajów');
  const current=available.filter(o=>priceAge(o)!==null&&priceAge(o)<=14);
  const recent=offers.filter(o=>o.checkedAt===refresh?.checkedAt);
  $('[data-recent]').textContent='Ceny do 14 dni · '+products(current.length)+' · '+shops(new Set(current.map(o=>o.storeId)).size)+(recent.length?' | Ostatni odczyt '+recent[0].checkedAt.slice(0,10)+' · '+products(recent.length)+' · '+shops(new Set(recent.map(o=>o.storeId)).size):'');
  host.dataset.catalogCount=String(available.length);
  if(project){
   const sync=synchronizeShoppingOffers(plan(),offers);
   project.shopping=sync.plan;
   if(sync.changed)onChange(project);
  }
 }
 function renderMarket(){
  if(!project)return;
  const s=plan(),rows=marketOffers().filter(o=>o.availability!=='out'),counts=new Map();
  for(const o of rows)counts.set(o.storeId,(counts.get(o.storeId)||0)+1);
  const hasCatalog=new Set(offers.filter(o=>o.availability!=='out').map(o=>o.market));
  const opt=code=>'<option value="'+code+'">'+esc(marketName(code))+'</option>';
  const byName=(a,b)=>marketName(a).localeCompare(marketName(b),'pl');
  $('[data-market]').innerHTML='<optgroup label="Produkty w katalogu">'+MARKETS.filter(code=>hasCatalog.has(code)||code==='PL').map(opt).join('')+'</optgroup><optgroup label="Bezpośrednie wyszukiwanie w sklepach">'+MARKETS.filter(code=>!hasCatalog.has(code)&&code!=='PL').sort(byName).map(opt).join('')+'</optgroup>';
  $('[data-market]').value=s.market;
  if(document.activeElement?.closest('[data-manual]')===null)$('[data-manual] [name="currency"]').value=marketCurrency(s.market);
  host.dataset.market=s.market;
  $('[data-market-status]').textContent=rows.length?products(rows.length)+' · '+shops(counts.size)+' · '+marketCurrency(s.market)+' · ceny do 14 dni — '+rows.filter(o=>priceAge(o)!==null&&priceAge(o)<=14).length:'Wyszukiwanie bezpośrednio w sklepach';
  const fresh=lastRefresh&&rows.some(o=>o.checkedAt===lastRefresh.checkedAt);
  $('[data-catalog-date]').textContent=fresh?'Odczyt sklepów · '+lastRefresh.checkedAt.slice(0,10):marketName(s.market);
  $('[data-store]').innerHTML='<option value="all">Wszystkie sklepy</option>'+[...counts].map(([id,n])=>'<option value="'+esc(id)+'">'+esc(storeName(id))+' ('+n+')</option>').join('');
  if(storeId!=='all'&&!counts.has(storeId))storeId='all';
  $('[data-store]').value=storeId;
  $('[data-sources]').innerHTML=[...counts].map(([id,n])=>{
   const storeRows=rows.filter(o=>o.storeId===id),known=storeRows.filter(o=>o.sizes.length).length;
   const newest=storeRows.map(o=>o.checkedAt).sort().at(-1);
   return '<div><strong>'+esc(storeName(id))+'</strong><span>'+products(n)+' · do 14 dni: '+storeRows.filter(o=>priceAge(o)!==null&&priceAge(o)<=14).length+(known?' · rozmiary: '+known:'')+'</span><small>'+esc(newest?.slice(0,10)||'')+'</small></div>';
  }).join('');
 }
 async function load(manual=false){
  if(loading)return;loading=true;$('[data-refresh]').disabled=true;
  try{
   const data=path=>fetch(new URL(path,import.meta.url),{cache:'no-store',signal:AbortSignal.timeout(12000)}).then(r=>{if(!r.ok)throw Error('Catalog response');return r.json();});
   const [polish,europe,rates]=await Promise.all([
    data('./data/retail-catalog.json'),
    data('./data/retail-europe.json').catch(()=>({offers:[]})),
    data('./data/exchange-rates.json').catch(()=>null),
   ]);
   if(destroyed)return;
   base=[...polish.offers,...europe.offers,...springOffers];
   fx=rates;loaded=true;error='';
   applyCatalog(lastRefresh);
   if(project){renderMarket();renderPlan();renderOffers();}
   host.dataset.catalogReady='true';
   const update=await getRefresh({signal:AbortSignal.timeout(4000)}).catch(()=>null);
   if(destroyed)return;
   if(update?.schema==='familylook-public-refresh-1'&&Array.isArray(update.offers)){
    const rates=update.fx;
    if(rates?.source==='NBP'&&/^\d{4}-\d{2}-\d{2}$/.test(rates.effectiveDate)&&rates.effectiveDate>=(fx?.effectiveDate||'')&&rates.rates?.PLN===1&&CURRENCIES.every(code=>Number.isFinite(rates.rates[code])&&rates.rates[code]>0))fx=rates;
    lastRefresh=update;applyCatalog(update);
    if(manual)announce('Pobrano ostatnią aktualizację katalogu.');
   }else if(manual)announce('Wyświetlam ostatnie zapisane oferty.');
  }catch{if(!loaded){error='Nie udało się wczytać katalogu. Spróbuj ponownie lub dodaj własną ofertę.';loaded=true;}}
  finally{if(!destroyed){loading=false;$('[data-refresh]').disabled=false;if(project){renderMarket();renderPlan();renderOffers();renderFamily();}}}
 }
 function renderPeople(){if(!project)return;const m=person();$('.shop-persons').innerHTML=project.members.map(p=>`<button data-shop-person="${esc(p.id)}" aria-pressed="${p.id===m.id}"><strong>${esc(p.name)}</strong><small>${p.group==='adult'?'Dorosły':p.group==='infant'?'Niemowlę':'Dziecko'} · ${esc(personShoppingSize(p,plan())||'Podaj rozmiar')}</small></button>`).join('');const pref=plan().memberPreferences[m.id]||{};all('[data-pref]').forEach(e=>{if(document.activeElement!==e)e.value=pref[e.dataset.pref]??(e.dataset.pref==='clothingSize'?m.size||(m.group!=='adult'?m.heightHint:''):'');});}
 function externalQuery(){const m=person(),kind=chooseTemplate(m).kind;
  if(plan().market!=='PL')return query||marketSearchTerms(plan().market,kind,m,personShoppingSize(m,plan()));
  const role=m.group==='infant'?'niemowlęce':m.group==='child'?'dziecięce':m.shape==='male'?'męskie':m.shape==='female'?'damskie':'';return query||`${kinds[kind]||'ubrania'} ${role} ${personShoppingSize(m,plan())}`.trim();}
 function imageHTML(o,cls=''){return o.image?`<img class="${cls}" src="${esc(o.image)}" alt="${esc(o.name)}" loading="lazy" referrerpolicy="no-referrer">`:`<span class="shop-image-empty">${esc(storeName(o.storeId))}<small>Zdjęcie w sklepie ↗</small></span>`;}
 function bindImages(root=host){root.querySelectorAll('img').forEach(img=>{
  const fallback=()=>{
   const matched=img.closest('[data-detail]')?.dataset.detail;
   const o=matched&&offers.find(o=>o.id===matched);
   const index=Number(img.dataset.retry||0)+1;
   if(o?.images[index]){img.dataset.retry=index;img.src=o.images[index];return;}
   const span=document.createElement('span');span.className='shop-image-empty';span.textContent=img.closest('.ed-garment')?(categories[o?.category]||'Produkt'):'Zdjęcie w sklepie ↗';img.replaceWith(span);};
  img.onerror=fallback;if(img.complete&&!img.naturalWidth)fallback();
 });}
 function card(o){const value=convertMinor(o.price,o.currency,plan().currency,fx),age=priceAge(o),size=sizeStatus(o,currentSize(o)),favorite=plan().favorites.includes(o.id),reasons=offerReasons(o,person(),plan(),currentColor());return `<article class="shop-offer" data-offer-id="${esc(o.id)}"><button class="shop-offer-image" data-detail="${esc(o.id)}" aria-label="Zobacz ${esc(o.name)}">${imageHTML(o)}<span class="shop-store-badge">${esc(merchantLabel(o))}</span>${age>14?'<span class="shop-old-badge">Starsza cena</span>':''}</button><button data-favorite="${esc(o.id)}" class="shop-heart" aria-label="${favorite?'Usuń z ulubionych':'Zapisz w ulubionych'}: ${esc(o.name)}" aria-pressed="${favorite}">${favorite?'♥':'♡'}</button><div class="shop-offer-body"><h4><button class="shop-name-button" data-detail="${esc(o.id)}">${esc(o.name)}</button></h4><p><span class="shop-color-dot" style="background:${COLORS[o.colorFamily]}"></span>${esc(o.color||colorNames[o.colorFamily])}</p><div class="shop-offer-price"><strong>${money(moneyMinor(o.price),o.currency)}</strong>${o.currency!==plan().currency&&value!==null?`<small>≈ ${money(value,plan().currency)}</small>`:''}</div><div class="shop-offer-meta"><span>${size==='listed'?'Rozmiar '+esc(currentSize(o))+' podany':size==='mismatch'?'Brak wskazanego rozmiaru w źródle':currentSize(o)?'Rozmiar '+esc(currentSize(o))+' do sprawdzenia':'Podaj rozmiar'}</span><span>${age===0?'Cena z dzisiaj':age===null?'Data ceny nieznana':'Cena: '+new Date(o.checkedAt).toLocaleDateString('pl-PL')}</span></div>${reasons.length?`<div class="shop-match-tags">${reasons.map(r=>`<span>${r}</span>`).join('')}</div>`:''}<div class="shop-card-actions"><button data-add-offer="${esc(o.id)}">${replaceId?'Wybierz zamiennik':'Dodaj do zestawu'} +</button><button data-compare="${esc(o.id)}" aria-pressed="${compareIds.includes(o.id)}" aria-label="Porównaj ${esc(o.name)}">⇄</button></div>${!replaceId&&person().group==='adult'&&styleSlot(o)&&o.market===plan().market&&o.image?`<button class="ed-link" data-seed="${esc(o.id)}">Dobierz resztę →</button>`:''}</div></article>`;}
 let season=currentSeason(),variant=0,preview=false,suggestions=[],activeEdit=0,editOptions={},editContext='';
 const buildEdits=options=>generateEdits(project,person(),offers,fx,Date.now(),{...options,season,variant});
 function findPieces(input){
  const root=$('.ed-results'),s=plan(),m=person();
  if(!input.value.trim()){root.replaceChildren();return;}
  const matches=searchOffers(offers,{query:input.value,market:s.market,person:m,hasPhoto:true,fx,currency:s.currency})
   .filter(o=>styleSlot(o)&&fitsSeason(o,styleSlot(o),season)&&(!s.storeIds.length||s.storeIds.includes(o.storeId))&&(s.allowOlderPrices||(priceAge(o)??99)<=14))
   .sort((a,b)=>a.price-b.price);
  root.innerHTML=matches.slice(0,12).map(o=>`<button data-seed="${esc(o.id)}">${imageHTML(o)}${esc(o.name)} · ${esc(merchantLabel(o))} · ${money(moneyMinor(o.price),o.currency)}</button>`).join('')||'<p>Brak wyników w wybranych sklepach i zakresie dat.</p>';
  bindImages(root);
 }
 function garment(r){
  return `<div class="ed-garment ${r.slot}"><button data-detail="${esc(r.offer.id)}">${imageHTML(r.offer)}<b>${esc(merchantLabel(r.offer))}</b><span>${esc(r.offer.name)}</span><b>${money(moneyMinor(r.offer.price),r.offer.currency)}</b><small>${r.offer.checkedAt.slice(0,10)}</small></button>
   <button data-swap="${r.slot}" aria-label="Zmień — ${esc(r.offer.name)}">Zmień ↻</button></div>`;
 }
 function drawEdits(){
  const root=$('.edition');
  root.hidden=tab!=='book';$('[data-more]').setAttribute('aria-expanded',String(host.dataset.more==='yes'));
  if(root.hidden)return;
  const m=person(),s=plan();
  const context=m.id+'|'+s.market;
  if(editContext!==context){editContext=context;editOptions={};activeEdit=0;}
  suggestions=buildEdits(editOptions);
  if(activeEdit>=suggestions.length)activeEdit=0;
  const pick=suggestions[activeEdit];
  const female=m.shape==='female';
  const art=`<button data-enlarge aria-label="Powiększ stylizację"><div class="season-art ${variant?"second":""}" role="img" aria-label="${seasons[season]} · ${female?'stylizacja damska':'stylizacja męska'}" style="background-position:${season*100/3}% ${female?100:0}%"></div></button>`;
  const heading=`<div class="edit-controls">
   <div class="season-tabs">${seasons.map((name,i)=>`<button data-season="${i}" aria-pressed="${season===i}">${name}</button>`).join('')}</div>
   <div class="season-people">${project.members.filter(a=>a.group==='adult').map(a=>`<button data-shop-person="${esc(a.id)}" aria-pressed="${a.id===m.id}">${esc(a.name)} · ${a.shape==='female'?'Damskie':'Męskie'}</button>`).join('')}</div>
   </div><div class="season-choices">${[0,1].map(i=>`<button data-inspiration="${i}" aria-pressed="${i===variant}"><span class="season-art ${i?'second':''}" style="background-position:${season*100/3}% ${female?100:0}%"></span>Wariant ${i+1}</button>`).join('')}</div>
   ${m.group==='adult'?`<details class="find-base" ${editOptions.pins?"open":""}><summary>Szukaj ubrania</summary><div class="ed-search"><input type="search" data-find-piece maxlength="90" aria-label="Znajdź bazę stylizacji" placeholder="Zacznij od produktu, np. biała koszula">${editOptions.pins?'<button data-unpin>Od nowa</button>':''}</div><div class="ed-results"></div></details>`:''}`;
  if(!pick){
   root.innerHTML=heading+'<div class="no-edit">'+art+'</div><p>'+(loading?'Wczytywanie ofert…':m.group!=='adult'?'Wybierz osobę dorosłą.':'Brak zestawu w tym budżecie i filtrach.')+'</p>';
   if(!loading)root.insertAdjacentHTML('beforeend',`<div class="ed-actions"><button data-catalog-link>Otwórz katalog</button>${!s.allowOlderPrices&&m.group==='adult'?'<button data-allow-old>Uwzględnij ceny starsze niż 14 dni</button>':''}</div>`);
   return;
  }
  const check=pick.rows.filter(r=>sizeStatus(r.offer,r.size)!=='listed').length;
  root.innerHTML=heading+`<div class="ed-title"><h3>${esc(pick.name)}</h3><span>${esc(m.name)} · ${esc(marketName(s.market))}</span></div>
   <div class="atelier">
    <div>${pick.rows.filter(r=>['top','shoes'].includes(r.slot)).map(garment).join('')}</div>
    <figure>${preview&&!female?'<canvas width="376" height="977" role="img" aria-label="Poglądowa sylwetka w kolorach zestawu"></canvas>':art}<figcaption>${preview&&!female?'Wizualizacja kolorów':'Inspiracja · '+seasons[season]}${female?'':`<button data-preview>${preview?'Pokaż inspirację':'Kolory zestawu'}</button>`}</figcaption></figure>
    <div>${pick.rows.filter(r=>['outer','bottom'].includes(r.slot)).reverse().map(garment).join('')}</div>
   </div><div class="ed-note" role="status"></div>
   <div class="ed-summary"><strong>Lista z dostawą · ${money(pick.totals.total,s.currency)}</strong><span>Pozostaje ${money(pick.totals.remaining,s.currency)}</span></div>
   <small>${[pick.missing.length?'Poza zestawem — '+pick.missing.map(k=>categories[k].toLowerCase()).join(', '):'',check?'Rozmiary do sprawdzenia · '+check:'',pick.totals.groups.some(g=>g.shippingEstimated)?'Dostawa szacowana':'',pick.rows.some(r=>priceAge(r.offer)>14)?'Starsze ceny':''].filter(Boolean).join(' · ')}</small>
   <div class="ed-actions"><button class="shop-primary" data-accept-edit="${esc(pick.key)}" ${pick.add.length?'':'disabled'}>${pick.add.length?'Dodaj · +'+money(pick.delta,s.currency):'Na liście'}</button>
   ${suggestions.length>1?`<button data-rotate-edit>Inny zestaw ${activeEdit+1}/${suggestions.length} ↻</button>`:''}</div>`;
  const canvas=root.querySelector("canvas");
  if(canvas)dress(canvas,pick.rows);
  bindImages(root);
 }
 let look=0,piece=0;
 function openBook(){
  tab='book';replaceId=null;page=1;
  const man=project.members.find(p=>p.group==='adult'&&p.shape==='male');
  const adult=man||project.members.find(p=>p.group==='adult');
  if(adult&&person().group!=='adult'){selectedId=adult.id;onSelect(selectedId);renderPeople();}
  renderOffers();
 }
 function drawBook(){
  const m=person(),market=plan().market;
  if(m.shape==='female'&&m.group==='adult'){
   book.hidden=true;
   $('[data-results-count]').textContent='Podobne produkty · '+seasons[season];
   const list=searchOffers(offers,{market,person:m,hasPhoto:true}).filter(o=>styleSlot(o)&&fitsSeason(o,styleSlot(o),season)&&(!plan().storeIds.length||plan().storeIds.includes(o.storeId))&&(plan().allowOlderPrices||(priceAge(o)??99)<=14));
   $('.shop-offers').innerHTML=list.sort((a,b)=>Number(b.category==='top')-Number(a.category==='top')).slice(0,12).map(card).join('');
   return;
  }
  const item=parts(look)[piece];
  const list=similar(offers,m,market,item,currentSize);
  const el=$('.lb-board');
  el.innerHTML=board(look,piece,m,market,personShoppingSize(m,plan(),item[2])||'');
  $('[data-results-count]').textContent=item[0]+' · '+(list.length?'Podobne oferty':'Brak podobnych ofert w katalogu');
  $('.shop-offers').innerHTML=list.map(card).join('');
  if(!list.length)el.querySelector('details').open=true;
 }
 let swipe=null;
 const book=$('.lb-board');
 book.addEventListener('touchstart',e=>{swipe=e.target.closest('.lb-stage')?e.touches[0]:null;},{passive:true});
 book.addEventListener('touchend',e=>{
  if(!swipe)return;
  const dx=e.changedTouches[0].clientX-swipe.clientX,dy=e.changedTouches[0].clientY-swipe.clientY;
  swipe=null;
  if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*2)book.querySelector('[data-slide="'+(dx<0?1:-1)+'"]').click();
 },{passive:true});
 function visitBook(){
  if(!project||!(location.hash==='#lookbook'||(host.id==='shopping'&&['','#home'].includes(location.hash))))return;
  openBook();
 }
 window.addEventListener('hashchange',visitBook);
 function renderOffers(){if(!project)return;
  if(host.dataset.mode!==tab){
   host.dataset.mode=tab;host.dataset.more='no';
   $('.shop-settings').hidden=true;$('[data-settings]').setAttribute('aria-expanded','false');
  }
  $('.shop-search-tools').before($('.shop-persons'));
  if(tab==='book')$('.prefs-slot').before($('.shop-persons'));
  const m=person();$('.shop-search-tools').hidden=!['catalog','favorites'].includes(tab);book.hidden=tab!=='book';$('.shop-offers').hidden=!['catalog','favorites','book'].includes(tab);$('.shop-pages').hidden=!['catalog','favorites'].includes(tab);$('.shop-family-board').hidden=tab!=='family';$('.shop-comparison').hidden=tab!=='compare';all('[data-view]').forEach(b=>{b.setAttribute('aria-selected',String(b.dataset.view===tab));b.tabIndex=b.dataset.view===tab?0:-1;});$('[data-favorite-count]').textContent=plan().favorites.length;$('[data-compare-count]').textContent=compareIds.length;
  $('[data-store-links]').innerHTML=storesForMarket(plan().market).map(s=>`<a href="${esc(shopSearchURL(s.id,externalQuery(),plan().market))}" target="_blank" rel="noopener noreferrer">${esc(s.name)}${s.search?'':' · otwórz sklep'} ↗</a>`).join('');
  let list=searchOffers(offers,{query,person:m,market:tab==='favorites'?undefined:plan().market,category,kind,storeId,color,maxPrice:moneyMinor(maxPrice),currency:plan().currency,fx,confirmedSize:onlySize,sizeFor:o=>personShoppingSize(m,plan(),o.category),favorites:tab==='favorites'?plan().favorites:null});
  if($('[data-recent-only]').checked)list=list.filter(o=>priceAge(o)!==null&&priceAge(o)<=14);
  const chosen=chooseTemplate(m),price=o=>convertMinor(o.price,o.currency,plan().currency,fx)??Infinity;
  if(sort==='price'||sort==='price-desc')list.sort((a,b)=>(price(a)-price(b))*(sort==='price-desc'?-1:1));else if(sort==='fresh')list.sort((a,b)=>Date.parse(b.checkedAt)-Date.parse(a.checkedAt));else list.sort((a,b)=>offerReasons(b,m,plan(),currentColor()).length-offerReasons(a,m,plan(),currentColor()).length||(b.garmentKind===chosen.kind)-(a.garmentKind===chosen.kind)||price(a)-price(b));
  page=Math.min(page,Math.max(1,Math.ceil(list.length/perPage)));$('[data-results-count]').textContent=tab==='family'?'Zestaw · '+count(project.members.length,'osoba','osoby','osób'):tab==='compare'?'Porównanie produktów':`${count(list.length,'oferta','oferty','ofert')} · ${m.name}`;$('[data-message]').textContent=error||message;
  const emptyMarket=tab==='catalog'&&!marketOffers().some(o=>o.availability!=='out');
  if(['catalog','favorites'].includes(tab))$('.shop-offers').innerHTML=list.length?list.slice((page-1)*perPage,page*perPage).map(card).join(''):`<div class="shop-empty"><h4>${loading?'Ładowanie ofert…':tab==='favorites'?'Brak zapisanych produktów dla tej osoby':emptyMarket?'Szukaj bezpośrednio w sklepach':'Brak ofert dla tych filtrów'}</h4><p>${tab==='favorites'?'Zapisz wybrane produkty ikoną serca.':emptyMarket?'Wybierz sklep na tym rynku lub dodaj link do produktu.':'Zmień filtry lub sprawdź wyszukiwarkę sklepu.'}</p>${emptyMarket?'<button class="shop-refresh" data-open-stores>Otwórz listę sklepów</button>':'<button class="shop-refresh" data-reset-filters>Wyczyść filtry</button>'}</div>`;
  $('[data-page]').textContent=`${page} / ${Math.max(1,Math.ceil(list.length/perPage))}`;$('[data-prev]').disabled=page<=1;$('[data-next]').disabled=page>=Math.ceil(list.length/perPage);all('[data-cat]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cat===category)));$('[data-filter-count]').textContent=[storeId!=='all',color!=='all',kind!=='all',!!maxPrice,onlySize].filter(Boolean).length||'';
  drawEdits();if(tab==='book')drawBook();if(tab==='family')renderFamily();if(tab==='compare')renderComparison();bindImages();
 }
 function addOffer(o){if(!o)return;const m=person(),existing=plan().items.find(i=>i.id===replaceId);const slot=existing?.slot||(['shoes','outer','extra'].includes(o.category)?o.category:plan().scope==='main'?'main':o.category==='bottom'?'bottom':['dress','set','romper','jumpsuit'].includes(o.garmentKind)?'main':'top');const i={id:existing?.id||uid(),memberId:existing?.memberId||m.id,slot,offer:structuredClone(o),size:existing?.size||personShoppingSize(m,plan(),o.category),quantity:existing?.quantity||1,owned:false,purchased:false,locked:false};if(existing)plan().items=plan().items.map(x=>x.id===i.id?i:x);else{if(plan().items.length>=72){announce('Maksymalnie 72 pozycje na liście.');return;}plan().items.push(i);}replaceId=null;emit();announce(`Dodano: ${m.name} · ${o.name}`);renderOffers();return i;}
 function renderFamily(){if(!project)return;const s=plan(),t=shoppingTotals(project,s,fx);$('.shop-family-board').innerHTML=project.members.map(m=>{const rows=s.items.filter(i=>i.memberId===m.id),subtotal=t.people.find(p=>p.memberId===m.id);return `<section class="shop-look-person"><header><div><h3>${esc(m.name)}</h3><span>${esc(personShoppingSize(m,s)||'Rozmiar do ustalenia')}</span></div><strong>${money(subtotal.subtotal,s.currency)}</strong></header><div class="shop-look-products">${rows.map(i=>`<article><button data-detail="${esc(i.offer.id)}" class="shop-look-image">${imageHTML(i.offer)}</button><div><span>${esc(SLOTS[i.slot])}${i.owned?' · własna szafa':''}</span><strong>${esc(i.offer.name)}</strong><small>${esc(merchantLabel(i.offer))} · ${esc(i.size||'Rozmiar do sprawdzenia')}</small><b>${money(i.owned?0:(convertMinor(i.offer.price,i.offer.currency,s.currency,fx)??NaN)*i.quantity,s.currency)}</b>${!i.owned?action('data-replace',i.id,'Zamiennik','shop-text-button'):''}</div></article>`).join('')||'<p>Brak wybranych produktów.</p>'}</div>${t.missing.filter(n=>n.memberId===m.id).length?`<button data-shop-person="${esc(m.id)}" class="shop-refresh">Uzupełnij zestaw →</button>`:''}</section>`;}).join('');bindImages($('.shop-family-board'));}
 function renderComparison(){const rows=compareIds.map(id=>offers.find(o=>o.id===id)).filter(Boolean);$('.shop-comparison').innerHTML=rows.length?`<div class="shop-compare-grid">${rows.map(o=>`<article><button class="shop-compare-image" data-detail="${esc(o.id)}">${imageHTML(o)}</button><h3>${esc(o.name)}</h3><dl><dt>Sklep</dt><dd>${esc(merchantLabel(o))}</dd><dt>Cena</dt><dd>${money(moneyMinor(o.price),o.currency)}</dd><dt>Kolor</dt><dd>${esc(o.color)}</dd><dt>Rozmiary w źródle</dt><dd>${esc(o.sizes.join(', ')||'Do sprawdzenia w sklepie')}</dd><dt>Data ceny</dt><dd>${esc(o.checkedAt.slice(0,10))}</dd></dl>${action('data-add-offer',o.id,'Dodaj do zestawu','shop-primary')}${action('data-compare',o.id,'Usuń','shop-text-button')}</article>`).join('')}</div>`:'<div class="shop-empty"><h4>Porównaj do 4 produktów</h4><p>Wybierz ⇄ na kartach produktów.</p></div>';bindImages($('.shop-comparison'));}
 function renderVariants(){const root=$('.shop-variants');root.hidden=!variants.length;root.innerHTML=variants.length?`<div class="shop-subheading"><h3>Propozycje zestawu</h3><button class="shop-text-button" data-hide-variants>Zamknij</button></div><div class="shop-variant-grid">${variants.map(v=>`<article><h4>${esc(v.name)}</h4><div class="shop-variant-photos">${v.plan.items.filter(i=>!i.owned).slice(0,6).map(i=>imageHTML(i.offer)).join('')}</div><strong>${money(v.totals.total,plan().currency)}</strong><p>${shops(v.totals.groups.length)} · ${products(v.plan.items.length)}<br>${v.totals.missing.length?'Brakuje '+v.totals.missing.length+' elementów':v.totals.overBudget?'Ponad budżet o '+money(-v.totals.remaining,plan().currency):'Wstępnie w budżecie'}${v.duplicate?'<br>Te same produkty co w innej propozycji':''}</p><button data-apply-variant="${v.id}" class="shop-primary">Wybierz zestaw</button></article>`).join('')}</div>`:'';bindImages(root);}
 function renderPlan(){if(!project)return;const restore=saveFocus(),s=plan(),t=shoppingTotals(project,s,fx);
  for(const [sel,key] of [['[data-budget]','budget'],['[data-reserve]','shippingReserve'],['[data-currency]','currency'],['[data-scope]','scope'],['[data-occasion]','occasion'],['[data-max-stores]','maxStores']])if(document.activeElement!==$(sel))$(sel).value=s[key];all('[data-include]').forEach(e=>e.checked=s[e.dataset.include]);$('[data-unknown-sizes]').checked=s.allowUnknownSizes;$('[data-older-prices]').checked=s.allowOlderPrices;
  const stores=[...new Set(marketOffers().filter(o=>o.availability!=='out').map(o=>o.storeId))];$('[data-allowed-stores]').innerHTML=stores.map(id=>`<label class="shop-checkbox"><input type="checkbox" data-allowed-store="${esc(id)}" ${!s.storeIds.length||s.storeIds.includes(id)?'checked':''}> ${esc(storeName(id))}</label>`).join('');
  $('[data-plan-value]').textContent=money(t.total,s.currency)+' / '+money(t.budget,s.currency);$('[data-plan-count]').textContent=products(s.items.length);$('[data-compact-total]').textContent=money(t.total,s.currency);$('[data-compact-count]').textContent=`${products(s.items.length)} · limit ${money(t.budget,s.currency)}`;$('[data-compact-total]').classList.toggle('over',t.overBudget);host.dataset.planItems=s.items.length;host.dataset.totalMinor=t.total;host.dataset.overBudget=t.overBudget;const ratio=t.budget?t.total/t.budget:t.total?1:0;$('.shop-budget-meter').setAttribute('aria-valuenow',Math.min(100,Math.round(ratio*100)));$('.shop-budget-meter span').style.width=Math.min(100,ratio*100)+'%';$('.shop-budget-meter').classList.toggle('over',t.overBudget);
  $('[data-budget-status]').textContent=!s.items.length?'Dodaj produkty do zestawu':t.unknown.length?'Wycena niepełna — brak kursu walut':t.overBudget?'Ponad budżet o '+money(-t.remaining,s.currency):t.missing.length?`Brakujące elementy: ${t.missing.length}`:t.unavailable.length?'Na liście są niedostępne produkty':'Wstępnie w budżecie';$('[data-budget-status]').className='shop-budget-status '+(t.overBudget?'over':'');
  $('.shop-totals').innerHTML=`<div><span>Produkty</span><b>${money(t.subtotal,s.currency)}</b></div><div><span>Dostawa${t.shippingEstimated?' · rezerwa':''}</span><b>${money(t.shipping,s.currency)}</b></div><div class="shop-total"><span>Razem</span><strong>${money(t.total,s.currency)}</strong></div><div><span>${t.remaining<0?'Przekroczenie':'Pozostaje'}</span><b>${money(Math.abs(t.remaining),s.currency)}</b></div>`;
  $('.shop-coverage').innerHTML=project.members.map(m=>{const p=t.people.find(p=>p.memberId===m.id),missing=t.missing.filter(n=>n.memberId===m.id);return `<button data-look-person="${esc(m.id)}" class="${missing.length?'':'done'}"><strong>${esc(m.name)}</strong><b>${money(p.subtotal,s.currency)}</b><small>${p.overCap?'Ponad limit osoby':missing.length?'Brak: '+missing.length:'Wybrano elementy'}</small></button>`;}).join('');
  const row=i=>`<article class="shop-cart-item" data-item="${esc(i.id)}"><div class="shop-cart-item-top"><strong>${esc(project.members.find(m=>m.id===i.memberId)?.name)} · ${SLOTS[i.slot]}</strong><button data-remove="${esc(i.id)}" aria-label="Usuń ${esc(i.offer.name)}">×</button></div><div class="shop-cart-product">${imageHTML(i.offer)}<a class="shop-cart-name" ${i.offer.url?`href="${esc(i.offer.url)}" target="_blank" rel="noopener noreferrer"`:''}>${esc(i.offer.name)}${i.offer.url?' ↗':''}</a></div><div class="shop-item-fields"><label>Rozmiar<input data-item-size="${esc(i.id)}" value="${esc(i.size)}" maxlength="20" placeholder="Sprawdź w sklepie"></label><label>Ilość<input type="number" data-item-qty="${esc(i.id)}" value="${i.quantity}" min="1" max="10"></label><strong>${money(i.owned?0:(convertMinor(i.offer.price,i.offer.currency,s.currency,fx)??NaN)*i.quantity,s.currency)}</strong></div><div class="shop-item-actions"><label><input type="checkbox" data-owned="${esc(i.id)}" ${i.offer.source==='wardrobe'?'disabled':''} ${i.owned?'checked':''}> Mam w szafie</label><label><input type="checkbox" data-purchased="${esc(i.id)}" ${i.purchased?'checked':''}> Kupione</label><button data-lock="${esc(i.id)}" aria-pressed="${i.locked}">${i.locked?'Zachowaj ✓':'Zachowaj'}</button>${!i.owned?action('data-replace',i.id,'Zamiennik'):''}</div></article>`;
  $('.shop-cart').innerHTML=t.groups.map(g=>`<section class="shop-store-group"><h4>${esc(merchantLabel(g))}<span>${money(g.subtotal,s.currency)}</span></h4>${g.items.map(row).join('')}</section>`).join('')+t.unknown.map(row).join('');$('.shop-owned').innerHTML=t.owned.length?'<h4>Z własnej szafy</h4>'+t.owned.map(row).join(''):'';
  $('[data-shipping]').innerHTML=t.groups.map(g=>`<label>${esc(merchantLabel(g))} (${s.currency})<input data-shipping-store="${esc(g.key)}" inputmode="decimal" value="${s.shipping[g.key]?g.shipping/100:''}" placeholder="Rezerwa: ${s.shippingReserve}" maxlength="12"></label>`).join('');
  $('[data-fx]').textContent=fx?'Przeliczenia NBP: '+fx.effectiveDate+'. Kurs płatności może się różnić.':'Przeliczenia walut niedostępne.';
  $('[data-warning]').textContent=[s.items.some(i=>!i.owned&&i.offer.market!==s.market)?'Część pozycji pochodzi z innego kraju. Sprawdź dostawę.':'',t.sizeWarnings.length?`Rozmiary do potwierdzenia: ${t.sizeWarnings.length}.`:'',t.stale.length?`Ceny do ponownego sprawdzenia: ${t.stale.length}.`:'',t.people.some(p=>p.overCap)?'Przekroczono limit osoby.':'',t.unavailable.length?'Na liście są niedostępne oferty.':'',t.missing.length?'Budżet obejmuje dodane pozycje.':'',s.scope==='complete'?'Buty niemowlęce dobierasz ręcznie.':''].filter(Boolean).join(' ');
  $('[data-saved-count]').textContent=s.savedLooks.length+' / 6';$('[data-saved-looks]').innerHTML=s.savedLooks.map(l=>`<div><strong>${esc(l.name)}</strong><span>${products(l.items.length)}</span>${action('data-load-look',l.id,'Otwórz','shop-text-button')}${action('data-delete-look',l.id,'Usuń','shop-text-button')}</div>`).join('');bindImages($('.shop-plan'));restore();
 }
 function openDetail(id){const o=offers.find(o=>o.id===id)||plan().items.find(i=>i.offer.id===id)?.offer;if(!o)return;detailId=id;const size=currentSize(o);$('[data-detail-content]').innerHTML=`<button class="shop-modal-close" data-close-detail aria-label="Zamknij szczegóły">×</button><div class="shop-detail-grid"><div><div class="shop-detail-main">${imageHTML(o)}</div><div class="shop-thumbnails">${o.images.map((image,i)=>`<button data-photo="${i}" aria-label="Zdjęcie ${i+1}"><img src="${esc(image)}" alt="" loading="lazy"></button>`).join('')}</div></div><div><span class="eyebrow dark">${esc(merchantLabel(o))}</span><h3>${esc(o.name)}</h3><p>${esc(o.color)}${o.ageNote?' · '+esc(o.ageNote):''}</p><strong class="shop-detail-price">${money(moneyMinor(o.price),o.currency)}</strong><p>Cena: ${new Date(o.checkedAt).toLocaleDateString('pl-PL')}</p><p>${o.sizes.length?'Rozmiary podane w źródle: '+esc(o.sizes.join(', ')):'Dostępne rozmiary sprawdź w sklepie.'}</p><label>Rozmiar dla ${esc(person().name)}<input data-detail-size value="${esc(size)}" maxlength="20" list="shop-detail-sizes"></label><datalist id="shop-detail-sizes">${o.sizes.map(s=>`<option value="${esc(s)}">`).join('')}</datalist><p class="shop-detail-size-note">${sizeStatus(o,size)==='listed'?'Rozmiar widoczny podczas sprawdzania oferty.':'Rozmiar wymaga potwierdzenia w sklepie.'}</p><button data-detail-add="${esc(o.id)}" class="shop-primary">Dodaj do zestawu</button><a href="${esc(o.url)}" target="_blank" rel="noopener noreferrer" class="shop-merchant-link">Otwórz produkt w sklepie ↗</a>${o.sourcePage?`<a href="${esc(o.sourcePage)}" target="_blank" rel="noopener noreferrer" class="shop-source-link">Źródło ceny ↗</a>`:''}</div></div>`;$('.shop-detail').showModal();bindImages($('.shop-detail'));}
 function resetFilters(){$('[data-recent-only]').checked=false;query='';category='all';kind='all';storeId='all';color='all';maxPrice='';onlySize=false;page=1;$('[data-query]').value='';$('[data-kind]').value='all';$('[data-store]').value='all';$('[data-color]').value='all';$('[data-max]').value='';$('[data-size-filter]').checked=false;renderOffers();}
 function generate(applyStrategy){const local=marketOffers();if(!local.some(o=>o.availability!=='out')){announce('Brak zapisanych ofert na tym rynku. Otwórz sklep i dodaj produkt z linku.');tab='catalog';renderOffers();$('.shop-direct').open=true;return;}if(!plan().allowOlderPrices&&!local.some(o=>o.availability!=='out'&&(priceAge(o)??99)<=14)){
  announce('Na tym rynku zapisane ceny mają ponad 14 dni. Możesz dopuścić je w preferencjach doboru.');return;
 }variants=shoppingVariants(project,plan(),local,fx,{colorFor:currentColor});if(applyStrategy){const v=variants.find(v=>v.id===applyStrategy);project.shopping=v.plan;emit(true);announce(v.totals.missing.length?`Dobór niepełny. Brakuje ${v.totals.missing.length} elementów — zmień ograniczenia lub dodaj produkty ręcznie.`:v.totals.overBudget?'Propozycja przekracza budżet.':'Propozycja gotowa. Rozmiary i cenę końcową potwierdź w sklepach.');}else{renderVariants();$('.shop-variants').scrollIntoView({behavior:'smooth',block:'center'});}}
 function download(content,name,type){const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);}
 const drawer=$('.plan-dialog');
 $('.prefs-slot').append($('.shop-person-preferences'));
 $('.shop-browser').insertBefore($('[data-message]'),$('.edition'));
 const handleClick=e=>{
  const b=e.target.closest('button');if(!b||!host.contains(b)||!project)return;
  if(b.hasAttribute('data-catalog-link')){$('[data-view="catalog"]').click();return;}
  if(b.hasAttribute('data-allow-old')){$('[data-older-prices]').click();return;}
  if(b.hasAttribute('data-enlarge')){
   const zoom=$('.art-dialog');
   zoom.querySelector('.zoom-image').replaceChildren(b.querySelector('.season-art').cloneNode(true));
   zoom.showModal();return;
  }
  if(b.hasAttribute('data-close-art')){$('.art-dialog').close();return;}
  if(b.hasAttribute('data-open-plan')){drawer.showModal();drawer.scrollTop=0;return;}
  if(b.hasAttribute('data-close-plan')){drawer.close();return;}
  if(b.hasAttribute('data-settings')){
   const panel=$('.shop-settings');panel.hidden=!panel.hidden;
   $('[data-settings]').setAttribute('aria-expanded',String(!panel.hidden));return;
  }
  if(b.hasAttribute('data-more')){
   const expanded=host.dataset.more!=='yes';
   host.dataset.more=expanded?'yes':'no';
   b.setAttribute('aria-expanded',String(expanded));
   if(expanded)(book.hidden?$('.shop-result-meta'):book).scrollIntoView({block:'start'});
   return;
  }
  if(b.hasAttribute('data-inspiration')){
   variant=Number(b.dataset.inspiration);activeEdit=0;editOptions={};preview=false;drawEdits();return;
  }
  if(b.hasAttribute('data-season')){
   season=Number(b.dataset.season);activeEdit=0;editOptions={};preview=false;piece=0;renderOffers();return;
  }
  if(b.hasAttribute('data-preview')){preview=!preview;drawEdits();return;}
  if(b.dataset.seed||b.hasAttribute('data-unpin')){
   const o=offers.find(o=>o.id===b.dataset.seed);
   editContext=person().id+'|'+plan().market;
   editOptions=o?{pins:{[styleSlot(o)]:o.id}}:{};
   activeEdit=0;tab='book';replaceId=null;renderOffers();
   $('.shop-view-tabs').scrollIntoView({block:'start'});return;
  }
  if(b.dataset.swap){
   const rows=suggestions[activeEdit].rows,slot=b.dataset.swap;
   const pins=Object.fromEntries(rows.filter(r=>r.slot!==slot).map(r=>[r.slot,r.offer.id]));
   const old=rows.find(r=>r.slot===slot).offer.id;
   const opts={pins,required:[slot],omit:suggestions[activeEdit].missing,exclude:[...(editOptions.exclude||[]),old]};
   if(!buildEdits(opts).length){
    opts.exclude=[old];
    if(!buildEdits(opts).length){$('.ed-note').textContent='Brak zamiennika w tym budżecie i filtrach.';return;}
   }
   editOptions=opts;activeEdit=0;drawEdits();return;
  }
  if(b.hasAttribute('data-rotate-edit')){
   activeEdit=(activeEdit+1)%suggestions.length;drawEdits();return;
  }
  if(b.dataset.acceptEdit){
   const pick=buildEdits(editOptions).find(p=>p.key===b.dataset.acceptEdit);
   if(!pick||!pick.add.length){drawEdits();return;}
   plan().items.push(...pick.add.map(r=>({...r,id:uid(),offer:structuredClone(r.offer),locked:true,purchased:false,owned:false})));
   emit();announce('Dodano do listy · '+person().name+' · '+pick.add.length);return;
  }
  if(b.dataset.view==='book'){openBook();host.querySelector(".shop-tools").scrollIntoView({block:'start'});return;}
  if(b.dataset.piece||b.dataset.slide){
   if(b.dataset.slide){look=(look+Number(b.dataset.slide)+4)%4;piece=0;}
   else piece=Number(b.dataset.piece);
   const selector=b.dataset.slide?'[data-slide="'+b.dataset.slide+'"]':(b.closest('.lb-stage')?'.lb-stage ':'.lb-list ')+'[data-piece="'+piece+'"]';
   renderOffers();book.querySelector(selector)?.focus({preventScroll:true});return;
  }
  if(b.hasAttribute('data-refresh')){load(true);return;}
  if(b.hasAttribute('data-open-stores')){$('.shop-direct').open=true;$('.shop-direct').scrollIntoView({block:'center',behavior:'smooth'});return;}
  if(b.dataset.shopPerson){selectedId=b.dataset.shopPerson;replaceId=null;page=1;if(tab!=='book')tab='catalog';onSelect(selectedId);renderPeople();renderOffers();return;}
  if(b.dataset.lookPerson){tab='family';renderOffers();return;}
  if(b.dataset.view){tab=b.dataset.view;page=1;renderOffers();host.querySelector(".shop-tools").scrollIntoView({block:'start'});return;}
  if(b.hasAttribute('data-cat')){category=b.dataset.cat;kind='all';$('[data-kind]').value='all';page=1;renderOffers();return;}
  if(b.hasAttribute('data-reset-filters')){resetFilters();return;}
  if(b.hasAttribute('data-prev')||b.hasAttribute('data-next')){page+=b.hasAttribute('data-next')?1:-1;renderOffers();$('.shop-search-tools').scrollIntoView({behavior:'smooth',block:'start'});return;}
  if(b.dataset.favorite){const id=b.dataset.favorite,s=plan();s.favorites=s.favorites.includes(id)?s.favorites.filter(x=>x!==id):[...s.favorites,id].slice(-300);emit(true);renderOffers();return;}
  if(b.dataset.compare){const id=b.dataset.compare;if(compareIds.includes(id))compareIds=compareIds.filter(x=>x!==id);else if(compareIds.length<4)compareIds.push(id);else announce('Możesz porównać maksymalnie 4 produkty.');renderOffers();return;}
  if(b.dataset.detail){openDetail(b.dataset.detail);return;}
  if(b.hasAttribute('data-close-detail')){$('.shop-detail').close();return;}
  if(b.hasAttribute('data-photo')){const o=offers.find(o=>o.id===detailId)||plan().items.find(i=>i.offer.id===detailId)?.offer,img=$('.shop-detail-main img');if(o?.images[Number(b.dataset.photo)]&&img)img.src=o.images[Number(b.dataset.photo)];return;}
  if(b.dataset.detailAdd){const o=offers.find(o=>o.id===b.dataset.detailAdd)||plan().items.find(i=>i.offer.id===b.dataset.detailAdd)?.offer,size=$('[data-detail-size]').value;const i=addOffer(o);if(i){i.size=size;emit(true);}$('.shop-detail').close();return;}
  if(b.dataset.addOffer){addOffer(offers.find(o=>o.id===b.dataset.addOffer));return;}
  if(b.dataset.remove){plan().items=plan().items.filter(i=>i.id!==b.dataset.remove);emit();return;}
  if(b.dataset.lock){const i=plan().items.find(i=>i.id===b.dataset.lock);if(i){i.locked=!i.locked;emit();}return;}
  if(b.dataset.replace){drawer.close();const i=plan().items.find(i=>i.id===b.dataset.replace);if(!i)return;replaceId=i.id;selectedId=i.memberId;onSelect(selectedId);tab='catalog';resetFilters();category=['shoes','outer','extra','bottom','top'].includes(i.slot)?i.slot:i.offer.category;page=1;announce('Zamiennik dla: '+i.offer.name);renderPeople();renderOffers();$('.shop-search-tools').scrollIntoView({behavior:'smooth',block:'center'});return;}
  if(b.hasAttribute('data-generate')){drawer.close();generate();return;}
  if(b.dataset.auto){drawer.close();generate(b.dataset.auto);return;}
  if(b.hasAttribute('data-hide-variants')){variants=[];renderVariants();return;}
  if(b.dataset.applyVariant){const v=variants.find(v=>v.id===b.dataset.applyVariant);if(v){project.shopping={...plan(),items:structuredClone(v.plan.items)};variants=[];tab='family';emit();renderOffers();announce('Zastosowano zestaw: '+v.name);}return;}
  if(b.hasAttribute('data-save-look')){if(!plan().items.length){announce('Najpierw dodaj produkty do zestawu.');return;}if(plan().savedLooks.length>=6){announce('Zapisano 6 zestawów. Usuń jeden, żeby zapisać kolejny.');return;}plan().savedLooks.push({id:uid(),name:'Zestaw '+(plan().savedLooks.length+1)+' · '+new Date().toLocaleDateString('pl-PL'),createdAt:new Date().toISOString(),items:structuredClone(plan().items),market:plan().market,scope:plan().scope,includeOuterwear:plan().includeOuterwear,includeAccessories:plan().includeAccessories});emit(true);announce('Zestaw zapisany w projekcie.');return;}
  if(b.dataset.loadLook){const l=plan().savedLooks.find(l=>l.id===b.dataset.loadLook);if(l){Object.assign(plan(),{items:structuredClone(l.items),market:l.market,storeIds:[],scope:l.scope,includeOuterwear:l.includeOuterwear,includeAccessories:l.includeAccessories});project.shopping=normalizeShopping(plan(),project.members);project.shopping=synchronizeShoppingOffers(plan(),offers).plan;tab='family';emit();renderMarket();renderOffers();}return;}
  if(b.dataset.deleteLook){plan().savedLooks=plan().savedLooks.filter(l=>l.id!==b.dataset.deleteLook);emit(true);return;}
  if(b.hasAttribute('data-clear')){plan().items=[];plan().shipping={};emit();announce('Lista zakupów wyczyszczona.');return;}
  if(b.hasAttribute('data-csv')){download(shoppingCSV(project,plan(),fx),'familylook-lista-zakupow.csv','text/csv;charset=utf-8');return;}
  if(b.hasAttribute('data-report')){const w=window.open('','_blank');if(!w){announce('Przeglądarka zablokowała okno. Użyj CSV.');return;}w.document.write(shoppingReport(project,plan(),fx));w.document.close();}
 };host.addEventListener('click',handleClick);
 const handleInput=e=>{if(!project)return;const input=e.target;if(input.hasAttribute('data-find-piece')){findPieces(input);return;}if(input.hasAttribute('data-query')){query=input.value;page=1;clearTimeout(searchTimer);searchTimer=setTimeout(renderOffers,130);return;}if(input.hasAttribute('data-max')){maxPrice=input.value;page=1;renderOffers();return;}const s=plan();if(!s)return;
  if(input.hasAttribute('data-budget')||input.hasAttribute('data-reserve')){const value=moneyMinor(input.value);if(value!==null){s[input.hasAttribute('data-budget')?'budget':'shippingReserve']=value/100;emit();}return;}
  if(input.dataset.pref){const key=input.dataset.pref,pref=s.memberPreferences[person().id]||{};if(key==='cap'){const value=moneyMinor(input.value);if(value!==null)pref.cap=value/100;else if(!input.value.trim())delete pref.cap;else return;}else pref[key]=input.value.slice(0,20);s.memberPreferences[person().id]=pref;emit();renderPeople();renderOffers();return;}
  if(input.dataset.itemSize||input.dataset.itemQty){const i=s.items.find(i=>i.id===(input.dataset.itemSize||input.dataset.itemQty));if(i){if(input.dataset.itemSize)i.size=input.value.slice(0,20);else i.quantity=Math.min(10,Math.max(1,Math.round(Number(input.value)||1)));emit();}return;}
  if(input.dataset.shippingStore){const value=moneyMinor(input.value),id=input.dataset.shippingStore;if(value!==null)s.shipping[id]={amount:value/100,currency:s.currency};else if(!input.value.trim())delete s.shipping[id];else return;emit();}
 };host.addEventListener('input',handleInput);
 const handleChange=e=>{const input=e.target;if(!project)return;let filter=true;if(input.hasAttribute('data-sort'))sort=input.value;else if(input.hasAttribute('data-store'))storeId=input.value;else if(input.hasAttribute('data-color'))color=input.value;else if(input.hasAttribute('data-kind'))kind=input.value;else if(input.hasAttribute('data-size-filter'))onlySize=input.checked;else filter=false;if(filter){page=1;renderOffers();return;}const s=plan();
  if(input.hasAttribute('data-recent-only')){page=1;renderOffers();return;}
  if(input.hasAttribute('data-market')){
   s.market=input.value;s.storeIds=[];storeId='all';replaceId=null;variants=[];if(tab!=='book')tab='catalog';page=1;announce('');
   emit(true);renderMarket();renderOffers();renderVariants();return;
  }
  if(input.hasAttribute('data-currency')){const target=input.value,b=convertMinor(s.budget,s.currency,target,fx),r=convertMinor(s.shippingReserve,s.currency,target,fx);if(b===null||r===null){announce('Brak kursu walut.');renderPlan();return;}for(const pref of Object.values(s.memberPreferences)){if(pref.cap!==undefined)pref.cap=convertMinor(pref.cap,s.currency,target,fx)/100;}s.budget=b/100;s.shippingReserve=r/100;s.currency=target;emit();renderOffers();return;}
  if(input.hasAttribute('data-scope'))s.scope=input.value;else if(input.dataset.include)s[input.dataset.include]=input.checked;else if(input.hasAttribute('data-occasion'))s.occasion=input.value;else if(input.hasAttribute('data-max-stores'))s.maxStores=Number(input.value);else if(input.hasAttribute('data-unknown-sizes'))s.allowUnknownSizes=input.checked;else if(input.hasAttribute('data-older-prices'))s.allowOlderPrices=input.checked;
  else if(input.dataset.allowedStore){const checked=all('[data-allowed-store]').filter(e=>e.checked).map(e=>e.dataset.allowedStore);if(!checked.length){announce('Wybierz przynajmniej jeden sklep.');renderPlan();return;}s.storeIds=checked.length===[...new Set(marketOffers().filter(o=>o.availability!=='out').map(o=>o.storeId))].length?[]:checked;}
  else if(input.dataset.owned||input.dataset.purchased){const i=s.items.find(i=>i.id===(input.dataset.owned||input.dataset.purchased));if(i)i[input.dataset.owned?'owned':'purchased']=input.checked;}
  else if(input.hasAttribute('data-budget')||input.hasAttribute('data-reserve')){if(moneyMinor(input.value)===null){announce('Wpisz poprawną kwotę z maksymalnie dwoma miejscami po przecinku.');input.value=s[input.hasAttribute('data-budget')?'budget':'shippingReserve'];}return;}else return;emit();
 };host.addEventListener('change',handleChange);
 const handleKey=e=>{if(!e.target.matches('[data-view]')||!['ArrowRight','ArrowLeft'].includes(e.key))return;e.preventDefault();const buttons=all('[data-view]'),index=buttons.indexOf(e.target),next=buttons[(index+(e.key==='ArrowRight'?1:buttons.length-1))%buttons.length];next.click();next.focus();};host.addEventListener('keydown',handleKey);
 $('[data-manual]').onsubmit=e=>{e.preventDefault();if(plan().items.length>=72){announce('Maksymalnie 72 pozycje.');return;}const d=new FormData(e.target),m=person(),owned=d.get('owned')==='on',value=moneyMinor(d.get('price')),slot=String(d.get('slot'));if(value===null){announce('Wpisz poprawną cenę.');return;}const o=normalizeOffer({id:uid(),name:String(d.get('name')),url:String(d.get('url')||''),image:String(d.get('image')||''),price:owned?0:value/100,market:plan().market,currency:String(d.get('currency')),audience:m.group==='adult'?m.shape==='male'?'man':m.shape==='female'?'woman':'adult':m.group,category:slot==='main'?chooseTemplate(m).kind==='pants'?'bottom':chooseTemplate(m).kind==='dress'?'onepiece':'top':slot,garmentKind:slot==='main'?chooseTemplate(m).kind:slot==='bottom'?'pants':slot,source:owned?'wardrobe':'manual',checkedAt:new Date().toISOString()});if(!o){announce('Podaj publiczny link HTTPS i poprawną cenę.');return;}plan().items.push({id:uid(),memberId:m.id,slot,offer:o,size:String(d.get('size')||personShoppingSize(m,plan(),o.category)).slice(0,20),quantity:1,owned,purchased:false,locked:owned});emit();announce('Dodano własną pozycję.');e.target.reset();};
 drawer.addEventListener('click',e=>{if(e.target===drawer)drawer.close();});load();
 return {update(next,id){const first=!project,changed=project!==next;project=next;project.shopping=normalizeShopping(project.shopping,project.members);if(project.members.some(m=>m.id===id))selectedId=id;else if(!project.members.some(m=>m.id===selectedId))selectedId=project.members[0].id;if(changed){variants=[];renderMarket();}renderPeople();renderPlan();renderVariants();if(loaded)renderOffers();if(first)visitBook();},destroy(){window.removeEventListener('hashchange',visitBook);destroyed=true;clearTimeout(searchTimer);drawer.close();host.removeEventListener('click',handleClick);host.removeEventListener('input',handleInput);host.removeEventListener('change',handleChange);host.removeEventListener('keydown',handleKey);$('.shop-detail')?.close();project=null;host.replaceChildren();}};
}

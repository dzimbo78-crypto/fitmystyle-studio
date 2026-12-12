import test from 'node:test';
import assert from 'node:assert/strict';
import {looks,parts,board,similar} from '../site/lookbook.mjs';

const man={name:'Adam',group:'adult',shape:'male'};
test('Each outfit has accessible hotspots and a store search for each piece',()=>{
 assert.equal(looks.length,4);
 for(const i of looks.keys()){
  for(const j of parts(i).keys()){
   const html=board(i,j,man,'PL','M');
   assert.equal(html.match(/class="lb-pin"/g).length,parts(i).length);
   assert.equal(html.match(/aria-pressed="true"/g).length,2);
   assert.ok(html.includes(encodeURIComponent(parts(i)[j][0])));
  }
 }
});
test('Similar jeans respect market, size, audience, stock and category',()=>{
 const o={name:'Jeansy',category:'bottom',market:'PL',audience:'man',image:'x',sizes:['M'],colorFamily:'navy'};
 const rows=[o,...[{sizes:['S']},{market:'DE'},{audience:'woman'},{availability:'out'},{category:'top'}].map(x=>({...o,...x}))];
 assert.deepEqual(similar(rows,man,'PL',parts(0)[1],()=> 'M'),[o]);
 assert.deepEqual(similar(rows,man,'PL',parts(0)[3],()=> 'M'),[]);
});

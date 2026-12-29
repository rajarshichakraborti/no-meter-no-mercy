import assert from 'node:assert/strict';
import fs from 'node:fs';
import {roadbook,sampleRoad} from '../js/roadbook.mjs';
import {start,step,guide} from '../js/lite-sim.mjs';
import {makeChallenge,readChallenge,result} from '../js/challenge.mjs';
const load=n=>JSON.parse(fs.readFileSync(new URL('../a/'+n,import.meta.url)));
const alpine=load('lite-road.json'),city=load('kolkata-road.json');
assert.equal(alpine.x.length,alpine.y.length);assert.equal(city.x.length,city.k.length);
assert.equal(city.geo.length,8);assert.ok(city.length>1350&&city.length<1500);
const simple=roadbook(s=>s<100?{x:s,z:0,y:100}:{x:100,z:s-100,y:100},0,200);
assert.equal(simple.bends[0].side,'right');assert.equal(simple.at(50).heading,'E');assert.ok(simple.at(200).left===0);
for(const mode of ['race','reverse','city']){
 const data=mode==='city'?city:alpine;
 const g=start(mode,data),book=roadbook(s=>sampleRoad(data,s),g.origin,g.end,{city:g.city,places:data.places||[]});
 assert.ok(book.samples.length>50);assert.ok(Number.isFinite(book.ascent));assert.ok(Number.isFinite(book.descent));
 for(let s=g.origin;s<g.end;s+=13){const n=book.at(s);assert.ok(n.line);assert.ok(n.detail);assert.ok(n.left>=0);assert.ok(Number.isFinite(n.p.y))}
 for(let i=0;i<60*240&&!g.finished;i++)step(g,guide(g),1/60);
 assert.ok(g.finished,mode);assert.ok(g.time<240);
 const link=makeChallenge(mode,g.time,'https://example.invalid/lite.html');
 const search=new URL(link).search;const t=readChallenge(search,['race','reverse','city']);assert.ok(result(t,mode,g.time).tied);
 if(mode==='city')assert.equal(readChallenge(search),null,'city challenge cannot boot in 3D menu');
 console.log(mode,'completed',g.time.toFixed(2),'s ·',book.bends.length,'bends');
}

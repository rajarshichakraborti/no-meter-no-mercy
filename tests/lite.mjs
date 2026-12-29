import assert from 'node:assert/strict';
import fs from 'node:fs';
import {start,step,guide} from '../js/lite-sim.mjs';
import {makeChallenge,readChallenge,result} from '../js/challenge.mjs';
const road=JSON.parse(fs.readFileSync(new URL('../a/lite-road.json',import.meta.url)));
for(const mode of ['race','reverse']){
 const g=start(mode,road);for(let i=0;i<60*240&&!g.finished;i++)step(g,guide(g),1/60);
 assert(g.finished,mode+' did not finish');assert(g.time>10&&g.time<240);assert(g.place>=1&&g.place<=4);
 const link=makeChallenge(mode,g.time,'https://example.invalid/lite.html');
 const t=readChallenge(new URL(link).search);assert(result(t,mode,g.time).tied);
 console.log(mode, 'finished',g.time.toFixed(2),'seconds',g.place+'/4');
}

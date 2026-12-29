import assert from 'node:assert/strict';
import {makeChallenge,readChallenge,result,format} from '../js/challenge.mjs';
const base='https://example.test/no-meter/';
for(const mode of ['race','reverse']){
 const url=new URL(makeChallenge(mode,123.456,base));
 assert.equal(url.searchParams.get('src'),'share');
 const target=readChallenge(url.search);
 assert.deepEqual(target,{mode,tenths:1235});
 assert.deepEqual(result(target,mode,120),{diff:-35,won:true,tied:false});
 assert.deepEqual(result(target,mode,123.5),{diff:0,won:false,tied:true});
 assert.deepEqual(result(target,mode,125),{diff:15,won:false,tied:false});
 assert.equal(result(target,mode==='race'?'reverse':'race',123.5),null);
}
for(const bad of ['?challenge=race.01','?challenge=race.49','?challenge=race.18001','?challenge=show.500','?challenge=race.123&challenge=reverse.999','?challenge=race.100<script>','?challenge=race.-100'])assert.equal(readChallenge(bad),null);
assert.equal(makeChallenge('race',NaN,base),null);
assert.equal(format(1200),'2:00.0');assert.equal(format(615),'1:01.5');assert.equal(format(12),'0:01.2');
console.log('Challenge round-trip, result comparison, malformed inputs and time format passed');

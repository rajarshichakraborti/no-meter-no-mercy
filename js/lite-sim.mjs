import {Car,drive,think,jostle,kick,hurt,reach} from './sim.js';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function course(data){
 const s=data.step, sample=(a,x)=>{let p=clamp(x/s,0,a.length-1.001),i=p|0;return a[i]+(a[i+1]-a[i])*(p-i)};
 return {k:x=>sample(data.k,x),g:x=>(sample(data.y,x+2)-sample(data.y,x))/2,rail:x=>data.rails.find(([a,b])=>x>=a&&x<=b)?.[2]||0};
}
export function start(mode,data){
 const reverse=mode==='reverse',city=mode==='city',origin=city?0:reverse?2662:52,end=city?data.length:origin+(reverse?650:900);
 const player=new Car({s:origin,l:0,seed:1,skill:1});
 const rivals=[new Car({s:origin+3,l:-2,seed:2,skill:.89,lane:-.25}),new Car({s:origin+3,l:2,seed:6,skill:.94,lane:.25}),new Car({s:origin+8,l:0,seed:9,skill:.87,lane:0})];
 return {mode,reverse,city,origin,end,road:course(data),player,rivals,cars:[player,...rivals],time:0,finished:false,events:[],place:4};
}
export function step(g,input,dt){
 if(g.finished)return;g.time+=dt;g.events=[];
 const ev=(type,c)=>{if(c===g.player)g.events.push(type)};
 const leader=Math.max(...g.cars.map(c=>c.s));
 for(const c of g.cars){if(c.done)continue;const i=c===g.player?input:think(c,g.cars,dt,g.road,g.reverse,leader,g.time);drive(c,i,dt,g.road,g.reverse,ev);if(c.s>=g.end){c.done=g.time;if(c===g.player){g.finished=true;g.place=1+g.rivals.filter(r=>r.done||r.s>=g.end).length}}}
 jostle(g.cars.filter(c=>!c.done),ev);
 if(input.kick)kick(g.player,g.cars,input.kick===2?0:input.kick,g.reverse,ev);
 if(input.throw&&g.player.ccd<=0){g.player.ccd=1.25;const target=g.rivals.find(c=>!c.done&&c.s>g.player.s&&c.s-g.player.s<35&&Math.abs(c.l-g.player.l)<1.7);if(target){hurt(target,Math.sign(target.l-g.player.l)||1,1.4,g.reverse,ev,g.player);g.events.push('hit')}}
 if(!g.finished)g.place=1+g.rivals.filter(r=>r.s>g.player.s).length;
}
export function guide(g){return think(g.player,g.cars,1/60,g.road,g.reverse,Math.max(...g.cars.map(c=>c.s)),g.time)}

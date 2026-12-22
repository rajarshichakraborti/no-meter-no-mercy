// driving model, kept free of graphics so it can be tested on its own
export const HALF=3.9;
const clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,k)=>a+(b-a)*k;
export class Car{constructor(o){Object.assign(this,{s:0,l:0,v:0,psi:0,st:0,lean:0,lv:0,boost:.35,tipT:0,down:0,slip:0,dist:0,air:0,lane:0,seed:Math.random()*99,done:0,kv:0,hurt:0,kt:9,ks:1,kcd:0,ccd:0},o)}}
// input: steer -1..1 (right is +), gas, brake, drift, boost
export function drive(c,i,dt,R,rev,ev){
 const K=R.k(c.s),grade=R.g(c.s),off=Math.abs(c.l)>HALF-.45;c.st=mix(c.st,i.steer,1-Math.exp(-dt*(rev?7:8.5)));
 const grip=(rev?10.2:13.2)*(i.drift?1.22:1)*(off?.72:1),V=Math.max(c.v,1),boosting=i.boost&&c.boost>0&&!rev&&!c.down;
 let turn=c.st*Math.min(rev?1.25:1.55,(rev?9.4:14.5)/V)*Math.min(1,c.v/4);turn+=K*c.v*(rev?.92:.74);const lim=grip/V;turn=clamp(turn,-lim,lim);
 if(c.down>0){c.down=Math.max(0,c.down-dt);turn=K*c.v;c.v=mix(c.v,3,1-Math.exp(-dt*2.4));c.psi=mix(c.psi,0,1-Math.exp(-dt*3))}
 const ds=c.v*Math.cos(c.psi)/(1-clamp(K*c.l,-.4,.4));c.psi+=(turn-K*ds)*dt;
 if(rev){if(!c.down)c.psi+=c.psi*1.15*(c.v/13)*dt;if(Math.abs(c.psi)>.92&&!c.down){c.down=1.5;ev('spin',c)}}
 else{c.psi=clamp(c.psi,-.75,.75);if(Math.abs(c.st)<.08)c.psi*=Math.exp(-dt*2.2)}
 c.l+=(c.v*Math.sin(c.psi)+c.kv)*dt;c.kv*=Math.exp(-dt*3.4);c.kt+=dt;c.kcd=Math.max(0,c.kcd-dt);c.ccd=Math.max(0,c.ccd-dt);c.hurt=Math.max(0,c.hurt-dt*.16);c.s+=ds*dt;c.dist+=c.v*dt*(rev?-1:1);
 // speed
 const vm=(rev?20:boosting?35:27)*(off?.55:1)*(c.top||1);let a=i.gas?(boosting?10.5:rev?5:6.6)*(1-c.v/vm):-1.1;if(c.v>vm)a=-(c.v-vm)*1.4;if(i.brake)a=-11;a-=grade*9.8*.55;if(i.drift)a-=1.6;if(c.down)a=Math.min(a,0);c.v=clamp(c.v+a*dt,0,36.5);
 if(boosting)c.boost=Math.max(0,c.boost-dt*.30);
 // three wheels and a high roof: hard corners lift one side
 const ay=turn*c.v,tgt=c.down?0:-Math.sign(ay)*clamp((Math.abs(ay)-8.0)/5.2,0,1)*(rev?.12:.36);c.lv+=((tgt-c.lean)*52-c.lv*9)*dt;c.lean+=c.lv*dt;c.slip=mix(c.slip,i.drift?Math.sign(c.st)*Math.min(.42,Math.abs(ay)*.045):0,1-Math.exp(-dt*5));
 const up=Math.abs(c.lean)>.15;if(up&&!rev){c.tipT+=dt;c.boost=Math.min(1,c.boost+dt*.24);if(c.tipT>2.6&&!c.down){c.down=.9;c.tipT=0;c.lv*=-.6;ev('flop',c)}}else{if(c.tipT>.7)ev('wheels',c,c.tipT);c.tipT=0}if(i.drift&&c.v>9&&Math.abs(c.st)>.3)c.boost=Math.min(1,c.boost+dt*.16);
 // edges: steel on the valley side, turf on the other
 const rail=R.rail(c.s);for(const sd of[-1,1]){const w=rail==sd?HALF-.05:7.1;if(c.l*sd>w){const hit=Math.max(0,c.v*Math.sin(c.psi)*sd);c.l=w*sd;c.psi=-sd*Math.min(.10,.02+hit*.02);if(hit>.7){c.v*=1-clamp(hit*.05,.02,.32);ev(rail==sd?'rail':'bump',c,hit,sd)}else c.v*=1-dt*.5}}
}
export function think(c,all,dt,R,rev,lead,t){
 const look=8+c.v*1.5;let k=0;for(let d=0;d<look;d+=5)k=Math.max(k,Math.abs(R.k(c.s+d)));const vc=Math.sqrt((rev?9:12.2)/Math.max(k,.004));const gap=lead-c.s;let want=Math.min(rev?17:26.3,vc)*c.skill;const rb=clamp(gap*.0026,-.09,.20);want*=1+rb;c.top=1+Math.max(0,rb);
 // racing line, with a wobble, and room for others
 let L=-Math.sign(R.k(c.s+c.v*1.2))*0+clamp(R.k(c.s+c.v*.8)*62,-1.9,1.9)+Math.sin(t*.5+c.seed)*(rev?1.1:.7)+c.lane;let near=null,nd=99;for(const o of all)if(o!==c){const d=o.s-c.s;if(d>1.6&&d<10+c.v*.35&&d<nd&&Math.abs(o.l-c.l)<1.9&&o.v<c.v+1.5){near=o;nd=d}}
 if(near){if(c.pass!==near){c.pass=near;c.ps=near.l>.5?-1:near.l<-.5?1:(c.l>near.l?1:-1)}L=near.l+c.ps*2.0;if(Math.abs(L)>2.95){c.ps*=-1;L=near.l+c.ps*2.0}if(nd<3.6&&Math.abs(near.l-c.l)<1.35)want=Math.min(want,Math.max(3,near.v*.97))}else c.pass=null;
 for(const o of all)if(o!==c&&Math.abs(o.s-c.s)<3.4){const q=c.l-o.l;if(Math.abs(q)<1.75)L=q>=0?Math.max(L,o.l+1.85):Math.min(L,o.l-1.85)}
 L=clamp(L,-2.9,2.9);
 const st=clamp((L-c.l)*.42-c.psi*(rev?4.6:2.6)+R.k(c.s+c.v*.25)*c.v*.30,-1,1);return{steer:st,gas:c.v<want,brake:c.v>want+2.2,drift:false,boost:!rev&&gap>14&&k<.006}}
export function jostle(cs,ev){for(let i=0;i<cs.length;i++)for(let j=0;j<i;j++){const a=cs[i],b=cs[j],ds=a.s-b.s,dl=a.l-b.l;if(Math.abs(ds)<2.55&&Math.abs(dl)<1.38){const pl=1.38-Math.abs(dl),ps=2.55-Math.abs(ds);if(pl<ps*.8){const q=(dl>=0?1:-1)*pl*.5;a.l+=q;b.l-=q;a.psi+=q*.12;b.psi-=q*.12;ev('rub',a,b)}else{const q=(ds>=0?1:-1)*ps*.5;a.s+=q;b.s-=q;const f=ds>=0?a:b,r=ds>=0?b:a,dv=r.v-f.v;if(dv>0){f.v+=dv*.55;r.v-=dv*.6;if(dv>1.5)ev('ram',r,f,dv)}}}}}

// ---- fighting. sd: +1 kicks to the right, -1 to the left, 0 picks whoever is closest
export const reach=(c,all,sd,r=2.75)=>{let b=null,bd=9;for(const o of all){if(o===c||o.done)continue;const ds=Math.abs(o.s-c.s),dl=o.l-c.l;if(ds>2.7||Math.abs(dl)>r||(sd&&Math.sign(dl)!=sd))continue;const d=ds+Math.abs(dl);if(d<bd){bd=d;b=o}}return b};
export function hurt(o,sd,pw,rev,ev,by){o.hurt+=pw;o.v*=1-.17*pw;o.kv+=sd*4.6*pw;o.lv+=sd*3.1*pw;o.psi+=sd*(rev?.20:.07)*pw;if((Math.abs(o.lean)>.22||o.hurt>2.3)&&!o.down){o.down=1.5;o.hurt=0;o.lv+=sd*2;ev('ko',o,by,sd);return true}return false}
export function kick(c,all,sd,rev,ev){if(c.kcd>0||c.down)return null;const o=reach(c,all,sd);c.ks=sd||(o?Math.sign(o.l-c.l)||1:1);c.kt=0;c.kcd=.62;if(!o)return null;c.kv-=c.ks*.8;c.boost=Math.min(1,c.boost+.10);const ko=hurt(o,c.ks,1,rev,ev,c);ev('kick',c,o,ko);return o}

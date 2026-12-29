import {start,step} from './lite-sim.mjs?v=20261229-city';
import {roadbook,sampleRoad,drawRoadbook} from './roadbook.mjs?v=20261229-city';
import {makeChallenge,readChallenge,result,format} from './challenge.mjs?v=20261229-city';
const $=id=>document.getElementById(id),canvas=$('road'),ctx=canvas.getContext('2d'),keys=new Set(),target=readChallenge(location.search,['race','reverse','city']);
let data,cityData,g,book,navAt=0,last=0,acc=0,noticeUntil=0;
const names={race:'Alpine Sprint',reverse:'Reverse',city:'Kolkata · Esplanade to Park Street'};
const held=k=>keys.has(k),targetMode=target?.mode;
if(target)$('target').textContent='Friend challenge: '+names[targetMode]+' · beat '+format(target.tenths);
const load=p=>fetch(p).then(r=>{if(!r.ok)throw Error('Route not available');return r.json()});
load('a/lite-road.json?v=20261229-nav').then(d=>{data=d;$('race').disabled=$('reverse').disabled=false;$('status').textContent='';if(targetMode&&targetMode!=='city')$(targetMode).focus()}).catch(()=>{$('status').textContent='Could not load the Alpine route. Reload to try again.'});
load('a/kolkata-road.json').then(d=>{cityData=d;$('city').disabled=false;if(targetMode==='city')$('city').focus()}).catch(()=>{$('city').textContent='Kolkata unavailable'});
function resize(){const d=Math.min(devicePixelRatio||1,1.7);canvas.width=Math.round(innerWidth*d);canvas.height=Math.round(innerHeight*d)}
addEventListener('resize',resize);resize();
function launch(mode){const selected=mode==='city'?cityData:data;if(!selected)return;g=start(mode,selected);book=roadbook(s=>sampleRoad(selected,s),g.origin,g.end,{city:g.city,places:selected.places||[]});navAt=0;$('roadbook').hidden=false;$('cityCredit').textContent=g.city?'© OpenStreetMap · OSRM':'Terrain: swisstopo';$('status').textContent='';keys.clear();acc=0;last=performance.now();document.body.classList.add('play');$('hud').hidden=$('controls').hidden=false;$('notice').textContent='CHALO!';noticeUntil=last+1200;}
$('race').onclick=()=>launch('race');$('reverse').onclick=()=>launch('reverse');$('city').onclick=()=>launch('city');
const codes=new Set(['ArrowLeft','ArrowRight','KeyA','KeyD','ArrowDown','KeyS','Space','ShiftLeft','ShiftRight','KeyQ','KeyE','KeyF']);
addEventListener('keydown',e=>{if(g&&!g.finished&&codes.has(e.code)){e.preventDefault();keys.add(e.code)}});addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());
for(const b of document.querySelectorAll('[data-key]')){const k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(k)});for(const n of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>keys.delete(k))}
function input(){return {steer:(+(held('ArrowRight')||held('KeyD')))-(+(held('ArrowLeft')||held('KeyA'))),gas:!(held('KeyS')||held('ArrowDown')),brake:held('KeyS')||held('ArrowDown'),drift:held('Space'),boost:held('ShiftLeft')||held('ShiftRight'),kick:held('KeyQ')?2:held('KeyE')?1:0,throw:held('KeyF')}}
function quad(x,y,a,b,c,d,e,f,color){ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.lineTo(c,d);ctx.lineTo(e,f);ctx.closePath();ctx.fill()}
function draw(){
 const w=canvas.width,h=canvas.height,hor=h*.43;
 const sky=ctx.createLinearGradient(0,0,0,hor);sky.addColorStop(0,'#7db6d2');sky.addColorStop(1,'#e4eacc');ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
 if(!g?.city)for(let layer=0;layer<3;layer++){ctx.fillStyle=['#7a9ba5','#617f83','#496d58'][layer];ctx.beginPath();ctx.moveTo(0,hor);for(let i=0;i<=16;i++){const x=i*w/16,y=hor-h*(.07+layer*.018+Math.abs(Math.sin(i*1.73+layer*4))*(.18-layer*.035));ctx.lineTo(x,y)}ctx.lineTo(w,hor);ctx.fill()}
 ctx.fillStyle=g?.city?'#8a7964':'#536c48';ctx.fillRect(0,hor,w,h-hor);
 if(g?.city){
   for(let i=0;i<20;i++){const bw=w/20,x=i*bw,ht=h*(.12+Math.abs(Math.sin(i*2.1))*.19);ctx.fillStyle=['#cb9f79','#d9bc91','#bb7264','#a88d69'][i%4];ctx.fillRect(x,hor-ht,bw+1,ht);ctx.fillStyle='#5c4d47';ctx.fillRect(x,hor-ht-4,bw+1,4);for(let y=hor-ht+12;y<hor-10;y+=h*.04){for(let j=0;j<3;j++)ctx.fillRect(x+3+j*bw/3,y,bw*.17,h*.018)}}
   ctx.strokeStyle='#413d3b88';ctx.lineWidth=2;for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(0,hor-h*(.16+i*.028));ctx.lineTo(w,hor-h*(.08+i*.012));ctx.stroke()}
   ctx.fillStyle='#164c40';ctx.fillRect(w*.05,hor-h*.09,w*.19,h*.06);ctx.fillStyle='#ffdf73';ctx.font='bold '+Math.min(w*.021,h*.025)+'px system-ui';ctx.fillText('কলকাতা · KOLKATA',w*.06,hor-h*.05);
 }
 const p=g?.player,base=p?.s||52,road=g?.road;
 const center=w*.5,scale=Math.min(w,h*1.2),offset=p?.l||0;let curve=0;
 const seg=[];
 for(let i=0;i<=100;i++){const z=2+i*1.8,q=2/z,yy=hor+(h-hor)*Math.pow(q,.68),rw=scale*.62*Math.pow(q,.67);curve+=(road?.k(base+z)||0)*1.8;const cx=center-offset/3.9*rw+(curve*scale*.21)*(1-q);seg.push({z,yy,rw,cx})}
 for(let i=99;i>=0;i--){const a=seg[i],b=seg[i+1],stripe=Math.floor((base+a.z)/8)%2;quad(a.cx-a.rw,a.yy,a.cx+a.rw,a.yy,b.cx+b.rw,b.yy,b.cx-b.rw,b.yy,stripe?'#434b4c':'#4a5353');for(const s of[-1,1])quad(a.cx+s*a.rw*.94,a.yy,a.cx+s*a.rw,a.yy,b.cx+s*b.rw,b.yy,b.cx+s*b.rw*.94,b.yy,stripe?'#f4d06b':'#e5e8dd');if(stripe)quad(a.cx-a.rw*.018,a.yy,a.cx+a.rw*.018,a.yy,b.cx+b.rw*.018,b.yy,b.cx-b.rw*.018,b.yy,'#d8dedb')}
 const auto=(x,y,s,body,reverse)=>{ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle='#17222a';ctx.fillRect(-27,-22,54,24);ctx.fillStyle=body;ctx.fillRect(-27,-61,54,34);ctx.fillStyle='#18252e';ctx.fillRect(-29,-68,58,13);ctx.fillRect(-21,-55,42,19);ctx.fillStyle='#eee8d6';ctx.fillRect(-25,-26,12,6);ctx.fillRect(13,-26,12,6);ctx.fillStyle='#10181e';ctx.fillRect(-25,-6,10,18);ctx.fillRect(15,-6,10,18);ctx.fillStyle='#fcd44f';ctx.fillRect(-13,-14,26,8);if(reverse){ctx.fillStyle='#fff';ctx.fillRect(-18,-33,8,7);ctx.fillRect(10,-33,8,7)}ctx.restore()};
 if(g){for(const r of [...g.rivals].sort((a,b)=>b.s-a.s)){const z=r.s-base;if(z<1||z>178)continue;const d=seg[Math.min(100,Math.max(0,Math.round((z-2)/1.8)))];auto(d.cx+r.l/3.9*d.rw,d.yy,Math.max(.12,d.rw/155),'#e4b229',g.reverse)}}
 auto(center+Math.sin((p?.psi||0))*scale*.15,h*.83,scale/285,'#f8c72b',!g?.reverse);
}
function finish(){document.body.classList.remove('play');$('controls').hidden=true;$('roadbook').hidden=true;$('notice').textContent='';$('desc').textContent=names[g.mode]+' · '+format(Math.round(g.time*10))+' · '+g.place+'/4';const r=result(target,g.mode,g.time);$('target').textContent=r?(r.tied?'Matched the friend target!':r.won?'Beat the target by '+(Math.abs(r.diff)/10).toFixed(1)+'s!':'Target was '+(r.diff/10).toFixed(1)+'s faster.'):'';$('race').textContent='Race again';$('reverse').textContent='Reverse again';$('city').textContent='Kolkata sprint';const share=document.createElement('button');share.id='share';share.textContent='Copy challenge';share.className='alt';$('share')?.remove();$('buttons').append(share);share.onclick=async()=>{const url=makeChallenge(g.mode,g.time,new URL('./lite.html',location.href).href);if(!url)return;try{await navigator.clipboard.writeText(url);$('status').textContent='Challenge copied.'}catch{const i=document.createElement('input');i.value=url;i.readOnly=true;i.setAttribute('aria-label','Challenge link');$('status').replaceChildren(i);i.focus();i.select()}}}
function frame(now){if(g&&!g.finished){acc+=Math.min(.12,(now-last)/1000);while(acc>=1/60&&!g.finished){step(g,input(),1/60);acc-=1/60;if(g.events.length){$('notice').textContent=({rail:'AREY! Guardrail!',bump:'Bachke!',flop:'Teen pahiye, boss!',wheels:'Kya baat!',spin:'Arre, sambhal!',kick:'Chal nikal!',hit:'Chappal hit!'})[g.events.at(-1)]||'Rival nearby';noticeUntil=now+900}}$('speed').textContent=Math.round(g.player.v*3.6)+' km/h';$('rank').textContent=g.place+'/4';$('time').textContent=format(g.time*10);$('remain').textContent=Math.max(0,Math.ceil(g.end-g.player.s))+'m';if(now>=navAt&&!g.finished){const n=drawRoadbook($('routeMap'),book,g.player.s);$('routeCue').textContent=n.line;$('routeDetail').textContent=n.detail+(n.local?' · '+n.local:'');navAt=now+100}if(g.finished)finish()}last=now;if(now>noticeUntil)$('notice').textContent='';draw();requestAnimationFrame(frame)}
requestAnimationFrame(frame);

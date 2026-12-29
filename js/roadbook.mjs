// North-up roadbook. Alpine XYZ values come from the game terrain/road.
// City XY comes from the original OSM/OSRM route snapshot, not a new map API.
// Course distance is game distance; terrain heights are approximate.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), headings=['E','SE','S','SW','W','NW','N','NE'];
const angle=(a,b)=>Math.atan2(b.z-a.z,b.x-a.x);
const delta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const distance=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z);
const fmt=d=>d>=1000?(d/1000).toFixed(1)+' km':Math.round(Math.max(0,d)/10)*10+' m';
export function sampleRoad(data,s){
 const p=clamp(s/data.step,0,data.x.length-1.001),i=p|0,f=p-i;
 const at=a=>a[i]+(a[i+1]-a[i])*f;
 return {x:at(data.x),z:at(data.z),y:at(data.y)};
}
export function roadbook(point,start,finish,{city=false,places=[]}={}){
 const pt=s=>point(clamp(s,start,finish)),samples=[];for(let d=start;d<finish;d+=5)samples.push({s:d,...pt(d)});samples.push({s:finish,...pt(finish)});
 const cues=[];let cluster=null;
 for(let d=start+30;d<finish-30;d+=10){
  const a=pt(d-30),b=pt(d),c=pt(d+30),turn=delta(angle(a,b),angle(b,c));
  if(Math.abs(turn)>=22*Math.PI/180){
   if(cluster&&Math.sign(turn)===Math.sign(cluster.turn)&&d-cluster.last<=25){cluster.last=d;if(Math.abs(turn)>Math.abs(cluster.turn)){cluster.d=d;cluster.turn=turn}}
   else{if(cluster)cues.push(cluster);cluster={d,turn,last:d}}
  }else if(cluster&&d-cluster.last>25){cues.push(cluster);cluster=null}
 }
 if(cluster)cues.push(cluster);
 const bends=[];for(const c of cues){const side=c.turn>0?'right':'left',kind=Math.abs(c.turn)>1.7?'Hairpin':Math.abs(c.turn)>1.0?'Sharp':'Bend';const last=bends.at(-1),b={s:c.d,side,kind,turn:c.turn};if(last&&b.s-last.s<45){if(Math.abs(b.turn)>Math.abs(last.turn))bends[bends.length-1]=b}else bends.push(b)}
 const xs=samples.map(p=>p.x),zs=samples.map(p=>p.z),ys=samples.map(p=>p.y);
 const bounds={minX:Math.min(...xs),maxX:Math.max(...xs),minZ:Math.min(...zs),maxZ:Math.max(...zs)};
 const ascent=samples.slice(1).reduce((sum,p,i)=>sum+Math.max(0,p.y-samples[i].y),0),descent=samples.slice(1).reduce((sum,p,i)=>sum+Math.max(0,samples[i].y-p.y),0);
 function at(s){
  const p=pt(s),a=pt(s-12),b=pt(s+12),heading=headings[(Math.round(angle(a,b)/(Math.PI/4))+8)%8],turn=bends.find(b=>b.s>=s-8);
  const n=places.find(p=>p.s>s+1);
  const grade=distance(a,b)>1?(b.y-a.y)/distance(a,b)*100:0;
  const left=Math.max(0,finish-s),near=turn&&turn.s-s<=250;
  return {p,heading,turn:near?turn:null,line:left<1?'Finish':near?(turn.side==='left'?'↰ ':'↱ ')+turn.kind+' '+turn.side+' · '+fmt(turn.s-s):'↑ Continue · '+heading,detail:city?(n?n.name+' · '+fmt(n.s-s):'Finish · '+fmt(left)):Math.round(p.y)+' m elevation · '+(grade>=0?'+':'')+Math.round(grade)+'% grade',local:city?(n?.native||''):'',left};
 }
 return {samples,bends,bounds,ascent,descent,city,at,start,finish};
}
export function drawRoadbook(canvas,book,s){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height,{minX,maxX,minZ,maxZ}=book.bounds,pad=11;
 const q=Math.min((w-pad*2)/Math.max(1,maxX-minX),(h-pad*2)/Math.max(1,maxZ-minZ)),project=p=>[w/2+(p.x-(minX+maxX)/2)*q,h/2+(p.z-(minZ+maxZ)/2)*q];
 c.clearRect(0,0,w,h);c.lineJoin=c.lineCap='round';c.beginPath();book.samples.forEach((p,i)=>{const [x,y]=project(p);i?c.lineTo(x,y):c.moveTo(x,y)});c.strokeStyle='#1b2f3e';c.lineWidth=8;c.stroke();c.strokeStyle='#cde7e6';c.lineWidth=3;c.stroke();
 const n=book.at(s);for(const [p,color,r] of [[book.samples[0],'#a8e1ee',3],[book.samples.at(-1),'#59e2a8',4],[n.p,'#ffd34b',5]]){const [x,y]=project(p);c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();c.strokeStyle='#14222d';c.lineWidth=1;c.stroke()}
 if(n.turn){const p=book.samples.reduce((a,b)=>Math.abs(a.s-n.turn.s)<Math.abs(b.s-n.turn.s)?a:b);const [x,y]=project(p);c.beginPath();c.arc(x,y,4,0,Math.PI*2);c.strokeStyle='#65e6ff';c.lineWidth=2;c.stroke()}
 c.fillStyle='#e1edf3';c.font='bold 11px system-ui';c.fillText('N ↑',w-23,12);return n;
}

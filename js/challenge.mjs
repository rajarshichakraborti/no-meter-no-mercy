// Share only the selected race and rounded finish time. No names or identifiers.
const modes=new Set(['race','reverse','city']);
export function makeChallenge(mode,seconds,base){
  if(!modes.has(mode)||!Number.isFinite(seconds))return null;
  const tenths=Math.round(seconds*10);
  if(tenths<50||tenths>18000)return null;
  const url=new URL(base);url.search='';url.hash='';
  url.searchParams.set('challenge',mode+'.'+tenths);
  url.searchParams.set('src','share');
  return url.href;
}
export function readChallenge(search,allowed=['race','reverse']){
  const p=new URLSearchParams(search),values=p.getAll('challenge');
  if(values.length!==1)return null;
  const m=/^(race|reverse|city)\.([1-9]\d{1,4})$/.exec(values[0]);
  if(!m||!allowed.includes(m[1]))return null;
  const tenths=Number(m[2]);
  if(tenths<50||tenths>18000)return null;
  return {mode:m[1],tenths};
}
export function result(target,mode,seconds){
  if(!target||target.mode!==mode||!Number.isFinite(seconds))return null;
  const diff=Math.round(seconds*10)-target.tenths;
  return {diff,won:diff<0,tied:diff===0};
}
export function format(tenths){
  const total=Math.max(0,Math.round(tenths));return Math.floor(total/600)+':'+((total%600)/10).toFixed(1).padStart(4,'0');
}

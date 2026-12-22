// engine putter, horn, crowd, and three original loops
export class Sound{constructor(){this.on=true;this.buf={}}
 async start(){if(this.c){this.c.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;try{const c=this.c=new C();this.master=c.createGain();this.master.gain.value=this.on?1:0;const lim=c.createDynamicsCompressor();lim.threshold.value=-10;this.master.connect(lim).connect(c.destination);this.mus=c.createGain();this.mus.gain.value=.5;this.mus.connect(this.master);
  const n=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.noise=n;
  // one firing pulse, looped at engine speed
  const len=c.sampleRate/30|0,b=c.createBuffer(1,len,c.sampleRate),e=b.getChannelData(0);for(let i=0;i<len;i++){const p=i/len;e[i]=Math.tanh((Math.exp(-p*9)*Math.sin(p*19.5)+.32*Math.exp(-p*22)*(Math.random()*2-1)+.18*Math.exp(-Math.abs(p-.5)*16)*Math.sin(p*31))*1.8)}
  const voice=(v,pan)=>{const s=c.createBufferSource();s.buffer=b;s.loop=true;const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=1500;const g=c.createGain();g.gain.value=0;const p=c.createStereoPanner?c.createStereoPanner():c.createGain();s.connect(f).connect(g).connect(p).connect(this.master);s.start();return{s,f,g,p}};this.me=voice();this.riv=[voice(),voice()];
  const loop=(t,f,q)=>{const s=c.createBufferSource();s.buffer=n;s.loop=true;const a=c.createBiquadFilter();a.type=t;a.frequency.value=f;a.Q.value=q;const g=c.createGain();g.gain.value=0;s.connect(a).connect(g).connect(this.master);s.start();return g};this.wind=loop('bandpass',700,.5);this.crowd=loop('bandpass',950,.7);this.skid=loop('bandpass',1900,3);
 }catch(e){this.c=null}}
 mute(){this.on=!this.on;if(this.c)this.master.gain.setTargetAtTime(this.on?1:0,this.c.currentTime,.05);return this.on}
 async music(n){this.want=n;if(!this.c)return;if(!this.buf[n]){try{const r=await fetch('a/'+n+'.mp3');this.buf[n]=await this.c.decodeAudioData(await r.arrayBuffer())}catch(e){return}}if(this.want!==n||this.cur===n)return;this.stopMusic();const c=this.c,s=c.createBufferSource(),g=c.createGain(),b=this.buf[n];s.buffer=b;s.loop=true;const L={m_race:30.476190,m_reverse:34.285714,m_runway:32.542381}[n],o=Math.max(.02,(b.duration-L)/2);s.loopStart=o;s.loopEnd=o+L;g.gain.value=0;g.gain.setTargetAtTime(1,c.currentTime,.4);s.connect(g).connect(this.mus);this.t0=c.currentTime+.05;s.start(this.t0,o);this.src={s,g};this.cur=n}
 stopMusic(){if(this.src){const c=this.c;this.src.g.gain.setTargetAtTime(0,c.currentTime,.25);this.src.s.stop(c.currentTime+1.4);this.src=null;this.cur=null}}
 time(){return this.c&&this.src?this.c.currentTime-this.t0:null}
 engine(v,gas,boost,riv,crowd,skid,live){if(!this.c)return;const t=this.c.currentTime,S=(p,x,k=.06)=>p.setTargetAtTime(x,t,k);S(this.me.s.playbackRate,.85+v*.105+(boost?.25:0));S(this.me.f.frequency,700+v*70+(gas?500:0)+(boost?900:0));S(this.me.g.gain,live?(gas?.30:.19):0,.1);riv.forEach((r,i)=>{const q=this.riv[i];S(q.s.playbackRate,.8+r.v*.10+i*.06);S(q.f.frequency,1300);S(q.g.gain,live?.22/(1+(r.d/7)**2):0,.1);if(q.p.pan)S(q.p.pan,Math.max(-1,Math.min(1,r.x)))});S(this.wind.gain,live?Math.min(.10,v*v*.00016):0,.2);S(this.crowd.gain,crowd*.10,.3);S(this.skid.gain,skid*.05,.05)}
 tone(f,d,g=.12,type='square',w=0,to){if(!this.c)return;const c=this.c,t=c.currentTime+w,o=c.createOscillator(),e=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);e.gain.setValueAtTime(g,t);e.gain.setTargetAtTime(0,t+d*.6,d*.16);o.connect(e).connect(this.master);o.start(t);o.stop(t+d*1.6)}
 burst(f,d,g){if(!this.c)return;const c=this.c,s=c.createBufferSource(),a=c.createBiquadFilter(),e=c.createGain();s.buffer=this.noise;a.type='bandpass';a.frequency.value=f;e.gain.value=g;e.gain.setTargetAtTime(0,c.currentTime+.01,d);s.connect(a).connect(e).connect(this.master);s.start(0,Math.random());s.stop(c.currentTime+d*6)}
 horn(){[[0,.13],[.19,.13],[.38,.34]].forEach(([w,d])=>[370,466].forEach(f=>this.tone(f,d,.07,'square',w)))}
 beep(h){this.tone(h?880:440,h?.5:.16,.12,'triangle')}
 hit(k=1){this.burst(260,.09,.5*k);this.burst(2600,.05,.22*k)}
 kick(){this.tone(120,.16,.5,'sine',0,42);this.burst(340,.07,.8);this.burst(1500,.03,.35)}
 moo(g=.6){if(!this.c)return;const c=this.c,t=c.currentTime,o=c.createOscillator(),f=c.createBiquadFilter(),e=c.createGain();o.type='sawtooth';o.frequency.setValueAtTime(105,t);o.frequency.linearRampToValueAtTime(150,t+.35);o.frequency.linearRampToValueAtTime(112,t+1.25);f.type='bandpass';f.Q.value=2.2;f.frequency.setValueAtTime(260,t);f.frequency.linearRampToValueAtTime(620,t+.45);f.frequency.linearRampToValueAtTime(320,t+1.3);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+.15);e.gain.setTargetAtTime(0,t+.95,.14);o.connect(f).connect(e).connect(this.master);o.start(t);o.stop(t+1.8)}
 slap(){this.burst(2600,.035,1.);this.burst(900,.05,.5)}
 whoosh(){this.burst(620,.09,.22)}
 good(n=0){this.tone(660*2**(n/12),.12,.09,'triangle');this.tone(990*2**(n/12),.2,.07,'triangle',.07)}
 cheer(){this.burst(1100,.5,.35)}
}

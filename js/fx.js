// the camera and lab: reflections, haze, motion blur, bloom, grade
import * as T from 'three';
const V='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const COMMON=`varying vec2 v;uniform sampler2D tC,tD;uniform mat4 iP,iV,P;uniform vec3 cam;uniform vec2 px;
vec3 vpos(vec2 u,float d){vec4 p=iP*vec4(vec3(u,d)*2.-1.,1.);return p.xyz/p.w;}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}`;
export class FX{
 constructor(r){this.r=r;this.sc=new T.Scene();this.cam=new T.OrthographicCamera(-1,1,1,-1,0,1);this.q=new T.Mesh(new T.PlaneGeometry(2,2));this.q.frustumCulled=false;this.sc.add(this.q);const m=(f,u)=>new T.ShaderMaterial({vertexShader:V,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false,toneMapped:false});const u=v=>({value:v});
  this.pV=new T.Matrix4();this.first=true;
  this.ao=m(COMMON+`uniform float time;void main(){float d=texture2D(tD,v).r;if(d>=.9999999){gl_FragColor=vec4(1.);return;}vec3 p=vpos(v,d);vec2 e=px*2.;
 vec3 r=vpos(v+vec2(e.x,0.),texture2D(tD,v+vec2(e.x,0.)).r)-p,l=p-vpos(v-vec2(e.x,0.),texture2D(tD,v-vec2(e.x,0.)).r),u=vpos(v+vec2(0.,e.y),texture2D(tD,v+vec2(0.,e.y)).r)-p,b=p-vpos(v-vec2(0.,e.y),texture2D(tD,v-vec2(0.,e.y)).r);
 vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(u.z)<abs(b.z)?u:b));float D=-p.z;float R=clamp(.42+D*.022,.42,3.2);float sr=R/D*P[1][1]*.5;sr=min(sr,.16);vec2 g=vec2(px.x/px.y,1.);float j=hash(gl_FragCoord.xy)*6.2832,o=0.;
 for(int i=0;i<14;i++){float k=(float(i)+.5)/14.;float a=j+float(i)*2.39996;vec2 q=v+vec2(cos(a),sin(a))*sr*(k*k*.85+.05)*g;vec3 w=vpos(q,texture2D(tD,q).r)-p;float m=dot(w,w);o+=max(dot(w,n)-.018*D*.12-.012,0.)/(m+.02*R)*sqrt(m)*smoothstep(R*R*1.6,R*R*.2,m)*1.15;}
 float ao=clamp(1.-o/14.*2.6,0.,1.);ao=mix(ao,1.,smoothstep(70.,190.,D));gl_FragColor=vec4(ao,D/400.,0.,1.);}`,{tC:u(null),tD:u(null),iP:u(new T.Matrix4()),iV:u(new T.Matrix4()),P:u(new T.Matrix4()),cam:u(new T.Vector3()),px:u(new T.Vector2()),time:u(0)});
  this.air=m(COMMON+`uniform sampler2D tO;uniform float aoK;uniform vec3 sun;uniform float fog,night,time,ssr;uniform vec3 hazeA,hazeB;
void main(){vec4 c=texture2D(tC,v);float d=texture2D(tD,v).r;vec3 col=min(c.rgb,vec3(40.));bool sky=d>=.9999999;vec3 p=vpos(v,d);
 float w=1.-c.a;
 if(aoK>0.&&!sky){float D=-p.z,s=0.,t=0.;for(int x=0;x<4;x++)for(int y=0;y<4;y++){vec2 q=texture2D(tO,v+(vec2(x,y)-1.5)*px*2.).rg;float k=exp(-abs(q.g*400.-D)/(.12+D*.03));s+=q.r*k;t+=k;}float ao=t>.01?s/t:1.;ao=mix(1.,ao,aoK*(1.-w*.55));float lu=dot(col,vec3(.3,.6,.1));col*=mix(vec3(ao),vec3(1.),smoothstep(3.,9.,lu));col*=mix(vec3(1.),vec3(1.06,1.,.95),1.-ao);}
 if(ssr>.5&&w>.03&&!sky){vec3 n=normalize(cross(dFdx(p),dFdy(p)));if(dot(n,p)>0.)n=-n;vec3 vd=normalize(p);vec3 up=(transpose(iV)*vec4(0.,1.,0.,0.)).xyz;n=normalize(mix(n,up,.6));vec3 r=reflect(vd,n);float j=hash(gl_FragCoord.xy+time);float t=.12+j*.12;vec3 hit=vec3(0.);float a=0.;float pt=0.;
  for(int i=0;i<26;i++){vec3 q=p+r*t;vec4 s=P*vec4(q,1.);vec2 su=s.xy/s.w*.5+.5;if(su.x<0.||su.x>1.||su.y>1.||su.y<0.||s.w<0.)break;float sd=texture2D(tD,su).r;float sz=vpos(su,sd).z;float df=sz-q.z;
   if(df>0.&&df<.35+t*.22&&sd<.9999999){float lo=pt,hi=t;for(int k=0;k<4;k++){float md=.5*(lo+hi);vec3 qq=p+r*md;vec4 ss=P*vec4(qq,1.);vec2 u2=ss.xy/ss.w*.5+.5;if(vpos(u2,texture2D(tD,u2).r).z-qq.z>0.){hi=md;su=u2;}else lo=md;}
    vec2 e=smoothstep(vec2(0.),vec2(.12,.10),su)*smoothstep(vec2(0.),vec2(.12,.04),1.-su);hit=min(texture2D(tC,su).rgb,vec3(14.));a=e.x*e.y*(1.-smoothstep(25.,60.,t));break;}
   pt=t;t*=1.27;t+=.05;}
  float fr=.06+.94*pow(1.-max(dot(-vd,n),0.),4.);col=mix(col,hit,a*clamp(w*fr*1.25,0.,.92));}
 vec3 R=normalize((iV*vec4(normalize(p),0.)).xyz);float dist=sky?12000.:length(p);float mu=clamp(dot(R,sun),-1.,1.);
 float H=95.;float y=clamp(cam.y,-40.,260.);float b0=.00050*fog*.8*exp(-(y+20.)/H*.42);float k=R.y/H;float tau=abs(k)>1e-5?b0*(1.-exp(-clamp(k*dist,-5.2,40.)))/k:b0*dist;tau=clamp(tau,0.,3.4);
 float k2=max(R.y,0.)/1700.;tau+=min(3.6e-5*fog*(k2>1e-6?(1.-exp(-k2*dist))/k2:dist),2.4);
 float Tr=exp(-tau);float g=.72;float ph=min((1.-g*g)/pow(1.+g*g-2.*g*mu,1.5),7.);vec3 hz=hazeA+ph*hazeB;
 col=col*Tr+hz*(1.-Tr);
 float an=acos(mu);col+=exp(-pow(an/.085,1.15))*vec3(1.25,.68,.30)*sqrt(Tr)*(sky?1.:.10)*(1.-night);if(sky)col+=vec3(26.,17.,9.)*smoothstep(.0118,.0092,an)*(1.-night);
 gl_FragColor=vec4(col,sky?1.:0.);}`,{tO:u(null),aoK:u(1),tC:u(null),tD:u(null),iP:u(new T.Matrix4()),iV:u(new T.Matrix4()),P:u(new T.Matrix4()),cam:u(new T.Vector3()),px:u(new T.Vector2()),sun:u(new T.Vector3()),fog:u(1),night:u(0),time:u(0),ssr:u(1),hazeA:u(new T.Vector3(.20,.262,.36)),hazeB:u(new T.Vector3(.135,.074,.032))});
  this.blur=m(COMMON+`uniform mat4 VP0,mI,m0;uniform vec3 box0,box1;uniform float amt,time,dof,focus;
void main(){float d=texture2D(tD,v).r;vec3 p=vpos(v,min(d,.9999999));vec3 w=(iV*vec4(p,1.)).xyz;vec3 l=(mI*vec4(w,1.)).xyz;vec3 w0=w;if(all(greaterThan(l,box0))&&all(lessThan(l,box1)))w0=(m0*vec4(l,1.)).xyz;
 vec4 q=VP0*vec4(w0,1.);vec2 vel=(v-(q.xy/q.w*.5+.5))*amt;float m=length(vel);if(m>.05)vel*=.05/m;float j=hash(gl_FragCoord.xy+fract(time)*61.)-.5;vec3 c=vec3(0.);float n=0.;float me=-p.z;
 for(int i=0;i<9;i++){vec2 u=v+vel*((float(i)+j)/8.-.5);float dz=-vpos(u,texture2D(tD,u).r).z;float a=dz<me-1.2&&me>3.?.25:1.;c+=texture2D(tC,u).rgb*a;n+=a;}c/=n;
 if(dof>0.){float co=clamp(abs(me-focus)/me*dof,0.,1.);if(co>.04){vec3 s=c;float t=1.;for(int i=0;i<28;i++){float r=sqrt((float(i)+.5)/28.);float a=float(i)*2.39996+j*6.28;vec2 o=vec2(cos(a),sin(a))*r*co*.016*vec2(px.y/px.x>1.?1.:px.x/px.y,1.);vec2 u=v+o;float dz=-vpos(u,texture2D(tD,u).r).z;float cs=clamp(abs(dz-focus)/dz*dof,0.,1.);float w_=dz>me-.5||cs>r*co?1.:.12;s+=min(texture2D(tC,u).rgb,vec3(14.))*w_;t+=w_;}c=s/t;}}
 gl_FragColor=vec4(c,1.);}`,{tC:u(null),tD:u(null),iP:u(new T.Matrix4()),iV:u(new T.Matrix4()),P:u(new T.Matrix4()),cam:u(new T.Vector3()),px:u(new T.Vector2()),VP0:u(new T.Matrix4()),mI:u(new T.Matrix4()),m0:u(new T.Matrix4()),box0:u(new T.Vector3()),box1:u(new T.Vector3()),amt:u(.5),time:u(0),dof:u(0),focus:u(6)});
  this.down=m(`varying vec2 v;uniform sampler2D tC;uniform vec2 px;uniform float th;void main(){vec3 c=texture2D(tC,v).rgb*.25;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,mod(float(i),2.)<.5?-1.:1.);c+=texture2D(tC,v+o*px).rgb*.125+texture2D(tC,v+o*px*2.).rgb*.0625;}if(th>0.){c=max(c-th,0.);c=c/(1.+c*.07);}gl_FragColor=vec4(c,1.);}`,{tC:u(null),px:u(new T.Vector2()),th:u(0)});
  this.up=m(`varying vec2 v;uniform sampler2D tC,tB;uniform vec2 px;uniform float k;void main(){vec3 c=vec3(0.);for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)c+=texture2D(tC,v+vec2(x,y)*px).rgb*(x==0?2.:1.)*(y==0?2.:1.);gl_FragColor=vec4(texture2D(tB,v).rgb+c/16.*k,1.);}`,{tC:u(null),tB:u(null),px:u(new T.Vector2()),k:u(1)});
  this.rays=m(`varying vec2 v;uniform sampler2D tC,tA;uniform vec2 sp;uniform float on;float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec2 d=(sp-v)/26.;float l=length(d*26.);float mx=.7;if(l>mx)d*=mx/l;vec2 u=v+d*hash(gl_FragCoord.xy);vec3 c=vec3(0.);float w=1.;for(int i=0;i<26;i++){c+=min(texture2D(tC,u).rgb,vec3(3.5))*texture2D(tA,u).a*w;w*=.955;u+=d;}gl_FragColor=vec4(c/26.*on*exp(-l*1.4),1.);}`,{tC:u(null),tA:u(null),sp:u(new T.Vector2()),on:u(0)});
  this.streak=m(`varying vec2 v;uniform sampler2D tC;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=-14;i<=14;i++){float f=float(i);c+=max(texture2D(tC,v+vec2(f*px.x*3.2,0.)).rgb-2.6,0.)*exp(-abs(f)*.2);}gl_FragColor=vec4(c*vec3(.35,.62,1.)*.05,1.);}`,{tC:u(null),px:u(new T.Vector2())});
  this.fin=m(`varying vec2 v;uniform sampler2D tC,tB,tR,tS;uniform vec2 px;uniform float time,exp_,fade,speed,bars;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 aces(vec3 c){mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c=A*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.432951)+.238081);return clamp(B*c,0.,1.);}
vec3 tap(vec2 u){return min(texture2D(tC,u).rgb,vec3(30.));}
void main(){vec2 c=v-.5;float r2=dot(c,c);vec2 ab=c*r2*(.006+speed*.010);vec3 s=vec3(tap(v+ab).r,tap(v).g,tap(v-ab).b);vec3 bl=(tap(v+vec2(px.x,0.))+tap(v-vec2(px.x,0.))+tap(v+vec2(0.,px.y))+tap(v-vec2(0.,px.y)))*.25;s=max(s+(s-bl)*.34*step(max(s.r,s.g),4.),0.);
 s+=texture2D(tB,v).rgb*.115+texture2D(tR,v).rgb*vec3(1.,.72,.45)*.55+texture2D(tS,v).rgb;s*=exp_;
 s=aces(s);float l=dot(s,vec3(.2126,.7152,.0722));s=l+(s-l)*.90;float sh=pow(1.-l,3.);s+=sh*vec3(-.004,.006,.012)+l*(1.-l)*vec3(.035,.006,-.03);s=pow(clamp(s,0.,1.),vec3(1./2.2));s=mix(s,s*s*(3.-2.*s),.34);
 vec2 q=c*2.;s*=1.-(.26*q.x*q.x*.75+.26*q.y*q.y*.6);s+=(hash(v*vec2(913.,577.)+fract(time)*7.)-.5)*.030*(1.-.5*l);s*=fade;if(abs(q.y)>1.-bars)s=vec3(0.);gl_FragColor=vec4(s,1.);}`,{tC:u(null),tB:u(null),tR:u(null),tS:u(null),px:u(new T.Vector2()),time:u(0),exp_:u(1.3),fade:u(1),speed:u(0),bars:u(0)});
  this.box={m:new T.Matrix4(),p:new T.Matrix4()};}
 size(w,h){for(const k of['main','o_','a','b','c','s','ry'])this[k]?.dispose();this.mip?.forEach(x=>x.forEach(q=>q.dispose()));const o={type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false};const R=(w,h,x={})=>new T.WebGLRenderTarget(Math.max(2,w|0),Math.max(2,h|0),{...o,...x});this.w=w;this.h=h;
  const d=new T.DepthTexture(w,h,T.UnsignedIntType);this.main=R(w,h,{depthBuffer:true,samples:this.msaa??4,depthTexture:d});this.a=R(w,h);this.o_=R(w>>1,h>>1);this.b=R(w,h);this.mip=[];let a=w>>1,b=h>>1;for(let i=0;i<6&&b>3;i++){this.mip.push([R(a,b),R(a,b)]);a>>=1;b>>=1}this.s=R(w>>2,h>>2);this.ry=R(w>>2,h>>2);this.first=true}
 pass(m,t){this.q.material=m;this.r.setRenderTarget(t);this.r.render(this.sc,this.cam)}
 render(scene,cam,o){const r=this.r;r.setRenderTarget(this.main);r.setClearColor(0,1);r.clear();r.render(scene,cam);
  const iV=cam.matrixWorld,VP=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);if(this.first){this.pV.copy(VP);this.box.p.copy(this.box.m);this.first=false}
  for(const m of[this.ao,this.air,this.blur]){const u=m.uniforms;u.tD.value=this.main.depthTexture;u.iP.value.copy(cam.projectionMatrixInverse);u.iV.value.copy(iV);u.P.value.copy(cam.projectionMatrix);u.cam.value.copy(cam.position);u.px.value.set(1/this.w,1/this.h);u.time.value=o.t%10}
  let u=this.air.uniforms;if(this.aoOn!==false)this.pass(this.ao,this.o_);u.tO.value=this.o_.texture;u.aoK.value=this.aoOn===false?0:1;u.tC.value=this.main.texture;u.sun.value.copy(o.sun);u.fog.value=o.fog;u.night.value=o.night;this.pass(this.air,this.a);
  u=this.blur.uniforms;u.tC.value=this.a.texture;u.VP0.value.copy(this.pV);u.amt.value=o.blur;u.dof.value=o.dof||0;u.focus.value=o.focus||6;u.mI.value.copy(this.box.m).invert();u.m0.value.copy(this.box.p);u.box0.value.set(-.95,-.1,-1.6);u.box1.value.set(.95,2.1,1.7);this.pass(this.blur,this.b);
  let src=this.b;this.mip.forEach(([m],i)=>{const d=this.down.uniforms;d.tC.value=src.texture;d.px.value.set(1/src.width,1/src.height);d.th.value=i==0?.9:0;this.pass(this.down,m);src=m});
  let up=this.mip[this.mip.length-1][0];for(let i=this.mip.length-2;i>=0;i--){const p=this.up.uniforms;p.tC.value=up.texture;p.tB.value=this.mip[i][0].texture;p.px.value.set(1/up.width,1/up.height);p.k.value=1.;this.pass(this.up,this.mip[i][1]);up=this.mip[i][1]}
  const sp=o.sun.clone().multiplyScalar(5000).add(cam.position).project(cam),f=cam.getWorldDirection(new T.Vector3()).dot(o.sun);u=this.rays.uniforms;u.tC.value=this.mip[1]?.[0].texture||this.b.texture;u.tA.value=this.a.texture;u.sp.value.set(sp.x*.5+.5,sp.y*.5+.5);u.on.value=Math.max(0,f)**2*(1-o.night)*1.;this.pass(this.rays,this.ry);
  u=this.streak.uniforms;u.tC.value=this.mip[1][0].texture;u.px.value.set(4/this.w,4/this.h);this.pass(this.streak,this.s);
  u=this.fin.uniforms;u.tC.value=this.b.texture;u.tB.value=up.texture;u.tR.value=this.ry.texture;u.tS.value=this.s.texture;u.px.value.set(1/this.w,1/this.h);u.time.value=o.t%10;u.exp_.value=o.exp;u.fade.value=o.fade;u.speed.value=o.speed||0;u.bars.value=o.bars||0;this.pass(this.fin,null);
  this.pV.copy(VP);this.box.p.copy(this.box.m)}
}

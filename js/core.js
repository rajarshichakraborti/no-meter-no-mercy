// loading, unpacking and shared shader pieces
import * as T from 'three';
export const O=[3000,2100,-1450];                       // everything is stored relative to this point
export const clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,k)=>a+(b-a)*k,smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export const damp=(a,b,l,dt)=>mix(a,b,1-Math.exp(-l*dt));
let seed=7;export const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
export const raw=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer};
export const f32=s=>new Float32Array(raw(s));
const L=new T.TextureLoader();
export const tex=(f,o={})=>new Promise((ok,no)=>L.load('a/'+f,t=>{t.anisotropy=o.an??8;if(o.srgb)t.colorSpace=T.SRGBColorSpace;if(o.rep!==false)t.wrapS=t.wrapT=T.RepeatWrapping;ok(t)},undefined,()=>no(new Error('Could not load '+f))));
export const unpack=g=>{const n=g.n,q=new Uint16Array(raw(g.p)),P=new Float32Array(n*3),uq=new Uint16Array(raw(g.u)),U=new Float32Array(n*2),b=new T.BufferGeometry();
 for(let i=0;i<n;i++){for(let k=0;k<3;k++)P[i*3+k]=g.lo[k]+q[i*4+k]/65535*g.sc;for(let k=0;k<2;k++)U[i*2+k]=g.ulo[k]+uq[i*2+k]/65535*g.usc}
 b.setAttribute('position',new T.BufferAttribute(P,3));b.setAttribute('normal',new T.BufferAttribute(new Int8Array(raw(g.nr)),4,true));b.setAttribute('uv',new T.BufferAttribute(U,2));b.setIndex(new T.BufferAttribute(g.i32?new Uint32Array(raw(g.i)):new Uint16Array(raw(g.i)),1));return b};
// uniforms every lit surface shares: baked sunlight, time, camera
export const U={uLight:{value:null},uBox:{value:new T.Vector4()},uT:{value:0},uNoise:{value:null},uSun:{value:new T.Vector3()},uSunC:{value:new T.Color()},uAmb:{value:new T.Color()},uAmbD:{value:new T.Color()},uShadowR:{value:44},uFocus:{value:new T.Vector3()},uNight:{value:0},uNear:{value:new T.Vector2(0,0)}};
export const GL=`
uniform sampler2D uLight,uNoise;uniform vec4 uBox;uniform vec3 uSun,uSunC,uFocus;uniform float uT,uShadowR,uNight;varying vec3 vW;
vec4 baked(vec3 p){vec2 u=(p.xz-uBox.xy)/uBox.zw;vec2 e=step(vec2(0.),u)*step(u,vec2(1.));vec4 b=texture2D(uLight,vec2(u.x,1.-u.y));return mix(vec4(1.),b,e.x*e.y);}
float bakedSun(vec3 p){vec4 b=baked(p);float nearby=1.-smoothstep(uShadowR*.72,uShadowR*.95,distance(p.xz,uFocus.xz));return mix(b.r,b.b,nearby);}
float n1(vec2 p){return texture2D(uNoise,p/256.).r;}
float fb(vec2 p){return (n1(p)*.5+n1(p*2.03+17.)*.25+n1(p*4.1+31.)*.125+n1(p*8.3+7.)*.0625)/.9375;}
`;
// patch a standard material: world position, baked sun shadow, ground occlusion, then its own code
export const lit=(m,{v='',vh='',map='',rough='',norm='',out='',alpha='',head='',uni={},occ=false,trans=0,near=0}={})=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,uni);
 s.vertexShader='varying vec3 vW;uniform float uT;\n'+vh+'\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+v).replace('#include <project_vertex>',`vec4 wp_=vec4(transformed,1.);
#ifdef USE_INSTANCING
wp_=instanceMatrix*wp_;
#endif
vW=(modelMatrix*wp_).xyz;
#include <project_vertex>`);
 let f=GL+head+'\n'+s.fragmentShader;f=f.replace('#include <map_fragment>','#include <map_fragment>\n'+map).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+rough).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+norm);
 f=f.replace('#include <lights_fragment_begin>',T.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );','getDirectionalLightInfo( directionalLight, directLight );\ndirectLight.color*=bakedSun(vW);'));
 if(occ)f=f.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nfloat oc_=mix(baked(vW).g,1.,.15);reflectedLight.indirectDiffuse*=oc_;reflectedLight.indirectSpecular*=oc_;');
 if(trans)f=f.replace('#include <opaque_fragment>',`{vec3 V_=normalize(cameraPosition-vW);float tr=pow(max(dot(-V_,uSun),0.),5.)*1.1+.22;outgoingLight+=diffuseColor.rgb*uSunC*tr*bakedSun(vW)*${trans.toFixed(2)};}
#include <opaque_fragment>`);
 if(near)f=f.replace('void main() {','uniform vec2 uNear;void main() {if(uNear.y>0.){float q_=smoothstep(uNear.x,uNear.y,distance(vW,cameraPosition));if(q_<.999&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>=q_)discard;}');
 if(out)f=f.replace('#include <opaque_fragment>',out);
 s.fragmentShader=f;m.userData.shader=s};m.customProgramCacheKey=()=>[v,vh,map,rough,norm,out,head,occ,trans,near].join('|');return m};
export const noiseTex=()=>{const n=256,a=new Uint8Array(n*n*4),g=new Float32Array(n*n);for(let i=0;i<g.length;i++)g[i]=rnd();for(let i=0;i<g.length;i++){a[i*4]=g[i]*255;a[i*4+1]=rnd()*255;a[i*4+2]=rnd()*255;a[i*4+3]=255}const t=new T.DataTexture(a,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t};

// light added on top of the picture, leaving the reflection mask alone
export const GLOW={transparent:true,depthWrite:false,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor};

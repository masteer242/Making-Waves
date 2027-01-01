/* Making Waves: the sea.
   The same wave sums run on the processor (for the physics) and on the graphics card (for the picture), so what you see is what you hit.
   Wakes are a real 2D wave-equation solver that travels with you. */
const MAPS=3600,MN=1024,mapH=new Float32Array(MN*MN).fill(-26),mapE=new Float32Array(MN*MN).fill(1);
/* bilinear read of a map grid, matching the texture unit on the card */
function mapAt(A,x,z){const u=clamp((x/MAPS+.5)*MN-.5,0,MN-1.001),v=clamp((z/MAPS+.5)*MN-.5,0,MN-1.001),i=u|0,j=v|0,a=u-i,b=v-j,o=j*MN+i;return(A[o]*(1-a)+A[o+1]*a)*(1-b)+(A[o+MN]*(1-a)+A[o+MN+1]*a)*b;}
let openSea=0; // 1 = endless ocean (Rogue Wave)
const H=(x,z)=>openSea?-40:mapAt(mapH,x,z);
/* [direction, wavelength, height] */
const WV=[[.35,78,.40],[1.15,46,.27],[-.4,29,.17],[.85,17.5,.095],[2.1,10.5,.05],[-1.2,6.2,.026]].map(([a,l,h])=>{const k=TAU/l;return{x:Math.sin(a)*k,z:Math.cos(a)*k,w:Math.sqrt(9.81*k),h};});
/* the whirlpool: a real dip in the sea, the same on the processor and the card */
const WH={x:640,z:860,r:26,d:5.5};
const whirl=(x,z)=>{if(openSea)return 0;const q=((x-WH.x)**2+(z-WH.z)**2)/(WH.r*WH.r);return q>16?0:WH.d/(1+q*q*.6+q);};
const seaS={amp:1,t:0,rz:-1e6,rh:0};
const seaEnergy=(x,z)=>{if(openSea)return 1;const d=clamp(-mapAt(mapH,x,z)/7,0,1);return(d*d*(3-2*d)*.95+.05)*mapAt(mapE,x,z);};
function eta(x,z){const t=seaS.t;let s=0;for(const w of WV){const f=.5+.5*Math.sin(w.x*x+w.z*z-w.w*t);s+=w.h*(2*f*f-.75);}s*=seaS.amp*seaEnergy(x,z);if(seaS.rh){const d=z-seaS.rz,c=Math.cosh(d/(d>0?11:34));s+=seaS.rh/(c*c);}return s-whirl(x,z);}

const waterU={...T.UniformsUtils.clone(T.UniformsLib.lights),...skyU,uF:{value:foamTex},uMap:{value:null},uOpen:{value:0},uW:{value:WV.map(w=>new T.Vector4(w.x,w.z,0,w.h))},uAmp:{value:1},uR:{value:V2(-1e6,0)},
 uWk:{value:null},uWc:{value:new T.Vector4(0,0,96,0)},uWp:{value:1/512},deep:{value:new T.Color('#04384f')},shal:{value:new T.Color('#2fd0c4')},sand:{value:new T.Color('#e8d3a0')},fogC:{value:new T.Color()},fogR:{value:V2(160,1500)},uC:{value:V3()},land:{value:new T.Color('#2f5a34')},uQ:{value:1},gl:{value:1},amb:{value:1}};
const WAVEG=`uniform vec4 uW[6];uniform vec2 uR;uniform float uAmp,uOpen;uniform sampler2D uMap;
vec2 mapc(vec2 p){return uOpen>.5?vec2(-40.,1.):texture2D(uMap,p/${MAPS}.+.5).rg;}
float energy(vec2 m){float d=clamp(-m.x/7.,0.,1.);return uOpen>.5?1.:(d*d*(3.-2.*d)*.95+.05)*m.y;}
float rogue(float z){if(uR.y<=0.)return 0.;float d=z-uR.x;float c=cosh(clamp(d/(d>0.?11.:34.),-12.,12.));return uR.y/(c*c);}
float whirl(vec2 p){if(uOpen>.5)return 0.;vec2 d=p-vec2(640.,860.);float q=dot(d,d)/676.;return q>16.?0.:5.5/(1.+q*q*.6+q);}
float swell(vec2 p,out vec2 g){float s=0.;g=vec2(0.);for(int i=0;i<6;i++){float a=dot(uW[i].xy,p)-uW[i].z;float f=.5+.5*sin(a);s+=uW[i].w*(2.*f*f-.75);g+=uW[i].w*2.*f*cos(a)*uW[i].xy;}return s;}`;
const waterM=new T.ShaderMaterial({uniforms:waterU,lights:true,transparent:true,vertexShader:`
#include <common>
#include <shadowmap_pars_vertex>
${WAVEG}
uniform vec3 uC;uniform sampler2D uWk;uniform vec4 uWc;varying vec3 vP;varying vec2 vMp;varying float vH;
void main(){vec2 t=position.xz;vec2 a=abs(t);vec2 p=sign(t)*(56.*a+3100.*a*a*a*a*a*a*a)+uC.xz;vec2 mp=mapc(p);float e=energy(mp);vec2 g;float far=1.-smoothstep(900.,2200.,length(p-uC.xz));float s=swell(p,g)*uAmp*e*far+rogue(p.y)-whirl(p);
 vec2 u=(p-uWc.xy)/uWc.z+.5;if(u.x>0.&&u.y>0.&&u.x<1.&&u.y<1.){vec2 q=abs(u-.5)*2.;s+=texture2D(uWk,u).r*smoothstep(1.,.8,max(q.x,q.y));}
 vP=vec3(p.x,s,p.y);vMp=mp;vH=s;vec4 worldPosition=vec4(vP,1.);vec3 transformedNormal=vec3(0.,1.,0.);
 #include <shadowmap_vertex>
 gl_Position=projectionMatrix*viewMatrix*worldPosition;}`,
fragmentShader:`
#include <common>
#include <packing>
#include <shadowmap_pars_fragment>
${SKYF}${WAVEG}
uniform sampler2D uN,uF,uWk;uniform vec4 uWc;uniform float uWp,uT,uQ,gl,amb;uniform vec3 deep,shal,sand,fogC,land;uniform vec2 fogR;varying vec3 vP;varying vec2 vMp;varying float vH;
void main(){vec2 p=vP.xz;vec3 V=cameraPosition-vP;float D=length(V);V/=D;vec2 m=mapc(p);float e=energy(m);vec2 g;swell(p,g);g*=uAmp*e;if(uR.y>0.)g.y+=(rogue(p.y+.4)-rogue(p.y-.4))/.8;
 float wq=length(p-vec2(640.,860.));bool inW=uOpen<.5&&wq<104.;if(inW)g-=vec2(whirl(p+vec2(.5,0.))-whirl(p-vec2(.5,0.)),whirl(p+vec2(0.,.5))-whirl(p-vec2(0.,.5)));
 float dep=vP.y-m.x;float n1=exp(-D*.0035),n2=exp(-D*.016),n3=exp(-D*.06);float ch=.35+.65*clamp(e*uAmp,0.,1.6);
 vec2 r=(texture2D(uN,p*.021+vec2(uT*.011,uT*.006)).rg-.5)*.5*n1+(texture2D(uN,p*.063-vec2(uT*.021,-uT*.013)).rg-.5)*.55*n1+(texture2D(uN,p.yx*.19+vec2(uT*.05,uT*.032)).rg-.5)*.42*n2+(texture2D(uN,p*.61-vec2(uT*.09,uT*.05)).rg-.5)*.3*n3;g+=r*ch*.9;
 float fm=0.;vec2 u=(p-uWc.xy)/uWc.z+.5;float wf=0.;if(u.x>0.&&u.y>0.&&u.x<1.&&u.y<1.){vec2 q=abs(u-.5)*2.;wf=smoothstep(1.,.8,max(q.x,q.y));vec4 w=texture2D(uWk,u);float a=texture2D(uWk,u+vec2(uWp,0.)).r-texture2D(uWk,u-vec2(uWp,0.)).r,b=texture2D(uWk,u+vec2(0.,uWp)).r-texture2D(uWk,u-vec2(0.,uWp)).r;g+=vec2(a,b)/(2.*uWp*uWc.z)*wf;fm=w.b*wf;}
 vec3 N=normalize(vec3(-g.x,1.,-g.y));if(dot(N,V)<.02)N=normalize(N+V*(.04-dot(N,V)));
 float sh=1.;
 #if NUM_DIR_LIGHT_SHADOWS > 0
 if(D<60.){DirectionalLightShadow ds=directionalLightShadows[0];sh=mix(getShadow(directionalShadowMap[0],ds.shadowMapSize,ds.shadowBias,ds.shadowRadius,vDirectionalShadowCoord[0]),1.,smoothstep(30.,58.,D));}
 #endif
 float ndl=clamp(dot(N,sun),0.,1.);
 // body colour: sand seen through water, fading to the deep
 vec2 rf=p+N.xz*min(dep,3.)*.8;float ca=texture2D(uF,rf*.11+uT*.012).r*texture2D(uF,rf*.093-uT*.015).r;vec3 bed=sand*(.62+.5*texture2D(uN,rf*.13).b+ca*1.1*sh*exp(-dep*.35))*amb;
 float pa=dep/max(.25,V.y*.6+.4);vec3 ab=exp(-pa*vec3(.52,.105,.085));float ca2=exp(-dep*.11);vec3 wc=mix(deep,shal,ca2*.75)*amb;vec3 body=mix(wc,bed*shal*1.25,ab*exp(-dep*.18));
 // light glowing through the back of a crest
 float cr=clamp((vH+.15)*.55+length(g)*.35,0.,1.6);body+=shal*sunC*cr*pow(clamp(dot(-V,sun)*.5+.5,0.,1.),3.)*(1.-abs(V.y))*.34;body+=shal*sunC*ndl*.05*(.5+.5*sh);
 // reflections: sky, clouds and the shape of the islands
 vec3 R=reflect(-V,N);R.y=abs(R.y)+.012;R=normalize(R);vec3 rc=skyc(R,0.);
 if(uQ>.5&&uOpen<.5&&R.y<.5){float t=6.;for(int i=0;i<12;i++){vec3 q=vP+R*t;float h=mapc(q.xz).x;if(h>q.y&&h>.4){float k=exp(-t*.0016);rc=mix(rc,mix(sand*.55,land,smoothstep(1.5,6.,q.y))*amb*.8,k*.78);break;}t*=1.55;}}
 float F=.02+.98*pow(1.-clamp(dot(N,V),0.,1.),5.);F*=mix(1.,.62,smoothstep(60.,500.,D));vec3 c=mix(body,rc,clamp(F,0.,1.));
 // sun glitter
 vec3 Hh=normalize(V+sun);float ro=mix(.1,.26,1.-n2);float a2=ro*ro*ro*ro+.00001;float nh=clamp(dot(N,Hh),0.,1.);float dd=nh*nh*(a2-1.)+1.;float sp=a2/(3.1416*dd*dd);c+=sunC*min(sp*.05,26.)*F*9.*sh*gl*step(0.,sun.y);
 // foam: shore wash, whitecaps, wakes and the rogue crest
 float la=texture2D(uF,p*.16+N.xz*.06+uT*.004).r,bu=texture2D(uF,p*.71-uT*.01).g,big=texture2D(uN,p*.017+uT*.002).b;
 float sw=sin(dep*3.4-uT*1.5+big*7.)*.5+.5;float sf=uOpen>.5?0.:smoothstep(1.5,.02,dep)*(.4+.6*sw)+smoothstep(.34,.0,dep)*.8;
 float wcap=smoothstep(.55,1.15,(vH+length(g)*1.4)*(.55+.7*big))*smoothstep(.5,1.3,uAmp*m.y)*.95;float ro2=uR.y>0.?smoothstep(uR.y*.6,uR.y,rogue(p.y))*1.4+smoothstep(uR.y*.2,uR.y*.7,rogue(p.y))*.5*step(uR.x,p.y):0.;
 if(inW){float an=atan(p.y-860.,p.x-640.);float sp2=sin(an*3.+log(wq+2.)*7.-uT*2.6)*.5+.5;fm=max(fm,sp2*sp2*smoothstep(62.,16.,wq)*.95+smoothstep(7.,2.,wq));}
 float f=max(max(sf,wcap),max(fm*1.15,ro2));float fo=smoothstep(1.-f*.95,1.35-f*.55,la*.75+bu*.3+f*.35)*step(.015,f);fo=mix(fo,f*.6,smoothstep(80.,420.,D));
 vec3 fc=(sunC*(.24+.36*ndl)*(.4+.6*sh)+mix(hor,top,.45)*.52)*vec3(.94,.98,1.);c=mix(c,fc*(.8+.3*bu),clamp(fo,0.,1.)*.93);
 float fg=smoothstep(fogR.x,fogR.y,D);fg=fg*(2.-fg)*.96;c=mix(c,fogC,fg);c+=flash*.05;
 float al=smoothstep(-.02,.45,dep);gl_FragColor=vec4(c,max(al,fo*step(0.,dep)));
 #include <colorspace_fragment>
}`});
let water=null;
function buildWater(q){const n=[150,230,300][q];if(water){scene.remove(water);water.geometry.dispose();}const p=new Float32Array((n+1)*(n+1)*3),id=new Uint32Array(n*n*6);let o=0,k=0;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){p[o++]=i/n*2-1;o++;p[o++]=j/n*2-1;}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;id[k++]=a;id[k++]=a+n+1;id[k++]=a+1;id[k++]=a+1;id[k++]=a+n+1;id[k++]=a+n+2;}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setIndex(new T.BufferAttribute(id,1));water=new T.Mesh(g,waterM);water.frustumCulled=false;water.receiveShadow=true;water.renderOrder=2;scene.add(water);waterU.uQ.value=q;}
function mapTexture(){const D=new Uint16Array(MN*MN*4),f=T.DataUtils.toHalfFloat;for(let i=0;i<MN*MN;i++){D[i*4]=f(mapH[i]);D[i*4+1]=f(mapE[i]);D[i*4+3]=15360;}const t=new T.DataTexture(D,MN,MN,T.RGBAFormat,T.HalfFloatType);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;waterU.uMap.value=t;}
function moveWater(cx,cz){waterU.uC.value.set(cx,0,cz);waterU.uAmp.value=seaS.amp;waterU.uOpen.value=openSea;waterU.uR.value.set(seaS.rz,seaS.rh);WV.forEach((w,i)=>{waterU.uW.value[i].z=(w.w*seaS.t)%TAU;});waterU.fogC.value.copy(scene.fog.color);waterU.fogR.value.set(scene.fog.near,scene.fog.far);}

/* ---------- Wake solver ---------- */
const WKN=12;let wk=[],wkN=0;const wkC=V2(),wkQ=[];
const wkM=pass(`uniform sampler2D t;uniform vec2 sh,px;uniform float dt,W,c2,dk;uniform vec4 A[${WKN}],B[${WKN}];
void main(){vec2 u=vU+sh;vec4 s=vec4(0.);if(u.x>0.&&u.y>0.&&u.x<1.&&u.y<1.){s=texture2D(t,u);float l=texture2D(t,u+vec2(px.x,0.)).r+texture2D(t,u-vec2(px.x,0.)).r+texture2D(t,u+vec2(0.,px.y)).r+texture2D(t,u-vec2(0.,px.y)).r-4.*s.r;s.g+=(l*c2-s.r*.35)*dt;s.g*=exp(-dt*.75);s.r+=s.g*dt;s.r*=exp(-dt*.22);float fa=.25*(texture2D(t,u+vec2(px.x,0.)).b+texture2D(t,u-vec2(px.x,0.)).b+texture2D(t,u+vec2(0.,px.y)).b+texture2D(t,u-vec2(0.,px.y)).b);s.b=mix(s.b,fa,clamp(dt*2.2,0.,.5))*exp(-dt*dk);}
 vec2 P=(vU-.5)*W;for(int i=0;i<${WKN};i++){if(B[i].w<=0.)continue;vec2 d=P-A[i].xy;vec2 f=A[i].zw;float a=dot(d,f)/B[i].w,b=dot(d,vec2(-f.y,f.x))/B[i].z;float r=a*a+b*b;if(r<4.){float k=exp(-r*1.6);s.g-=B[i].x*k*dt*(1.-1.1*r);s.b=min(1.25,s.b+abs(B[i].y)*exp(-r*2.2)*dt);}}
 vec2 e=smoothstep(vec2(1.),vec2(.93),abs(vU-.5)*2.);s.rg*=e.x*e.y;s.rg=clamp(s.rg,-6.,6.);gl_FragColor=vec4(s.rgb,1.);}`,{t:{value:null},sh:{value:V2()},px:{value:V2()},dt:{value:.016},W:{value:96},c2:{value:700},dk:{value:.3},A:{value:Array.from({length:WKN},()=>new T.Vector4())},B:{value:Array.from({length:WKN},()=>new T.Vector4())}});
/* push(x,z, dirx,dirz, depth, foam, width, length) */
function push(x,z,fx,fz,d,f,w,l){if(wkQ.length<WKN*2)wkQ.push([x,z,fx,fz,d,f,w,l]);}
function initWake(q){const n=[256,384,512][q];if(wkN===n)return;for(const t of wk)t.dispose();wkN=n;wk=[RT(n,n,{type:T.HalfFloatType}),RT(n,n,{type:T.HalfFloatType})];for(const t of wk){renderer.setRenderTarget(t);renderer.setClearColor(0,0);renderer.clear();}renderer.setRenderTarget(null);wkM.uniforms.px.value.set(1/n,1/n);waterU.uWp.value=1/n;}
function stepWake(dt,x,z){if(!wk.length)return;const W=96,cell=W/wkN,u=wkM.uniforms;let nx=Math.round(x/cell)*cell,nz=Math.round(z/cell)*cell;const n=dt>.02?2:1,h=Math.min(dt,.05)/n;u.c2.value=Math.min(30/(cell*cell),.42/(h*h));
  for(let k=0;k<n;k++){u.sh.value.set((nx-wkC.x)/W,(nz-wkC.y)/W);wkC.set(nx,nz);for(let i=0;i<WKN;i++){const q=wkQ[i];if(q&&Math.abs(q[0]-nx)<50&&Math.abs(q[1]-nz)<50){u.A.value[i].set(q[0]-nx,q[1]-nz,q[2],q[3]);u.B.value[i].set(q[4],q[5],q[6],q[7]);}else u.B.value[i].w=0;}
    u.dt.value=h;u.t.value=wk[0].texture;blit(wkM,wk[1]);wk.reverse();}
  wkQ.length=0;waterU.uWk.value=wk[0].texture;waterU.uWc.value.set(nx,nz,W,0);}
/* What a wake does to another hull: each craft remembers where it has been */
class Trail{constructor(){this.q=[];this.t=0;}
  mark(x,z,h,v,t){if(t-this.t<.12)return;this.t=t;this.q.push([x,z,h,v,t]);if(this.q.length>34)this.q.shift();}
  lift(x,z,t){let s=0;for(const p of this.q){const dx=x-p[0],dz=z-p[1];if(dx*dx+dz*dz>240)continue;const age=t-p[4],al=dx*Math.sin(p[2])+dz*Math.cos(p[2]);if(Math.abs(al)>Math.max(.9,p[3]*.07))continue;const la=Math.abs(dx*Math.cos(p[2])-dz*Math.sin(p[2])),w=.7+age*2.3,k=(la-w)/.85;s=Math.max(s,.34*Math.min(1,p[3]/16)*Math.exp(-age*.42)*Math.exp(-k*k));}return s;}}

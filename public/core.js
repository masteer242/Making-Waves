/* Making Waves: small tools shared by every other file.
   World axes: x east, y up, z south. Heading h points along (sin h, cos h); turning right makes h smaller. */
const T=THREE,$=id=>document.getElementById(id),TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);};
const rngOf=s=>{let a=s*2654435761>>>0;const f=(lo,hi)=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;const v=((t^t>>>14)>>>0)/4294967296;return lo===undefined?v:lo+v*(hi-lo);};return f;};
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],adiff=(a,b)=>{let d=(a-b)%TAU;return d>Math.PI?d-TAU:d<-Math.PI?d+TAU:d;};
const V2=(x=0,y=0)=>new T.Vector2(x,y),V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
let time=0,mode='load';
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- Noise ---------- */
const PERM=(()=>{const r=rngOf(77),p=Array.from({length:256},(_,i)=>i);for(let i=255;i>0;i--){const j=r()*(i+1)|0;[p[i],p[j]]=[p[j],p[i]];}return new Uint8Array([...p,...p]);})();
function noise(x,y){const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),A=PERM[(i&255)+PERM[j&255]],B=PERM[(i+1&255)+PERM[j&255]],C=PERM[(i&255)+PERM[j+1&255]],D=PERM[(i+1&255)+PERM[j+1&255]];return lerp(lerp(A,B,u),lerp(C,D,u),v)/127.5-1;}
const fbm=(x,y,o=4)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*noise(x,y);x=x*2.03+11.3;y=y*2.03+4.7;a*=.5;}return s;};

/* Tileable relief: RG = slope, B = height. Used for ripples, foam, sand, rock, fabric and salt marks */
const relief=(()=>{const N=256,h=new Float32Array(N*N),r=rngOf(5);
  for(const[f,a]of[[5,1],[11,.62],[23,.4],[47,.26],[101,.17]]){const g=Float32Array.from({length:f*f},()=>r());for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N*f,v=y/N*f,i=u|0,j=v|0,s=ss(0,1,u-i),t=ss(0,1,v-j),q=(a,b)=>g[(b%f)*f+a%f];h[y*N+x]+=a*lerp(lerp(q(i,j),q(i+1,j),s),lerp(q(i,j+1),q(i+1,j+1),s),t);}}
  let lo=9,hi=-9;for(const v of h){lo=Math.min(lo,v);hi=Math.max(hi,v);}const D=new Uint8Array(N*N*4);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const a=h[y*N+x],i=(y*N+x)*4;D[i]=clamp(128+(h[y*N+(x+1)%N]-a)*820,0,255);D[i+1]=clamp(128+(h[(y+1)%N*N+x]-a)*820,0,255);D[i+2]=(a-lo)/(hi-lo)*255;D[i+3]=255;}
  const t=new T.DataTexture(D,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t;})();
/* Foam lace: cell walls, thick and thin. R = lace, G = fine bubbles */
const foamTex=(()=>{const N=256,D=new Uint8Array(N*N*4),r=rngOf(12),mk=n=>{const p=Array.from({length:n*n},()=>[r(),r()]);return(x,y)=>{const X=x*n,Y=y*n,i=X|0,j=Y|0;let a=9,b=9;for(let k=-1;k<2;k++)for(let l=-1;l<2;l++){const q=p[((j+l+n)%n)*n+(i+k+n)%n],d=Math.hypot(i+k+q[0]-X,j+l+q[1]-Y);if(d<a){b=a;a=d;}else if(d<b)b=d;}return[a,b-a];};},A=mk(9),B=mk(21),C=mk(46);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N,v=y/N,a=A(u,v)[1],b=B(u,v)[1],c=C(u,v),i=(y*N+x)*4;D[i]=255*clamp(1-Math.min(a*2.6,b*3.2+.12),0,1);D[i+1]=255*clamp(1-c[0]*1.25,0,1);D[i+2]=255*clamp(1-b*2.2,0,1);D[i+3]=255;}
  const t=new T.DataTexture(D,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t;})();

/* ---------- Geometry collector: many painted shapes, one mesh.
   Every vertex carries colour and a surface: [roughness, metalness, grain, clearcoat].
   grain: 0 smooth, 1 skin pores, 2 neoprene, 3 canvas weave, 4 rubber, 5 weathered paint, 6 wood, 7 plaster ---------- */
const SURF={paint:[.34,.05,5,1],gloss:[.2,.1,0,1],skin:[.52,0,1,0],neo:[.82,0,2,0],canvas:[.9,0,3,0],rubber:[.92,0,4,0],metal:[.32,1,0,0],steel:[.5,.9,5,0],plastic:[.55,0,0,.15],lens:[.08,.5,0,1],wet:[.3,0,0,.4],wood:[.86,0,6,0],plaster:[.92,0,7,0],glass:[.08,.3,0,1],hair:[.55,0,0,0],rust:[.95,.3,7,0],fibre:[.3,0,5,.8],cloth:[.95,0,3,0],leaf:[.7,0,0,0]};
const _m=new T.Matrix4(),_q=new T.Quaternion(),_e=new T.Euler(),_p=new T.Vector3(),_s=new T.Vector3(),_c=new T.Color(),_n=new T.Matrix3(),_v=new T.Vector3(),_w=new T.Vector3();
const BASE={box:new T.BoxGeometry(1,1,1),sph:new T.SphereGeometry(1,24,16),sphl:new T.SphereGeometry(1,14,9),sphs:new T.SphereGeometry(1,8,6),torl:new T.TorusGeometry(1,.14,6,16),cone:new T.ConeGeometry(1,1,14),ico:new T.IcosahedronGeometry(1,1),tor:new T.TorusGeometry(1,.14,10,30)};
const cylB=n=>BASE['c'+n]||(BASE['c'+n]=new T.CylinderGeometry(1,1,1,n));
class Geo{constructor(){this.p=[];this.n=[];this.c=[];this.m=[];this.i=[];this.s=SURF.plastic;this.tm=null;}
  set(s){this.s=SURF[s]||s;return this;}
  at(m){this.tm=m;return this;}
  v(x,y,z,nx,ny,nz,r,g,b){if(this.tm){_w.set(x,y,z).applyMatrix4(this.tm);x=_w.x;y=_w.y;z=_w.z;_w.set(nx,ny,nz).transformDirection(this.tm);nx=_w.x;ny=_w.y;nz=_w.z;}this.p.push(x,y,z);this.n.push(nx,ny,nz);this.c.push(r,g,b);this.m.push(...this.s);}
  add(b,x,y,z,sx,sy,sz,col,rx=0,ry=0,rz=0,taper=1){if(b===BASE.tor&&Math.max(sx,sy)<.6)b=BASE.torl;const M=new T.Matrix4().compose(_p.set(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz)),_s.set(sx,sy,sz)),N3=new T.Matrix3().getNormalMatrix(M);_c.set(col);const cr=_c.r,cg=_c.g,cb=_c.b,o=this.p.length/3,P=b.attributes.position,N=b.attributes.normal;
    for(let k=0;k<P.count;k++){_v.fromBufferAttribute(P,k);if(taper!==1&&_v.y>0){_v.x*=taper;_v.z*=taper;}_v.applyMatrix4(M);const a=_v.x,q=_v.y,d=_v.z;_v.fromBufferAttribute(N,k).applyMatrix3(N3).normalize();this.v(a,q,d,_v.x,_v.y,_v.z,cr,cg,cb);}
    if(b.index)for(const k of b.index.array)this.i.push(o+k);else for(let k=0;k<P.count;k++)this.i.push(o+k);return this;}
  box(x,y,z,w,h,d,c,ry=0,rx=0,rz=0){return this.add(BASE.box,x,y,z,w,h,d,c,rx,ry,rz);}
  cyl(x,y,z,r,h,c,t=1,rx=0,rz=0,n=14,ry=0){return this.add(cylB(n),x,y,z,r,h,r,c,rx,ry,rz,t);}
  sph(x,y,z,r,c,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0){return this.add(r*Math.max(sx,sy,sz)<.5&&this.s!==SURF.wet?(r<.05?BASE.sphs:BASE.sphl):BASE.sph,x,y,z,r*sx,r*sy,r*sz,c,rx,ry,rz);}
  /* a round bar between two points */
  bar(a,b,r,c,n=8,t=1){const d=_v.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=d.length();const q=new T.Quaternion().setFromUnitVectors(V3(0,1,0),d.normalize()),e=new T.Euler().setFromQuaternion(q);return this.add(cylB(n),(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,l,r,c,e.x,e.y,e.z,t);}
  tri(a,b,c,col){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;_c.set(col);const o=this.p.length/3,{r,g,b:bb}=_c;for(const q of[a,b,c])this.v(q[0],q[1],q[2],nx,ny,nz,r,g,bb);this.i.push(o,o+1,o+2);return this;}
  quad(a,b,c,d,col){return this.tri(a,b,c,col).tri(a,c,d,col);}
  /* Skin a grid of points: rows[j][i]=[x,y,z,colour?,surface?]. wrap joins the last column to the first. Normals are averaged, so it is smooth */
  grid(rows,col,wrap=0,flip=0){const J=rows.length,I=rows[0].length,o=this.p.length/3,W=wrap?I:I-1;const P=(j,i)=>rows[clamp(j,0,J-1)][wrap?(i+I)%I:clamp(i,0,I-1)];const keep=this.s;
    for(let j=0;j<J;j++)for(let i=0;i<I;i++){const q=P(j,i),a=P(j,i-1),b=P(j,i+1),c=P(j-1,i),d=P(j+1,i);const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-c[0],vy=d[1]-c[1],vz=d[2]-c[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;let l=Math.hypot(nx,ny,nz);if(l<1e-9){nx=0;ny=j?1:-1;nz=0;l=1;}if(flip)l=-l;_c.set(q[3]||col);if(q[4])this.s=SURF[q[4]]||q[4];this.v(q[0],q[1],q[2],nx/l,ny/l,nz/l,_c.r,_c.g,_c.b);this.s=keep;}
    for(let j=0;j<J-1;j++)for(let i=0;i<W;i++){const a=o+j*I+i,b=o+j*I+(i+1)%I,c=a+I,d=b+I;flip?this.i.push(a,c,b,b,c,d):this.i.push(a,b,c,b,d,c);}return this;}
  geo(){const g=new T.BufferGeometry(),f=(a,n=3)=>new T.Float32BufferAttribute(a,n);g.setAttribute('position',f(this.p));g.setAttribute('normal',f(this.n));g.setAttribute('color',f(this.c));g.setAttribute('aM',f(this.m,4));g.setIndex(this.i);return g;}
  mesh(m=matV,sh=1){const o=new T.Mesh(this.geo(),m);o.castShadow=o.receiveShadow=!!sh;return o;}}

/* One layered PBR material reads those surfaces: albedo, roughness, metalness, clearcoat and a normal/height grain for each kind.
   keep = alpha 0, so motion blur leaves craft and riders sharp. skin gets a soft light-bleed, everything gets a cool rim. */
function layered(m,{keep=0,rim=.12,extra='',sway=''}={}){m.onBeforeCompile=s=>{s.uniforms.uN={value:relief};s.uniforms.uT=skyU.uT;s.uniforms.uSunC=skyU.sunC;s.uniforms.uSun=skyU.sun;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aM;varying vec4 vM;varying vec3 vO,vON;uniform float uT;'+(sway?'attribute vec3 aSw;':'')).replace('#include <begin_vertex>','#include <begin_vertex>\nvM=aM;vO=position;vON=normal;'+sway);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vM;varying vec3 vO,vON;uniform sampler2D uN;uniform vec3 uSun,uSunC;')
  .replace('#include <roughnessmap_fragment>',`float roughnessFactor=vM.x;vec3 bw=abs(vON);bw/=bw.x+bw.y+bw.z+.001;float gk=floor(vM.z+.5);
float gs=gk<.5?1.:gk<1.5?9.:gk<2.5?14.:gk<3.5?22.:gk<4.5?11.:gk<5.5?1.1:gk<6.5?.9:.6;float ga=gk<.5?0.:gk<1.5?.22:gk<2.5?.3:gk<3.5?.55:gk<4.5?.5:gk<5.5?.035:gk<6.5?.5:.45;
vec3 gO=gk>5.5&&gk<6.5?vO*vec3(1.,6.,1.):vO;vec3 gx=texture2D(uN,gO.zy*gs).xyz,gy=texture2D(uN,gO.xz*gs).xyz,gz=texture2D(uN,gO.xy*gs).xyz;float gh=dot(vec3(gx.z,gy.z,gz.z),bw);
float vary=gk<.5?0.:gk<1.5?.1:gk>4.5?.42:.24;diffuseColor.rgb*=1.-vary*.5+vary*gh;roughnessFactor=clamp(roughnessFactor+(gh-.5)*(gk<.5?0.:.28),.05,1.);
if(gk>4.5&&gk<5.5){float w=smoothstep(.62,.86,gh+.1*gx.z);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.8+.12,w*.55);roughnessFactor+=w*.3;}`)
  .replace('#include <metalnessmap_fragment>','float metalnessFactor=vM.y;')
  .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nvec2 gg=(gx.xy-.5)*bw.x+(gy.xy-.5)*bw.y+(gz.xy-.5)*bw.z;normal=normalize(normal+vec3(gg*ga,0.));')
  .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat*=vM.w;\n#endif')
  .replace('#include <opaque_fragment>',`{float f=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);outgoingLight+=(vec3(.4,.6,.8)*.6+uSunC*.4)*f*${rim.toFixed(3)}*(.3+.7*diffuseColor.rgb);
if(gk>.5&&gk<1.5){vec3 L=normalize((viewMatrix*vec4(uSun,0.)).xyz);float w=clamp(dot(normal,L)*.5+.5,0.,1.);outgoingLight+=diffuseColor.rgb*uSunC*vec3(.32,.09,.05)*w*(1.-w)*1.5;}}${extra}\n#include <opaque_fragment>`)
  .replace('#include <dithering_fragment>','#include <dithering_fragment>\n'+(keep?'gl_FragColor.a=0.;':''));};m.customProgramCacheKey=()=>'ly'+keep+rim+extra.length+sway.length;return m;}

const mkCanvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f&&f(c.getContext('2d'),w,h);return c;};
const texOf=c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t;};

/* ---------- Scene, sun and sky ---------- */
const scene=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.12,5200);let renderer;
const sun=new T.DirectionalLight('#fff',2.6),hemi=new T.HemisphereLight('#fff','#99b',1.4);scene.add(sun,sun.target,hemi);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-32,right:32,top:32,bottom:-32,near:1,far:320});sun.shadow.bias=-.0005;sun.shadow.normalBias=.05;sun.shadow.radius=2.4;
scene.fog=new T.Fog('#cfe6f5',160,1500);
const skyU={uN:{value:relief},uT:{value:0},top:{value:new T.Color()},mid:{value:new T.Color()},hor:{value:new T.Color()},sunC:{value:new T.Color()},sun:{value:V3(0,1,0)},stars:{value:0},uP:{value:null},hasP:{value:0},flash:{value:0}};
const SKYF=`uniform vec3 top,mid,hor,sunC,sun;uniform sampler2D uP;uniform float hasP,flash;
vec3 skyc(vec3 r,float disc){float y=max(r.y,0.);vec3 c=mix(hor,mid,smoothstep(0.,.22,y));c=mix(c,top,smoothstep(.14,.75,y));float s=max(0.,dot(r,sun));c+=sunC*(pow(s,8.)*.16+pow(s,90.)*.4+pow(s,900.)*disc);
 if(hasP>.5&&y>.004){vec4 k=texture2D(uP,vec2(atan(r.x,-r.z)/6.2831853+.5,sqrt(y)));c=c*(1.-k.a)+k.rgb;}return c+flash*vec3(.55,.62,.8)*(.35+.65*y);}`;
const sky=new T.Mesh(new T.SphereGeometry(4600,40,28),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:skyU,vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 vD;uniform float uT,stars;${SKYF}
float h3(vec3 p){p=fract(p*vec3(.1031,.103,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
void main(){vec3 r=normalize(vD);vec3 c=skyc(r,1.2);float s=max(0.,dot(r,sun));
 if(stars>0.){vec3 g=floor(r*210.);float k=h3(g);float st=step(.9965,k)*smoothstep(.03,.3,r.y)*stars*(.55+.45*sin(uT*2.+k*900.));c+=vec3(.9,.95,1.)*st*smoothstep(.5,.1,length(fract(r*210.)-.5));}
 c+=sunC*(smoothstep(.99945,.9997,s)*7.);gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`}));sky.renderOrder=-10;sky.frustumCulled=false;const far=new T.Group();far.add(sky);scene.add(far);
const matV=layered(new T.MeshPhysicalMaterial({vertexColors:true,clearcoat:1,clearcoatRoughness:.12})),matCraft=layered(new T.MeshPhysicalMaterial({vertexColors:true,clearcoat:1,clearcoatRoughness:.06,envMapIntensity:1.15,side:T.DoubleSide}),{keep:1,rim:.16}),
 matBody=layered(new T.MeshStandardMaterial({vertexColors:true,envMapIntensity:.8}),{keep:1,rim:.2}),
 matGlow=new T.MeshBasicMaterial({vertexColors:true});
matGlow.color.setScalar(1);

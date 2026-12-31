/* Making Waves: the shape of the bay, the moods and the six courses. No drawing here, so it can be tested on its own. */
const MOODS={
 bay:{n:'Clear morning',top:'#1c63bd',mid:'#69b3ea',hor:'#d8eef7',fog:'#cde7f3',sun:[-.55,.56,.5],sunC:'#fff2d6',sunI:3.1,sky:'#cfe8ff',gnd:'#5f8f86',hemi:1.05,deep:'#053f5c',shal:'#22c3bd',fogN:220,fogF:1700,amb:1,cov:.42,shaft:.35,bloom:.18,ex:1,sea:.8,bpm:112},
 noon:{n:'Bright midday',top:'#1557b4',mid:'#5fb0ee',hor:'#dff3fa',fog:'#d3edf6',sun:[.36,.8,.34],sunC:'#fff8e8',sunI:3.3,sky:'#d6ecff',gnd:'#6b9a8c',hemi:1.05,deep:'#04496a',shal:'#2bd4c8',fogN:260,fogF:1800,amb:1.05,cov:.34,shaft:.25,bloom:.17,ex:.98,sea:.75,bpm:118},
 green:{n:'Misty swamp',top:'#5f8fa0',mid:'#a9c8b8',hor:'#eef0cf',fog:'#d3dfc4',sun:[.62,.34,-.5],sunC:'#ffe9b0',sunI:2.6,sky:'#dcebd4',gnd:'#5a7048',hemi:1.05,deep:'#1c4038',shal:'#5a9a72',fogN:50,fogF:620,amb:.85,cov:.6,shaft:.8,bloom:.24,ex:1,sea:.45,bpm:108},
 dusk:{n:'Sunset',top:'#27408c',mid:'#e58a6a',hor:'#ffcf86',fog:'#f2b183',sun:[-.72,.17,.5],sunC:'#ffb66e',sunI:3.1,sky:'#d8b5d6',gnd:'#806a86',hemi:.95,deep:'#0c3350',shal:'#2f97a0',fogN:160,fogF:1500,amb:.75,cov:.46,shaft:.85,bloom:.26,ex:1.04,sea:1.05,bpm:114,lift:'#4a2360'},
 teal:{n:'Sea mist',top:'#2f6f8f',mid:'#86b9bf',hor:'#dfeee6',fog:'#bfd9d6',sun:[.5,.4,.62],sunC:'#fff0d0',sunI:2.4,sky:'#cfe6e6',gnd:'#4f7a74',hemi:1.15,deep:'#0a4450',shal:'#35b3a4',fogN:90,fogF:950,amb:.85,cov:.66,shaft:.6,bloom:.2,ex:1,sea:.95,bpm:110},
 night:{n:'Night',top:'#050a22',mid:'#122a5e',hor:'#3b3f7c',fog:'#1f2a56',sun:[-.4,.44,.58],sunC:'#a9c4ff',sunI:.95,sky:'#6f86d6',gnd:'#2b3a66',hemi:.8,deep:'#030f26',shal:'#0e4f73',fogN:120,fogF:1100,amb:.24,cov:.36,shaft:.2,bloom:.42,ex:1.15,sea:.7,stars:1,night:1,bpm:122,lift:'#1b1450'},
 storm:{n:'Storm',top:'#2a3440',mid:'#5b6a75',hor:'#96a3a6',fog:'#7d8c92',sun:[.35,.5,-.6],sunC:'#dfe6ea',sunI:1.25,sky:'#b3c2cc',gnd:'#48585c',hemi:1.25,deep:'#0b2b38',shal:'#3a7f80',fogN:50,fogF:640,amb:.6,cov:.95,shaft:.15,bloom:.16,ex:1.06,sea:1.5,storm:1,bpm:128,lift:'#16303a'}};
let MD=MOODS.bay;
/* cx, cz, half-width, half-depth, hill height, kind */
const LAND=[[0,-840,980,318,58,'town'],[-150,-381,74,8.5,2.6,'rock'],[150,-379,70,8.5,2.6,'rock'],[40,20,110,74,15,'sand'],[192,74,36,24,2.4,'sand'],
 [-180,-150,34,28,7,'sand'],[252,-182,30,24,6,'sand'],[210,250,40,32,8,'sand'],[-172,232,44,34,8,'sand'],
 [522,-130,138,176,46,'cliff'],[450,430,138,126,22,'cliff'],[-592,520,60,92,10,'sand'],[-232,562,36,30,6,'sand'],[90,602,74,46,18,'cliff'],[200,585,9,7,3,'rock'],[-20,632,8,6,3,'rock'],[-705,250,60,120,20,'sand'],[690,170,56,90,24,'cliff'],[-340,150,9,7,3,'rock'],[-262,412,7,6,2.4,'rock']];
{const r=rngOf(41);for(const[a,b]of[[-105,-98],[-4,-118],[98,-92],[-140,4],[-34,-10],[74,8],[162,-8],[-104,104],[0,94],[104,104]])LAND.push([-480+a+r(-5,5),-60+b+r(-5,5),r(29,37),r(28,35),r(1.6,3),'swamp']);}
/* water that cuts through land: [x0,z0,x1,z1,half-width,depth] */
const CUTS=[[-178,-466,432,-466,72,5.5],[500,-330,528,-205,14,5],[528,-205,488,-112,14,5],[488,-112,540,-10,14,5],[540,-10,512,80,15,5],[424,404,436,424,66,6],[424,404,285,382,30,6],[432,440,428,600,20,6]];
const ZONES=[[-400,430,215,2.7],[90,610,210,1.55],[430,410,110,.55],[0,-455,230,.42],[320,-460,190,.42],[-480,-60,230,.35],[515,-120,150,.4]];
function landAt(x,z){let h=-26+3*fbm(x*.006,z*.006,3);for(const[cx,cz,a,b,H_,k]of LAND){const dx=(x-cx)/a,dz=(z-cz)/b,q=Math.hypot(dx,dz);if(q>1.9)continue;const R=Math.min(a,b);let s=(1-q)*R;if(k==='town')s=(1-q)*b;s+=(k==='rock'?2:Math.min(26,R*.4))*fbm(x*.0165+cx,z*.0165,4)*(k==='town'?.4:1);let y;
    if(k==='sand')y=s<0?s*.17:Math.min(s*.085,1.3)+H_*ss(9,R*.95,s)*(.75+.5*fbm(x*.03,z*.03,3));
    else if(k==='swamp')y=s<0?s*.24:Math.min(s*.16,.9)+H_*ss(4,R*.8,s);
    else if(k==='rock')y=s<0?s*.8:H_*ss(-1,R*.7,s)+.8*fbm(x*.2,z*.2,2);
    else if(k==='cliff')y=s<0?s*.75:H_*ss(-3,16,s)*(.72+.5*fbm(x*.02+3,z*.02,3))+7*ss(20,R*.8,s)+1.6*fbm(x*.09,z*.09,3);
    else y=s<0?s*.14:2.1*ss(-2,8,s)+H_*ss(64,250,s)*(.7+.8*fbm(x*.007,z*.007,4)+.1*fbm(x*.05,z*.05,2));
    h=Math.max(h,y);}
  for(const[x0,z0,x1,z1,w,d]of CUTS){const dx=x1-x0,dz=z1-z0,t=clamp(((x-x0)*dx+(z-z0)*dz)/(dx*dx+dz*dz),0,1),box=w===72,e=box?Math.max(Math.abs(z-z0)-w,x0-x-0,x-x1):Math.hypot(x-x0-dx*t,z-z0-dz*t)-w-2.5*fbm(x*.05,z*.05,2);if(box&&z>-396)continue;h=Math.min(h,-d+Math.max(0,e+(box?0:5))*(box?3.2:e>0?2.6:.5));}
  return h;}
function makeMap(){for(let j=0;j<MN;j++)for(let i=0;i<MN;i++){const x=((i+.5)/MN-.5)*MAPS,z=((j+.5)/MN-.5)*MAPS,o=j*MN+i;mapH[o]=landAt(x,z);let e=1;for(const[a,b,r,k]of ZONES)e*=lerp(1,k,ss(r,r*.45,Math.hypot(x-a,z-b)));mapE[o]=e;}}

/* The courses all run through the real bay. need = stars to open. ramps: [place along the lap 0..1, side offset, height, length, width] */
const COURSES=[
 {n:'Marina Sprint',d:'Past the moored yachts and out through the harbour gap.',need:0,mood:'noon',laps:3,ai:19.5,w:13,p:[[-110,-446],[0,-458],[108,-446],[122,-416],[44,-398],[8,-352],[70,-292],[150,-250],[80,-190],[-70,-206],[-128,-280],[-70,-334],[-14,-376],[-60,-414],[-120,-420]],r:[[.36,0,2.3,9,7],[.52,-4,2.6,9.5,6.5],[.7,3,2.3,9,7]]},
 {n:'Mangrove Maze',d:'Tight green channels where the lines are narrow and the roots are not soft.',need:3,mood:'green',laps:2,ai:19,w:8,p:[[-676,-70],[-664,-170],[-600,-236],[-545,-222],[-533,-165],[-500,-116],[-468,-96],[-461,-55],[-434,-12],[-370,-10],[-300,-6],[-262,30],[-280,96],[-350,122],[-414,104],[-427,46],[-456,-8],[-520,-8],[-535,40],[-545,104],[-620,112],[-668,40]],r:[[.09,0,2.2,8.5,6],[.49,0,2.4,9,7],[.9,-2,2.6,9.5,6.5]]},
 {n:'Sunset Reef',d:'The biggest natural waves in the bay. Every crest is a ramp.',need:7,mood:'dusk',laps:2,ai:22.5,w:18,p:[[-250,330],[-330,268],[-440,290],[-505,380],[-498,480],[-430,560],[-340,590],[-292,510],[-370,440],[-330,390]],r:[[.25,0,2.6,10,8],[.6,4,2.8,10,7]]},
 {n:'Shipwreck Cove',d:'In through the cliffs, round the wreck and out of the back door.',need:12,mood:'teal',laps:2,ai:22.5,w:12,p:[[236,400],[300,386],[366,396],[414,404],[452,420],[436,468],[430,530],[428,606],[380,660],[296,640],[238,570],[205,480]],r:[[.12,0,2.4,9,7],[.5,0,2.7,10,7],[.75,-4,3,11,7]]},
 {n:'Neon Harbour',d:'After dark, between the cargo cranes and the town lights.',need:18,mood:'night',laps:3,ai:24,w:13,p:[[-110,-446],[40,-456],[200,-448],[340,-466],[408,-446],[404,-400],[340,-352],[240,-334],[130,-338],[40,-352],[2,-384],[-50,-412],[-120,-420]],r:[[.2,3,2.5,9.5,7],[.5,0,2.8,10,7],[.67,-3,2.6,9.5,7]]},
 {n:'Storm Point',d:'Round the lighthouse in weather nobody sensible goes out in.',need:24,mood:'storm',laps:2,ai:25,w:17,p:[[-60,470],[60,480],[190,506],[262,580],[230,670],[130,712],[10,722],[-90,690],[-140,610],[-120,520]],r:[[.3,0,2.8,10.5,8],[.66,3,3,11,8]]}];
/* a closed smooth line through the points, sampled every couple of metres */
class Route{constructor(p){const n=p.length,raw=[];for(let i=0;i<n;i++){const a=p[(i+n-1)%n],b=p[i],c=p[(i+1)%n],d=p[(i+2)%n];for(let k=0;k<24;k++){const t=k/24,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);raw.push([f(0),f(1)]);}}
    let L=0;const cum=[0];for(let i=1;i<=raw.length;i++){const a=raw[i-1],b=raw[i%raw.length];L+=Math.hypot(b[0]-a[0],b[1]-a[1]);cum.push(L);}this.len=L;this.n=Math.round(L/2);this.pt=[];let j=0;for(let i=0;i<this.n;i++){const s=i/this.n*L;while(cum[j+1]<s)j++;const t=(s-cum[j])/(cum[j+1]-cum[j]),a=raw[j],b=raw[(j+1)%raw.length];this.pt.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t)]);}
    this.k=this.pt.map((q,i)=>{const h=this.head(i*L/this.n),g=this.head((i+4)*L/this.n);return adiff(g,h)/(8);});}
  at(s){const u=((s/this.len%1)+1)%1*this.n,i=u|0,t=u-i,a=this.pt[i%this.n],b=this.pt[(i+1)%this.n];return[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];}
  head(s){const a=this.at(s-2),b=this.at(s+2);return Math.atan2(b[0]-a[0],b[1]-a[1]);}
  curve(s){const u=((s/this.len%1)+1)%1*this.n|0;return this.k[u%this.n];}
  /* nearest place on the line, searching close to where you were */
  near(x,z,s0,win=60){let best=1e9,bs=s0;const st=this.len/this.n,w=Math.ceil(win/st),c=Math.round(s0/st);for(let i=-w;i<=w;i++){const p=this.pt[((c+i)%this.n+this.n)%this.n],d=(p[0]-x)**2+(p[1]-z)**2;if(d<best){best=d;bs=(c+i)*st;}}return[bs,Math.sqrt(best)];}}
/* begin each lap on a straight: turn the list round so the start line is at the chosen corner, and move the ramps with it */
[1,0,2,9,1,1].forEach((k,i)=>{const c=COURSES[i],a=new Route(c.p),[s]=a.near(c.p[k][0],c.p[k][1],0,a.len/2);c.p=[...c.p.slice(k),...c.p.slice(0,k)];c.r=c.r.map(q=>[((q[0]-s/a.len)%1+1)%1,...q.slice(1)]);});
/* keep every racing line deep enough to ride */
function dredge(){for(const c of COURSES){const r=c.route=new Route(c.p),W=c.w+3;for(const[x,z]of r.pt){const i0=Math.floor(((x-W-8)/MAPS+.5)*MN),i1=Math.ceil(((x+W+8)/MAPS+.5)*MN),j0=Math.floor(((z-W-8)/MAPS+.5)*MN),j1=Math.ceil(((z+W+8)/MAPS+.5)*MN);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const d=Math.hypot(((i+.5)/MN-.5)*MAPS-x,((j+.5)/MN-.5)*MAPS-z),o=j*MN+i;mapH[o]=Math.min(mapH[o],-2.6+Math.max(0,d-W)*.9);}}}}
/* floating kicker: x,z = where it starts, h = the way it points */
const mkRamp=(x,z,h,ht,len,w)=>({x,z,h,ht,len,w,s:Math.sin(h),c:Math.cos(h)});
let ramps=[];
function rampAt(x,z){for(const r of ramps){const dx=x-r.x,dz=z-r.z;if(dx*dx+dz*dz>400)continue;const a=dx*r.s+dz*r.c,b=dx*r.c-dz*r.s;if(a>=0&&a<=r.len&&Math.abs(b)<=r.w/2){const t=a/r.len;return{r,t,y:-.12+(r.ht+.12)*Math.pow(t,1.35),g:(r.ht+.12)*1.35*Math.pow(t,.35)/r.len};}}return null;}
/* solid things: circles and turned boxes in a coarse grid */
const OB=new Map(),obs=[];const okey=(i,j)=>i*4096+j;
function solid(o){obs.push(o);const R=o.r||Math.hypot(o.hw,o.hl),i0=Math.floor((o.x-R)/24),i1=Math.floor((o.x+R)/24),j0=Math.floor((o.z-R)/24),j1=Math.floor((o.z+R)/24);for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const k=okey(i,j);(OB.get(k)||OB.set(k,[]).get(k)).push(o);}return o;}
const nearSolids=(x,z)=>OB.get(okey(Math.floor(x/24),Math.floor(z/24)))||[];
const unsolid=f=>{for(let i=obs.length-1;i>=0;i--)if(f(obs[i]))obs.splice(i,1);for(const a of OB.values())for(let i=a.length-1;i>=0;i--)if(f(a[i]))a.splice(i,1);};

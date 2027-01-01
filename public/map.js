/* Making Waves: the shape of the bay, the moods and the six courses. No drawing here, so it can be tested on its own. */
const MOODS={
 bay:{n:'Clear morning',top:'#1c63bd',mid:'#69b3ea',hor:'#d8eef7',fog:'#cde7f3',sun:[-.55,.56,.5],sunC:'#fff2d6',sunI:3.1,sky:'#cfe8ff',gnd:'#5f8f86',hemi:1.05,deep:'#053f5c',shal:'#22c3bd',fogN:220,fogF:1700,amb:1,cov:.42,shaft:.35,bloom:.18,ex:1,sea:.8,bpm:112},
 noon:{n:'Bright midday',top:'#1557b4',mid:'#5fb0ee',hor:'#dff3fa',fog:'#d3edf6',sun:[.36,.8,.34],sunC:'#fff8e8',sunI:3.3,sky:'#d6ecff',gnd:'#6b9a8c',hemi:1.05,deep:'#04496a',shal:'#2bd4c8',fogN:260,fogF:1800,amb:1.05,cov:.34,shaft:.25,bloom:.17,ex:.98,sea:.75,bpm:118},
 green:{n:'Misty swamp',top:'#5f8fa0',mid:'#a9c8b8',hor:'#eef0cf',fog:'#d3dfc4',sun:[.62,.34,-.5],sunC:'#ffe9b0',sunI:2.6,sky:'#dcebd4',gnd:'#5a7048',hemi:1.05,deep:'#1c4038',shal:'#5a9a72',fogN:50,fogF:620,amb:.85,cov:.6,shaft:.8,bloom:.24,ex:1,sea:.45,bpm:108},
 dusk:{n:'Sunset',top:'#27408c',mid:'#e58a6a',hor:'#ffcf86',fog:'#f2b183',sun:[-.72,.17,.5],sunC:'#ffb66e',sunI:3.1,sky:'#d8b5d6',gnd:'#806a86',hemi:.95,deep:'#0c3350',shal:'#2f97a0',fogN:160,fogF:1500,amb:.75,cov:.46,shaft:.85,bloom:.26,ex:1.04,sea:1.05,bpm:114,lift:'#4a2360'},
 teal:{n:'Sea mist',top:'#2f6f8f',mid:'#86b9bf',hor:'#dfeee6',fog:'#bfd9d6',sun:[.5,.4,.62],sunC:'#fff0d0',sunI:2.4,sky:'#cfe6e6',gnd:'#4f7a74',hemi:1.15,deep:'#0a4450',shal:'#35b3a4',fogN:90,fogF:950,amb:.85,cov:.66,shaft:.6,bloom:.2,ex:1,sea:.95,bpm:110},
 night:{n:'Night',top:'#050a22',mid:'#122a5e',hor:'#3b3f7c',fog:'#1f2a56',sun:[-.4,.44,.58],sunC:'#a9c4ff',sunI:.95,sky:'#6f86d6',gnd:'#2b3a66',hemi:.8,deep:'#030f26',shal:'#0e4f73',fogN:120,fogF:1100,amb:.24,cov:.36,shaft:.2,bloom:.42,ex:1.15,sea:.7,stars:1,night:1,bpm:122,lift:'#1b1450'},
 storm:{n:'Storm',top:'#2a3440',mid:'#5b6a75',hor:'#96a3a6',fog:'#7d8c92',sun:[.35,.5,-.6],sunC:'#dfe6ea',sunI:1.25,sky:'#b3c2cc',gnd:'#48585c',hemi:1.25,deep:'#0b2b38',shal:'#3a7f80',fogN:50,fogF:640,amb:.6,cov:.95,shaft:.15,bloom:.16,ex:1.06,sea:1.5,storm:1,bpm:128,lift:'#16303a'},
 ember:{n:'Ash and fire',top:'#2c2a44',mid:'#a4564a',hor:'#ffab5e',fog:'#b9735a',sun:[.66,.24,-.5],sunC:'#ffb27a',sunI:2.7,sky:'#c49aa0',gnd:'#6a4a44',hemi:.95,deep:'#12283c',shal:'#2b7f86',fogN:110,fogF:1150,amb:.66,cov:.7,shaft:.8,bloom:.3,ex:1.05,sea:.85,bpm:126,lift:'#4a1a20'}};
let MD=MOODS.bay;
/* cx, cz, half-width, half-depth, hill height, kind */
const LAND=[[0,-840,980,318,58,'town'],[-150,-381,74,8.5,2.6,'rock'],[150,-379,70,8.5,2.6,'rock'],[40,20,110,74,15,'sand'],[192,74,36,24,2.4,'sand'],
 [-180,-150,34,28,7,'sand'],[252,-182,30,24,6,'sand'],[210,250,40,32,8,'sand'],[-172,232,44,34,8,'sand'],
 [522,-130,138,176,46,'cliff'],[450,430,138,126,22,'cliff'],[-592,520,60,92,10,'sand'],[-232,562,36,30,6,'sand'],[90,602,74,46,18,'cliff'],[200,585,9,7,3,'rock'],[-20,632,8,6,3,'rock'],[-705,250,60,120,20,'sand'],[690,170,56,90,24,'cliff'],[-340,150,9,7,3,'rock'],[-262,412,7,6,2.4,'rock']];
{const r=rngOf(41);for(const[a,b]of[[-105,-98],[-4,-118],[98,-92],[-140,4],[-34,-10],[74,8],[162,-8],[-104,104],[0,94],[104,104]])LAND.push([-480+a+r(-5,5),-60+b+r(-5,5),r(29,37),r(28,35),r(1.6,3),'swamp']);}
/* the outer ocean: Ember Island, the atoll, the sunken temple, the fort, and a scatter of islets */
const VOLC=[-1130,820],ATOLL=[-1250,-260,190],TEMPLE=[1230,360],FORT=[1010,1040],RIG=[290,1260],FARM=[1180,-330],LAKE=[-515,-1180],CHEST=[];
LAND.push([...VOLC,305,290,165,'volc'],[ATOLL[0],ATOLL[1],ATOLL[2]+34,ATOLL[2]+34,3,'ring'],[...TEMPLE,185,160,13,'sand'],[...FORT,66,62,5,'fort']);
for(const[x,z,a,b,h]of[[-700,-330,52,38,9],[-920,170,64,44,10],[-1420,300,70,92,14],[-620,1330,78,52,11],[-250,1060,46,60,8],[40,1480,90,44,12],[620,1330,54,48,9],[820,620,48,40,7],[1380,820,76,60,13],[1480,-40,60,96,12],[880,-60,44,36,7],[1420,-640,84,58,15],[960,-560,40,34,6],[-980,-640,58,42,9],[-1500,820,46,70,8],[1290,1390,88,60,14]])LAND.push([x,z,a,b,h,h>11?'cliff':'sand']);
/* high ground round the lake and either side of the river, so it runs through a real gorge */
LAND.push([-515,-1420,250,175,48,'cliff'],[-535,-850,112,235,36,'cliff'],[-835,-860,110,250,34,'cliff'],[-262,-900,90,200,30,'cliff']);
/* water that cuts through land: [x0,z0,x1,z1,half-width,depth] */
const CUTS=[[-178,-466,432,-466,72,5.5],[500,-330,528,-205,14,5],[528,-205,488,-112,14,5],[488,-112,540,-10,14,5],[540,-10,512,80,15,5],[424,404,436,424,66,6],[424,404,285,382,30,6],[432,440,428,600,20,6],
 // the two arms of the river, and the lake they share
 [-672,-500,-656,-640,21,5],[-656,-640,-712,-770,18,5],[-712,-770,-640,-900,18,5],[-640,-900,-672,-1030,18,5],[-672,-1030,-590,-1130,20,5],[-540,-1175,-490,-1185,88,7],
 [-430,-1130,-366,-1030,20,5],[-366,-1030,-420,-900,18,5],[-420,-900,-340,-770,18,5],[-340,-770,-392,-640,18,5],[-392,-640,-384,-500,21,5],
 // the lava canyon through the side of the volcano
 [-1010,1120,-962,985,17,6],[-962,985,-925,850,16,6],[-925,850,-935,715,16,6],[-935,715,-890,540,18,6],
 // ways into the atoll, and the temple lagoon
 [-1090,-245,-1010,-235,26,6],[-1300,-430,-1330,-500,24,6],[-1400,-180,-1470,-150,22,6],[1215,352,1245,366,58,6],[1235,400,1262,545,22,6],[1180,350,1020,330,20,6]];
const ZONES=[[-400,430,215,2.7],[90,610,210,1.55],[430,410,110,.55],[0,-455,230,.42],[320,-460,190,.42],[-480,-60,230,.35],[515,-120,150,.4],[ATOLL[0],ATOLL[1],185,.2],[-520,-830,420,.2],[...TEMPLE,170,.3],[0,1500,420,1.7],[-1500,1400,380,1.8],[1500,1100,300,1.5],[-930,830,150,.35]];
function landAt(x,z){let h=-26+3*fbm(x*.006,z*.006,3);for(const[cx,cz,a,b,H_,k]of LAND){const dx=(x-cx)/a;if(dx>1.9||dx<-1.9)continue;let dz=(z-cz)/b;if(dz>1.9)continue;if(k==='town'){if(dz<0)dz*=.22;}else if(dz<-1.9)continue;const q=Math.hypot(dx,dz);if(q>1.9)continue;const R=Math.min(a,b);let s=(1-q)*R;if(k==='town')s=(1-q)*b;s+=(k==='rock'?2:Math.min(26,R*.4))*fbm(x*.0165+cx,z*.0165,4)*(k==='town'?.4:1);let y;
    if(k==='sand')y=s<0?s*.17:Math.min(s*.085,1.3)+H_*ss(9,R*.95,s)*(.75+.5*fbm(x*.03,z*.03,3));
    else if(k==='volc'){const c=Math.hypot(x-cx,z-cz);y=s<0?s*.3:Math.min(s*.1,1.5)+H_*Math.pow(ss(14,R*.98,s),1.25)*(.93+.16*fbm(x*.02,z*.02,3))+2*fbm(x*.07,z*.07,3)*ss(20,60,s);if(c<44)y-=46*ss(44,20,c);}
    else if(k==='ring'){const c=Math.hypot(x-cx,z-cz),w=24+9*fbm(x*.02+5,z*.02,3),r=w-Math.abs(c-ATOLL[2]);y=r<0?Math.max(r*.2,c<ATOLL[2]?-5.5:-60):Math.min(r*.09,1.2)+H_*ss(8,22,r);}
    else if(k==='fort')y=s<0?s*.9:H_*ss(-1,9,s)+.5*fbm(x*.2,z*.2,2);
    else if(k==='swamp')y=s<0?s*.24:Math.min(s*.16,.9)+H_*ss(4,R*.8,s);
    else if(k==='rock')y=s<0?s*.8:H_*ss(-1,R*.7,s)+.8*fbm(x*.2,z*.2,2);
    else if(k==='cliff')y=s<0?s*.75:H_*ss(-3,16,s)*(.72+.5*fbm(x*.02+3,z*.02,3))+7*ss(20,R*.8,s)+1.6*fbm(x*.09,z*.09,3);
    else y=s<0?s*.14:2.1*ss(-2,8,s)+H_*ss(64,250,s)*(.7+.8*fbm(x*.007,z*.007,4)+.1*fbm(x*.05,z*.05,2));
    h=Math.max(h,y);}
  for(const[x0,z0,x1,z1,w,d]of CUTS){if(Math.min(Math.abs(x-x0),Math.abs(x-x1))>w+190||Math.min(Math.abs(z-z0),Math.abs(z-z1))>w+190){if(w!==72)continue;}const dx=x1-x0,dz=z1-z0,t=clamp(((x-x0)*dx+(z-z0)*dz)/(dx*dx+dz*dz),0,1),box=w===72,e0=box?Math.max(Math.abs(z-z0)-w,x0-x-0,x-x1):Math.hypot(x-x0-dx*t,z-z0-dz*t)-w;if(e0>40)continue;const e=box?e0:e0-2.5*fbm(x*.05,z*.05,2);if(box&&z>-396)continue;h=Math.min(h,-d+Math.max(0,e+(box?0:5))*(box?3.2:e>0?2.6:.5));}
  return h;}
function makeMap(){const X=i=>((i+.5)/MN-.5)*MAPS,Q=4,n=MN/Q+1,G=new Float32Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++)G[j*n+i]=landAt(X(i*Q),X(j*Q));
  // open water and far hills change slowly, so those are filled in from every fourth point; coasts are worked out in full
  for(let j=0;j<MN;j++)for(let i=0;i<MN;i++){const gi=i/Q|0,gj=j/Q|0,o=j*MN+i,x=X(i),z=X(j),q=gj*n+gi,a=G[q],b=G[q+1],c=G[q+n],d=G[q+n+1],u=i/Q-gi,v=j/Q-gj;const mx=Math.max(a,b,c,d),mn=Math.min(a,b,c,d);mapH[o]=mx<-11||(mn>9&&z<-1280)||(mn>5&&z<-700&&x>-250)?(a*(1-u)+b*u)*(1-v)+(c*(1-u)+d*u)*v:landAt(x,z);let e=1;for(const[a2,b2,r,k]of ZONES){const dx=x-a2,dz=z-b2;if(dx<r&&dx>-r&&dz<r&&dz>-r)e*=lerp(1,k,ss(r,r*.45,Math.hypot(dx,dz)));}mapE[o]=e;}}

/* The courses all run through the real bay. need = stars to open. ramps: [place along the lap 0..1, side offset, height, length, width] */
const COURSES=[
 {n:'Marina Sprint',d:'Past the moored yachts and out through the harbour gap.',need:0,mood:'noon',laps:3,ai:19.5,w:13,p:[[-110,-446],[0,-458],[108,-446],[122,-416],[44,-398],[8,-352],[70,-292],[150,-250],[80,-190],[-70,-206],[-128,-280],[-70,-334],[-14,-376],[-60,-414],[-120,-420]],r:[[.36,0,2.3,9,7],[.52,-4,2.6,9.5,6.5],[.7,3,2.3,9,7]]},
 {n:'Mangrove Maze',d:'Tight green channels where the lines are narrow and the roots are not soft.',need:3,mood:'green',laps:2,ai:19,w:8,p:[[-676,-70],[-664,-170],[-600,-236],[-545,-222],[-533,-165],[-500,-116],[-468,-96],[-461,-55],[-434,-12],[-370,-10],[-300,-6],[-262,30],[-280,96],[-350,122],[-414,104],[-427,46],[-456,-8],[-520,-8],[-535,40],[-545,104],[-620,112],[-668,40]],r:[[.09,0,2.2,8.5,6],[.49,0,2.4,9,7],[.9,-2,2.6,9.5,6.5]]},
 {n:'Sunset Reef',d:'The biggest natural waves in the bay. Every crest is a ramp.',need:7,mood:'dusk',laps:2,ai:22.5,w:18,p:[[-250,330],[-330,268],[-440,290],[-505,380],[-498,480],[-430,560],[-340,590],[-292,510],[-370,440],[-330,390]],r:[[.25,0,2.6,10,8],[.6,4,2.8,10,7]]},
 {n:'Shipwreck Cove',d:'In through the cliffs, round the wreck and out of the back door.',need:12,mood:'teal',laps:2,ai:22.5,w:12,p:[[236,400],[300,386],[366,396],[414,404],[452,420],[436,468],[430,530],[428,606],[380,660],[296,640],[238,570],[205,480]],r:[[.12,0,2.4,9,7],[.5,0,2.7,10,7],[.75,-4,3,11,7]]},
 {n:'Neon Harbour',d:'After dark, between the cargo cranes and the town lights.',need:18,mood:'night',laps:3,ai:24,w:13,p:[[-110,-446],[40,-456],[200,-448],[340,-466],[408,-446],[404,-400],[340,-352],[240,-334],[130,-338],[40,-352],[2,-384],[-50,-412],[-120,-420]],r:[[.2,3,2.5,9.5,7],[.5,0,2.8,10,7],[.67,-3,2.6,9.5,7]]},
 {n:'Storm Point',d:'Round the lighthouse in weather nobody sensible goes out in.',need:24,mood:'storm',laps:2,ai:25,w:17,p:[[-60,470],[60,480],[190,506],[262,580],[230,670],[130,712],[10,722],[-90,690],[-140,610],[-120,520]],r:[[.3,0,2.8,10.5,8],[.66,3,3,11,8]]},
 {n:'Ember Run',d:'Out along the black beaches, then back through the lava canyon.',need:30,mood:'ember',laps:2,ai:25,w:12,p:[[-748,690],[-742,820],[-772,960],[-850,1090],[-945,1180],[-1012,1150],[-1000,1085],[-962,985],[-928,850],[-934,715],[-900,590],[-860,500],[-790,490],[-752,570]],r:[[.1,0,2.8,10,7.5],[.5,0,2.4,9,7],[.9,3,2.8,10,7]]},
 {n:'Gorge Run',d:'Up one arm of the river, round the lake under the waterfall and down the other.',need:36,mood:'teal',laps:2,ai:25.5,w:12,p:[[-530,-470],[-620,-470],[-668,-530],[-656,-640],[-710,-770],[-642,-900],[-670,-1030],[-590,-1135],[-515,-1180],[-430,-1130],[-368,-1030],[-418,-900],[-342,-770],[-390,-640],[-384,-530],[-440,-472]],r:[[.27,0,2.3,9,7],[.5,0,3,11,8],[.76,0,2.4,9,7]]}];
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
[1,0,2,9,1,1,1,0].forEach((k,i)=>{const c=COURSES[i],a=new Route(c.p),[s]=a.near(c.p[k][0],c.p[k][1],0,a.len/2);c.p=[...c.p.slice(k),...c.p.slice(0,k)];c.r=c.r.map(q=>[((q[0]-s/a.len)%1+1)%1,...q.slice(1)]);});
/* keep every racing line deep enough to ride */
function dredge(){for(const c of COURSES){const r=c.route=new Route(c.p),W=c.w+3;for(const[x,z]of r.pt){const i0=Math.floor(((x-W-8)/MAPS+.5)*MN),i1=Math.ceil(((x+W+8)/MAPS+.5)*MN),j0=Math.floor(((z-W-8)/MAPS+.5)*MN),j1=Math.ceil(((z+W+8)/MAPS+.5)*MN);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const d=Math.hypot(((i+.5)/MN-.5)*MAPS-x,((j+.5)/MN-.5)*MAPS-z),o=j*MN+i;mapH[o]=Math.min(mapH[o],-2.6+Math.max(0,d-W)*.9);}}let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const[x,z]of r.pt){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);}c.box=[x0,z0,x1,z1];}}
/* is this clear of every racing line by m metres? */
const offTrack=(x,z,m)=>COURSES.every(c=>{const b=c.box,w=c.w+m;return x<b[0]-w||x>b[2]+w||z<b[1]-w||z>b[3]+w||c.route.near(x,z,0,c.route.len/2)[1]>w;});
/* floating kicker: x,z = where it starts, h = the way it points */
const mkRamp=(x,z,h,ht,len,w)=>({x,z,h,ht,len,w,s:Math.sin(h),c:Math.cos(h)});
let ramps=[];
function rampAt(x,z){for(const r of ramps){const dx=x-r.x,dz=z-r.z;if(dx*dx+dz*dz>400)continue;const a=dx*r.s+dz*r.c,b=dx*r.c-dz*r.s;if(a>=0&&a<=r.len&&Math.abs(b)<=r.w/2){const t=a/r.len;return{r,t,y:-.12+(r.ht+.12)*Math.pow(t,1.35),g:(r.ht+.12)*1.35*Math.pow(t,.35)/r.len};}}return null;}
/* solid things: circles and turned boxes in a coarse grid */
const OB=new Map(),obs=[];const okey=(i,j)=>i*4096+j;
function solid(o){obs.push(o);const R=o.r||Math.hypot(o.hw,o.hl),i0=Math.floor((o.x-R)/24),i1=Math.floor((o.x+R)/24),j0=Math.floor((o.z-R)/24),j1=Math.floor((o.z+R)/24);for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const k=okey(i,j);(OB.get(k)||OB.set(k,[]).get(k)).push(o);}return o;}
const nearSolids=(x,z)=>OB.get(okey(Math.floor(x/24),Math.floor(z/24)))||[];
const unsolid=f=>{for(let i=obs.length-1;i>=0;i--)if(f(obs[i]))obs.splice(i,1);for(const a of OB.values())for(let i=a.length-1;i>=0;i--)if(f(a[i]))a.splice(i,1);};

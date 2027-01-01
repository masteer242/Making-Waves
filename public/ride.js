/* Making Waves: how a jet ski behaves. The player, the rivals and the free riders all use this same code. */
const GR=12.5;
const newCraft=(x,z,h,st={})=>({x,y:0,z,h,vx:0,vy:0,vz:0,yr:0,pit:0,rol:0,air:0,at:0,flip:0,spin:0,barrel:0,fv:0,sv:0,bv:0,lean:0,stk:.4,boost:0,dv:0,crash:0,inv:0,load:0,cut:0,ps:null,sq:0,grab:null,gb:{},in:{th:0,br:0,st:0,jump:0,boost:0,dive:0},hold:{y:0,x:0},trail:new Trail(),slip:0,wave:0,top:27,acc:11,turn:1,pop:1,tr:1,...st});
const speedOf=c=>Math.hypot(c.vx,c.vz);
/* events the game listens to */
let EV={};
/* boats under way: solid, and their wakes are big enough to jump */
const movers=[];
function surf(c,x,z,wk){let y=eta(x,z);if(wk&&!openSea)for(const m of movers)if(Math.abs(m.x-x)+Math.abs(m.z-z)<150)y+=m.trail.lift(x,z,seaT)*m.wk;if(wk)for(const o of CRAFT)if(o!==c)y+=o.trail.lift(x,z,seaT);return y;}
let CRAFT=[],seaT=0;
function stepCraft(c,dt){const I=c.in,me=c===P;c.inv=Math.max(0,c.inv-dt);c.cut=Math.max(0,c.cut-dt);c.sq=Math.max(0,c.sq-dt*2.4);
  if(c.crash>0){c.crash-=dt;c.boost=0;const k=Math.exp(-1.6*dt);c.vx*=k;c.vz*=k;c.fv=c.sv=c.bv=0;if(c.crash<=0){c.inv=1.8;c.flip=c.spin=c.barrel=0;EV.remount&&EV.remount(c);}}
  const ctl=c.crash<=0,th=ctl?I.th:0,br=ctl?I.br:0,st=ctl?I.st:0,s=Math.sin(c.h),k=Math.cos(c.h);
  const px=c.x,pzz=c.z;let vf=c.vx*s+c.vz*k,vl=c.vx*k-c.vz*s;const sp0=Math.hypot(c.vx,c.vz);
  // the water under the bow, stern and each side
  const b=surf(c,c.x+s*1.25,c.z+k*1.25),a=surf(c,c.x-s*1.25,c.z-k*1.25),l=surf(c,c.x+k*.5,c.z-s*.5),r=surf(c,c.x-k*.5,c.z+s*.5),wk=surf(c,c.x,c.z,1);let W_=(b+a)*.3+(l+r)*.1+wk*.2,sl=(b-a)/2.5,sr=clamp(l-r,-.8,.8),solid_=0;
  const R=c.dv>0?null:rampAt(c.x,c.z);
  if(R){const rel=k*R.r.c+s*R.r.s;if(c.y>=R.y-.75&&(rel>.2||c.air||c.onR)){if(R.y>W_-.25){W_=R.y;sl=R.g*rel;sr=R.g*(s*R.r.c-k*R.r.s)*-1;solid_=1;}}else if(R.y>.45){// hit the side or the back
      const n=[R.r.s,R.r.c],ad=(c.x-R.r.x)*R.r.s+(c.z-R.r.z)*R.r.c,lat=(c.x-R.r.x)*R.r.c-(c.z-R.r.z)*R.r.s;let nx,nz,d;if(R.r.len-ad<R.r.w/2-Math.abs(lat)+.2){nx=n[0];nz=n[1];d=R.r.len-ad+.05;}else{const e=Math.sign(lat);nx=R.r.c*e;nz=-R.r.s*e;d=R.r.w/2-Math.abs(lat)+.05;}c.x+=nx*d;c.z+=nz*d;const vn=c.vx*nx+c.vz*nz;if(vn<0){c.vx-=nx*vn*1.35;c.vz-=nz*vn*1.35;EV.hit&&EV.hit(c,-vn,'ramp');}vf=c.vx*s+c.vz*k;vl=c.vx*k-c.vz*s;}}
  c.onR=solid_;c.rT=solid_?.2:Math.max(0,(c.rT||0)-dt);const ride=solid_?.3:.02+.15*ss(5,17,Math.abs(vf)),yT=W_+ride;let vs=c.ps===null?0:clamp((W_-c.ps)/dt,-22,22);c.ps=W_;c.vs=(c.vs||0)+(vs-(c.vs||0))*(1-Math.exp(-dt*45));vs=c.vs;c.wave+=(Math.min(1,Math.abs(vs)*.25)-c.wave)*dt*3;
  const top=c.top*(c.boost?1.32:1)*(c.cut>0?.5:1)*(c.tr||1);
  if(c.dv>0){// under water: hold the breath, then come up like a cork
    c.dv-=dt;const t=1-c.dv/c.dT,dp=-2.1*Math.sin(Math.min(1,t*1.12)*Math.PI);const y0=c.y;c.y=lerp(c.y,W_+dp,1-Math.exp(-dt*14));c.vy=(c.y-y0)/dt;c.pit+=(clamp(Math.cos(t*Math.PI)*-.75,-.75,.75)-c.pit)*(1-Math.exp(-dt*7));c.rol*=Math.exp(-dt*6);const q=Math.exp(-dt*.16);c.vx*=q;c.vz*=q;c.h+=-st*1.1*dt;const v=speedOf(c);c.vx=Math.sin(c.h)*v;c.vz=Math.cos(c.h)*v;
    if(c.dv<=0){c.dv=0;c.air=1;c.at=0;c.y=W_+.25;c.vy=6.2+v*.17*c.pop;c.flip=c.spin=c.barrel=c.fv=c.sv=c.bv=0;c.hold={y:th-br,x:st};c.popd=1;EV.surface&&EV.surface(c);}}
  else if(!c.air){// afloat
    const dq=yT-c.y;let ay=-GR+(dq>-.3?Math.max(0,95*(dq+GR/95)):0);ay+=(vs>c.vy?13:solid_?6:2.2)*(vs-c.vy);if(solid_){if(c.y<yT){c.y=yT;c.vy=Math.max(c.vy,vs);}}c.vy+=ay*dt;c.y+=c.vy*dt;if(c.y<yT-.75){c.y=yT-.75;c.vy=Math.max(c.vy,vs);}
    const drift=c.y-yT;
    // the pump only pushes, and only steers, when it is in the water
    const wet=drift<.3?1:0,rate=c.acc*(c.boost?1.55:1);if(wet){vf+=(th*rate*Math.max(-1,1-Math.pow(Math.max(0,vf)/top,2))-(1-th)*.42*vf*.55-br*(vf>1?9.5:vf>-4?4:0)-GR*sl*(solid_?.3:.5))*dt;if(vf>top)vf-=(vf-top)*1.2*dt;}
    const lat=2.1+1.5*c.turn+(br?-.7:0);vl=vl*Math.exp(-lat*dt)-GR*sr*.18*dt;c.slip=vl;
    const as=c.assist===undefined?.62:c.assist,au=(as+(1-as)*th)*ss(0,3.5,Math.abs(vf)+th*5)*wet,yr=-st*au*lerp(2.35,1.22,ss(3,27,Math.abs(vf)))*(.82+.18*c.turn)*(br&&vf>4?1.35:1)*(vf<-.5?-1:1);c.yr+=(yr-c.yr)*(1-Math.exp(-7*dt));c.h+=c.yr*dt;if(Math.abs(st)>.1&&vf>8)vf-=vf*Math.abs(st)*.05*dt;
    const ns=Math.sin(c.h),nk=Math.cos(c.h);c.vx=ns*vf+nk*vl;c.vz=nk*vf-ns*vl;
    c.lean+=(st*(.35+.65*ss(3,18,Math.abs(vf)))-c.lean)*(1-Math.exp(-7*dt));const tp=Math.atan(sl)+.1*ss(3,9,vf)*(1-ss(10,22,vf))+(th?.03:0)-br*.05-c.load*.05,tr=Math.atan(sr)*.75+c.lean*.4;const kf=1-Math.exp(-(solid_?16:9)*dt);c.pit+=(tp-c.pit)*kf;c.rol+=(tr-c.rol)*kf;
    if(ctl){if(I.jump)c.load=Math.min(1,c.load+dt*1.9);else if(c.load>0){const q=c.load;c.load=0;c.vy=Math.max(c.vy,vs*.7)+(3.2+3.4*q)*c.pop;c.y+=.06;leave(c,th,br,st);EV.jump&&EV.jump(c,q);}
      if(I.dive&&vf>8&&!solid_&&c.inv<=1.7){startDive(c,1.35);}}
    if(!c.air&&!c.dv&&drift>.34&&c.vy>vs-1){leave(c,th,br,st);if(c.vy>2.2)EV.launch&&EV.launch(c);}}
  else{// flying
    c.at+=dt;c.vy-=GR*dt;c.y+=c.vy*dt;c.slip=0;if(ctl)airTricks(c,dt,th,br,st);c.pit+=(clamp(Math.atan2(c.vy,Math.max(6,Math.abs(vf)))*.55,-.5,.7)-c.pit)*(1-Math.exp(-2.6*dt));c.rol*=Math.exp(-2.4*dt);c.lean*=Math.exp(-3*dt);
    if(c.y<=yT&&c.vy<vs+.5&&c.at>.03)touch(c,W_,vs,yT);}
  c.x+=c.vx*dt;c.z+=c.vz*dt;
  if(!openSea&&!c.air)whirlPull(c,dt);
  // boost
  c.boost=ctl&&I.boost&&c.stk>0&&(th||c.air)?1:0;if(c.boost)c.stk=Math.max(0,c.stk-dt*(.3/(c.tank||1)));else if(c.regen)c.stk=Math.min(1,c.stk+dt*.045);
  if(c.dv<=0||H(c.x,c.z)>-2.4)shoreline(c,px,pzz,dt);if(c.dv<=0)hitThings(c,dt);if(!openSea)bounds(c,dt);c.trail.mark(c.x,c.z,c.h,c.air||c.dv>0?0:Math.max(0,vf),seaT);}
function leave(c,th,br,st){c.air=1;c.at=0;c.flip=c.spin=c.barrel=c.fv=c.sv=c.bv=0;c.gb={};c.grab=null;c.hold={y:th-br,x:st};c.y0=c.y;c.x0=c.x;c.z0=c.z;c.offR=c.rT>0?1:0;c.popd=0;c.peak=c.y;}
function startDive(c,t){c.dv=c.dT=t;c.air=0;EV.dive&&EV.dive(c);}
/* In the air a key that was already down at take-off is ignored until you let go, so holding the throttle never flips you */
function airTricks(c,dt,th,br,st){const I=c.in;c.peak=Math.max(c.peak||0,c.y);let y=th-br;if(c.hold.y&&Math.sign(y)===Math.sign(c.hold.y))y=0;else if(!y)c.hold.y=0;let x=st;if(c.hold.x&&Math.sign(x)===Math.sign(c.hold.x)&&c.at<.16)x=0;const sp=(5.6+.5*(c.spn||0)),rl=I.jump&&c.at>.12;
  const ax=(ang,vel,want,half)=>{if(want)vel+=(want*sp-vel)*(1-Math.exp(-9*dt));else{const st_=half?Math.PI:TAU,to=Math.round((ang+vel*.14)/st_)*st_,d=to-ang;vel+=(clamp(d*9,-6.4,6.4)-vel)*(1-Math.exp(-10*dt));}return[ang+vel*dt,vel];};
  [c.flip,c.fv]=ax(c.flip,c.fv,y,0);[c.spin,c.sv]=ax(c.spin,c.sv,rl?0:-x,1);[c.barrel,c.bv]=ax(c.barrel,c.bv,rl?x:0,0);
  if(c.grab)c.gb[c.grab]=(c.gb[c.grab]||0)+dt;}
function touch(c,W_,vs,yT){const ef=adiff(c.flip,0),er=adiff(c.barrel,0),hs=Math.round(c.spin/Math.PI),es=c.spin-hs*Math.PI,imp=clamp((vs-c.vy)/15,0,1.4),at=c.at;c.air=0;const bad=Math.abs(ef)>1.12||Math.abs(er)>1.05;
  if(c.in.dive&&(ef>-.6&&ef<1.7)&&Math.abs(er)<1.2){finish_(c,hs,es);c.y=yT;EV.land&&EV.land(c,{at,imp,ef:.0,er:0,es:0,dive:1});startDive(c,1.5);return;}
  if(bad&&c.crash<=0&&c.inv<=0&&at>.35){c.y=yT;c.vy=0;EV.crash&&EV.crash(c,'Landed badly');return;}
  if(EV.land)EV.land(c,{at,imp,ef,er,es,hs});c.pit=clamp(c.pit-ef,-.9,.9);c.rol=clamp(c.rol+er,-.8,.8);finish_(c,hs,es);c.y=yT-.02;c.vy=vs+(vs-c.vy)*.1*(at>.5?1:0);c.sq=Math.max(c.sq,imp);const q=1-.1*imp;c.vx*=q;c.vz*=q;if(hs%2){c.vx*=.55;c.vz*=.55;}}
function finish_(c,hs,es){if(hs%2||Math.abs(es)>.05)c.h+=(hs%2?Math.PI:0)+es;c.trk={f:c.flip,s:c.spin,b:c.barrel};c.flip=c.spin=c.barrel=c.fv=c.sv=c.bv=0;}
/* running aground */
function shoreline(c,px,pzz,dt){const h=H(c.x,c.z);if(h<-.62)return;const e=1.6,gx=(H(c.x+e,c.z)-H(c.x-e,c.z))/(2*e),gz=(H(c.x,c.z+e)-H(c.x,c.z-e))/(2*e),g=Math.hypot(gx,gz)+1e-4,nx=-gx/g,nz=-gz/g;if(c.y>h+.6&&h<.9)return;const vn=c.vx*nx+c.vz*nz;
  if(h>-.35){const d=Math.min(1.2,(h+.35)/Math.max(.12,g));c.x+=nx*d;c.z+=nz*d;}if(vn<0){const hard=g>.5;if(hard&&-vn>11&&c.crash<=0&&c.inv<=0&&c===P){EV.crash&&EV.crash(c,'Hit the rocks');}else if(-vn>4)EV.hit&&EV.hit(c,-vn*(hard?1:.4),hard?'rock':'sand');c.vx-=nx*vn*(hard?1.3:1.04);c.vz-=nz*vn*(hard?1.3:1.04);}
  const q=Math.exp(-dt*(h>-.4?2.2:.6));c.vx*=q;c.vz*=q;c.y=Math.max(c.y,Math.min(h+.35,c.y+.5));if(c.air&&c.y<=h+.4){c.air=0;c.vy=0;finish_(c,0,0);}}
const TOPS={pier:1.35,boat:1.7,buoy:1.5,root:2.4,wreck:4.5,quay:9,ship:9};
function hitThings(c,dt){for(const o of movers.length&&!openSea?[...nearSolids(c.x,c.z),...movers]:nearSolids(c.x,c.z)){if(o.off)continue;let nx,nz,d;if(o.r){const dx=c.x-o.x,dz=c.z-o.z,q=Math.hypot(dx,dz)||.01;d=o.r+.72-q;if(d<=0){if(o.r<4&&d>-1.5&&c===P)EV.near&&EV.near(o);continue;}nx=dx/q;nz=dz/q;}
    else{const dx=c.x-o.x,dz=c.z-o.z,a=dx*o.s+dz*o.c,b=dx*o.c-dz*o.s,ex=o.hw+.7-Math.abs(b),ez=o.hl+.7-Math.abs(a);if(ex<=0||ez<=0)continue;if(ex<ez){const e=Math.sign(b);nx=o.c*e;nz=-o.s*e;d=ex;}else{const e=Math.sign(a);nx=o.s*e;nz=o.c*e;d=ez;}}
    if(c.y>(o.top||TOPS[o.k]||o.r||1.5))continue;const vn=c.vx*nx+c.vz*nz;c.x+=nx*Math.min(d,1.5);c.z+=nz*Math.min(d,1.5);if(vn<0){const soft=o.k==='buoy';if(!soft&&-vn>9.5&&c.crash<=0&&c.inv<=0&&c===P)EV.crash&&EV.crash(c,o.k==='boat'||o.k==='ship'?'Hit a boat':o.k==='pier'?'Hit the pier':'Wiped out');else EV.hit&&EV.hit(c,-vn,o.k,o);const q=soft?.5:1.35;c.vx-=nx*vn*q;c.vz-=nz*vn*q;if(c.air&&!soft){c.vx+=nx*2;c.vz+=nz*2;}}}
  for(const o of CRAFT){if(o===c||o.gone||o.dv>0)continue;const dx=c.x-o.x,dz=c.z-o.z,q=Math.hypot(dx,dz);if(q>1.9||q<.01||Math.abs(c.y-o.y)>1.1)continue;const nx=dx/q,nz=dz/q,d=1.9-q,rv=(c.vx-o.vx)*nx+(c.vz-o.vz)*nz;c.x+=nx*d*.5;c.z+=nz*d*.5;if(rv<0){c.vx-=nx*rv*.62;c.vz-=nz*rv*.62;if(!o.net){o.vx+=nx*rv*.55;o.vz+=nz*rv*.55;}EV.hit&&(c===P||o===P)&&EV.hit(P,-rv*.6,'ski',o);}}}
function bounds(c,dt){let x=0,z=0;if(Math.abs(c.x)>1690)x=-Math.sign(c.x)*(Math.abs(c.x)-1690);if(c.z>1690)z=1690-c.z;if(c.z<-1690)z=-1690-c.z;if(x||z){c.vx+=clamp(x*.5,-24,24)*dt;c.vz+=clamp(z*.5,-24,24)*dt;const m=Math.hypot(x,z);if(m>55){const q=Math.exp(-dt*3);c.vx*=q;c.vz*=q;c.x+=x/m*dt*8;c.z+=z/m*dt*8;}EV.edge&&c===P&&EV.edge();}}

/* the whirlpool drags you round and in. Ride with it and it slings you out faster */
function whirlPull(c,dt){const dx=c.x-WH.x,dz=c.z-WH.z,d=Math.hypot(dx,dz);if(d>95||d<1)return;const k=ss(95,18,d)*(d<8?.3:1),tx=-dz/d,tz=dx/d;c.vx+=(tx*9-dx/d*5.2)*k*dt;c.vz+=(tz*9-dz/d*5.2)*k*dt;if(c===P)EV.whirl&&EV.whirl(k,(c.vx*tx+c.vz*tz));}
/* ---------- Rivals: they steer real craft, so they drift wide, hit waves and get it wrong ---------- */
const RIV=[['Klara',{id:0,sty:'clean'}],['Dimitri',{id:1,sty:'bully'}],['Suki',{id:3,sty:'stunt'}],['Old Bosun',{id:4,sty:'steady'}],['Amara',{id:2,sty:'clean'}],['Rafa',{id:3,sty:'wild'}],['Freya',{id:5,sty:'stunt'}]];
const RLOOK=[{skin:'#efc6a4',hair:'#c79a4b',hs:'pony',f:1,age:28,suit:'#8f1f1c',trim:'#f4efe6'},{skin:'#dca27c',hair:'#2a1d14',hs:'short',beard:.7,age:39,h:1.05,sh:1.12,bk:1.12,wa:1.08,suit:'#1b1e25',trim:'#f2b41c'},{skin:'#e8bd96',hair:'#6b2f7a',hs:'crop',f:1,age:22,h:.94,sh:.92,suit:'#4b2a80',trim:'#f0e9ff'},{skin:'#c98f6b',hair:'#d8d8d2',hs:'cap',beard:1,age:66,wa:1.2,bk:1.12,suit:'#132238',trim:'#e8641b'},{skin:'#4f3121',hair:'#120d0a',hs:'helm',f:1,age:30,suit:'#16557f',trim:'#ffe14d'},{skin:'#b57e56',hair:'#17110d',hs:'long',age:25,h:1.03,bk:.95,suit:'#7f1f52',trim:'#ffffff'},{skin:'#f1cdb0',hair:'#a8431f',hs:'pony',f:1,age:33,h:1.04,suit:'#3e4a24',trim:'#e8e0c8'}];
class AI{constructor(i,route,s,u,o={}){this.i=i;this.name=RIV[i][0];this.sty=RIV[i][1].sty;this.route=route;const p=route.at(s),h=route.head(s);const c=this.c=newCraft(p[0]+Math.cos(h)*u,p[1]-Math.sin(h)*u,h,{turn:1.6,pop:1,assist:1,acc:12});c.y=eta(c.x,c.z);c.ai=this;this.s=s;this.u=u;this.u0=u;this.lap=0;this.base=o.v||20;this.w=o.w||10;this.k=o.k===undefined?1:o.k;this.t=rnd(0,9);this.err=0;this.ne=rnd(4,14);this.stuck=0;this.done=0;this.amb=o.amb;
    this.ski=new Ski({a:RIVSKI[i][0],b:RIVSKI[i][1],s:'#1b1f25',w:[1,1.02,.93,1,.96,.94,1][i],h:1,fin:i%3===1},[21,33,88,4,16,71,55][i],1);const L={n:'r'+i,eye:'#3a2618',h:1,sh:1,wa:1,hp:1,bk:1,vest:RIVSKI[i][1],vtrim:'#1b1f25',...RLOOK[i]};if(L.f){L.sh=.93;L.wa=.9;L.bk=.94;L.hp=1.03;}this.r=new Rider(L,1);this.ski.root.add(this.r.root);scene.add(this.ski.root);this.col=RIVSKI[i][0];}
  prog(){return this.lap*this.route.len+this.s;}
  think(dt,go){const c=this.c,R=this.route;this.t+=dt;const[ns,off]=R.near(c.x,c.z,this.s,50);let d=ns-this.s;if(d>R.len/2)d-=R.len;if(d<-R.len/2)d+=R.len;let s=this.s+d;if(s>=R.len){s-=R.len;this.lap++;}if(s<0){s+=R.len;this.lap--;}this.s=s;const I=c.in;if(!go){I.th=I.br=I.st=I.boost=0;return;}
    const v=speedOf(c);this.ne-=dt;if(this.ne<0){this.ne=rnd(6,18)*(this.sty==='steady'?1.7:this.sty==='wild'?.6:1);this.err=rnd(.5,1.1);this.ek=rnd(-1,1);if(Math.random()<.5)this.u0=clamp(this.u0+rnd(-4,4),-this.w*.6,this.w*.6);}this.err=Math.max(0,this.err-dt);
    let u=this.u0+Math.sin(this.t*.3+this.i)*this.w*.14;const la=7+v*.62,cv=R.curve(this.s+la*.7);u=clamp(u+clamp(cv*90,-1,1)*this.w*.42,-this.w*.72,this.w*.72);if(this.sty==='bully'&&!this.amb&&Math.abs(P.x-c.x)+Math.abs(P.z-c.z)<9){const h=R.head(this.s);u=clamp((P.x-c.x)*Math.cos(h)-(P.z-c.z)*Math.sin(h)+this.uNow(),-this.w*.7,this.w*.7);}
    for(const r of ramps){const dd=Math.hypot(r.x-c.x,r.z-c.z);if(dd<34&&this.sty!=='steady'){const h=R.head(this.s);const f=(r.x-c.x)*Math.sin(h)+(r.z-c.z)*Math.cos(h);if(f>3&&(this.i%3!==1)){u=(r.x-R.at(this.s+f)[0])*Math.cos(h)-(r.z-R.at(this.s+f)[1])*Math.sin(h);}}}
    if(this.err>0)u+=this.ek*4;const p=R.at(this.s+la),hh=R.head(this.s+la),tx=p[0]+Math.cos(hh)*u,tz=p[1]-Math.sin(hh)*u,e=adiff(Math.atan2(tx-c.x,tz-c.z),c.h);I.st=clamp(-e*2.6,-1,1);
    let mk=0;for(let q=4;q<la*1.9;q+=5)mk=Math.max(mk,Math.abs(R.curve(this.s+q)));const vm=Math.min(this.base*this.k,Math.sqrt(19/Math.max(.004,mk))),lim=vm*(this.err>0&&this.ek>.3?.8:1);I.th=v<lim?1:0;I.br=v>lim+4||(Math.abs(e)>1.3&&v>8)?1:0;c.top=Math.max(12,this.base*this.k*1.04);I.boost=0;
    // stuck on something: put back on the line
    this.sl=(this.sl||0)+dt;if(this.sl>2.4){this.sl=0;if(Math.abs(this.prog()-(this.pp||-99))<4||off>this.w+26){const q=R.at(this.s+6),h=R.head(this.s+6);Object.assign(c,{x:q[0],z:q[1],h,vx:Math.sin(h)*8,vz:Math.cos(h)*8,air:0,ps:null});c.y=eta(c.x,c.z);}this.pp=this.prog();}
    if(c.air&&c.at<.04&&c.vy>5&&!this.tk&&(this.sty==='stunt'||Math.random()<.35)){const T_=(c.vy+Math.sqrt(c.vy*c.vy+2*GR*Math.max(0,c.y)))/GR;if(T_>.95)this.tk={v:TAU/(T_*.86),k:Math.random()<.6?'flip':'barrel',g:pick(GRABS),d:Math.random()<.5?-1:1};}if(!c.air)this.tk=null;}
  uNow(){const h=this.route.head(this.s),p=this.route.at(this.s);return(this.c.x-p[0])*Math.cos(h)-(this.c.z-p[1])*Math.sin(h);}
  step(dt,go){this.think(dt,go);stepCraft(this.c,dt);const c=this.c;if(this.tk&&c.air){const a=c.at*this.tk.v;if(a<TAU)c[this.tk.k]=a*this.tk.d;else c[this.tk.k]=0;c.fv=c.bv=0;}}
  pose(dt){poseCraft(this.c,this.ski,this.r,dt,this.tk&&this.c.air&&this.c.at>.2?this.tk.g:null);}
  dispose(){this.ski.dispose();this.r.dispose();}}
/* put a craft and its rider on screen */
function poseCraft(c,ski,r,dt,trick){const g=ski.root;g.position.set(c.x,c.y,c.z);const vib=c.air||c.crash>0?0:Math.min(1,speedOf(c)/25)*.006;g.rotation.set(-c.pit+vib*Math.sin(time*61),c.h,c.rol+vib*Math.cos(time*47),'YXZ');
  if(c.flip||c.spin||c.barrel){_q.setFromEuler(_e.set(c.flip,0,0));_q1.setFromAxisAngle(_v.set(0,1,0),c.spin);_q2.setFromAxisAngle(_v.set(0,0,1),c.barrel);g.quaternion.multiply(_q1).multiply(_q).multiply(_q2);const up=.45*(1-Math.cos(c.flip))/2+.45*(1-Math.cos(c.barrel))/2;g.position.y+=up;}
  ski.steer(-c.in.st*.9);if(r.free)return;const v=speedOf(c),th=c.in.th;let p=trick||(c.dv>0?'dive':c.load>.05?'load':c.air?'air':c.boost||v>21?'race':v>9?'stand':v>3?'cruise':'sit');if(c.cheer)p='cheer';r.update(dt,p,trick?13:9,{lean:c.lean,steer:-c.in.st*.9,sp:v,vy:c.vy,sq:c.sq+(c.air?0:clamp(-c.vs*.04,-.1,.25)),look:c.lookAt!==undefined?c.lookAt:undefined,calm:v<3});}

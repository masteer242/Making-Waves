/* Making Waves: audio engine. Everything is generated live: no recordings.
   engine + water foley + effects -> dry and bay echo -> low-pass "world" filter (closes underwater) -> limiter
   To use your own recordings, put files beside the game and name them here, e.g. splash:'sounds/splash.mp3'. Keys are the names in sfx below. */
const SAMPLES={};
let AC,master,world,fxBus,musBus,musVol,musLP,verb,nB;const loops={},SAM={},BUF={},ENG=[];
function audio(){if(AC){AC.state==='suspended'&&AC.resume();return;}try{AC=new(window.AudioContext||window.webkitAudioContext)();}catch(e){return;}
  const G_=(v,to)=>{const g=AC.createGain();g.gain.value=v;to&&g.connect(to);return g;},F_=(t,f,q,to)=>{const b=AC.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;to&&b.connect(to);return b;};
  const lim=AC.createDynamicsCompressor();lim.threshold.value=-10;lim.ratio.value=8;lim.attack.value=.004;lim.release.value=.18;lim.connect(AC.destination);
  master=G_(S.set.fx,lim);world=F_('lowpass',18000,.4,master);fxBus=G_(1.5,world);musVol=G_(S.set.mus,lim);musLP=F_('lowpass',1400,.7,musVol);musBus=G_(1.35,musLP);
  const sr=AC.sampleRate,R_=Math.random,rnB=(s,f,ch=1)=>{const b=AC.createBuffer(ch,sr*s|0,sr);for(let c=0;c<ch;c++)f(b.getChannelData(c));return b;};
  nB=rnB(3,d=>{for(let i=0;i<d.length;i++)d[i]=R_()*2-1;});
  verb=AC.createConvolver();verb.buffer=rnB(2.6,d=>{for(let i=0;i<d.length;i++){const t=i/sr;d[i]=(R_()*2-1)*Math.pow(1-t/2.6,3.4)*.3;}for(const[t,a]of[[.12,.45],[.29,.3],[.52,.16]]){const o=(t+R_()*.02)*sr|0;for(let i=0;i<500;i++)d[o+i]+=(R_()*2-1)*a*Math.exp(-i/130);}},2);const vr=G_(.3,world);F_('highpass',240,.5,vr);const vh=F_('lowpass',3800,.4,vr);verb.connect(vh);musBus.connect(G_(.14,verb));
  const weave=(sec,f)=>{const n=sec*sr|0,x=sr*.25|0,b=AC.createBuffer(2,n,sr);for(let c=0;c<2;c++){const t=new Float32Array(n+x);f(t,c);const d=b.getChannelData(c);d.set(t.subarray(0,n));for(let i=0;i<x;i++){const k=i/x;d[i]=t[i]*Math.sqrt(k)+t[n+i]*Math.sqrt(1-k);}let p=0;for(const v of d)p+=v*v;p=.16/Math.sqrt(p/n);for(let i=0;i<n;i++)d[i]*=p;}return b;};
  const rough=(d,rate,depth)=>{let g=1,to=1,n=0;for(let i=0;i<d.length;i++){if(--n<=0){to=1-depth+R_()*depth*2;n=sr/rate*(.3+R_()*1.4);}g+=(to-g)*.012;d[i]*=g;}};
  /* textures: hull hiss, bubbling wash, fine spray, slaps, wind, rain, lapping shore */
  const bub=(d,n,f0,f1,a)=>{for(let k=0;k<d.length/sr*n;k++){const o=R_()*d.length|0,f=f0+R_()*(f1-f0),l=sr*(.008+R_()*.03)|0,g=a*R_()*R_();for(let i=0;i<l&&o+i<d.length;i++)d[o+i]+=Math.sin(i/sr*(f+f*.9*i/l)*6.283)*g*Math.sin(Math.PI*i/l);}};
  BUF.hull=weave(5.3,d=>{let a=0,b=0;for(let i=0;i<d.length;i++){const w=R_()*2-1;a+=(w-a)*.38;b+=(w-b)*.04;d[i]=a-b*.8;}rough(d,40,.4);bub(d,240,500,2400,.9);});
  BUF.wash=weave(6.1,d=>{let a=0,b=0;for(let i=0;i<d.length;i++){const w=R_()*2-1;a+=(w-a)*.12;b+=(a-b)*.35;d[i]=b*1.6;}rough(d,9,.5);bub(d,170,180,900,1.3);});
  BUF.spray=weave(4.7,d=>{for(let k=0;k<d.length/sr*1500;k++){const o=R_()*d.length|0,l=4+R_()*46|0,g=Math.pow(R_(),3);for(let i=0;i<l&&o+i<d.length;i++)d[o+i]+=(R_()*2-1)*g*(1-i/l);}rough(d,26,.4);});
  BUF.slap=weave(5.9,d=>{let t=0;while(t<d.length){const l=sr*.09|0,f=70+R_()*80,g=.2+R_()*R_();let z=0;for(let i=0;i<l&&t+i<d.length;i++){z+=((R_()*2-1)-z)*.2;d[t+i|0]+=(Math.sin(i/sr*f*6.283)*.8*Math.exp(-i/sr*60)+z*1.5*Math.exp(-i/sr*36))*g;}t+=sr*(.07+R_()*.2);}});
  BUF.air=weave(7.3,d=>{let a=0,b=0,c=0;for(let i=0;i<d.length;i++){const w=R_()*2-1;a=.997*a+w*.03;b=.97*b+w*.09;c=.8*c+w*.2;d[i]=a*1.6+b*.8+c*.22;}rough(d,3.2,.28);});
  BUF.shore=weave(9.1,d=>{let a=0;for(let i=0;i<d.length;i++){const t=i/sr,w=R_()*2-1;a+=(w-a)*.2;d[i]=(a+.2*w)*(.25+Math.pow(.5+.5*Math.sin(t*TAU/4.55),3));}bub(d,40,300,1200,.5);});
  // exhaust: a two-stroke cylinder firing loop, recorded once and then pitched
  BUF.fire=weave(2,d=>{const f=50;let t=0;while(t<d.length){const l=sr/f,g=.75+R_()*.5;let z=0;for(let i=0;i<l*1.6&&t+i<d.length;i++){z+=((R_()*2-1)-z)*.35;d[t+i|0]+=(Math.sin(i/sr*170*6.283)*.9+Math.sin(i/sr*395*6.283)*.35+z*.9)*g*Math.exp(-i/sr*150);}t+=l*(.985+R_()*.03);}});
  const mk=(k,buf,type,f,q,bus=world,rate=1)=>{const s=AC.createBufferSource(),b=F_(type,f,q),p=AC.createStereoPanner?AC.createStereoPanner():G_(1),g=G_(0,p);s.buffer=buf;s.loop=true;s.playbackRate.value=rate;s.connect(b).connect(g);p.connect(bus);s.start(0,Math.random()*2);loops[k]={g,b,s,p};};
  const dry=G_(1.5,world);mk('hull',BUF.hull,'highpass',220,.3,dry);mk('wash',BUF.wash,'lowpass',2600,.3,dry);mk('spray',BUF.spray,'highpass',1800,.3,dry);mk('slap',BUF.slap,'lowpass',1500,.3,dry);mk('wind',BUF.air,'highpass',70,.3,dry);mk('rush',BUF.air,'highpass',1300,.3,dry,1.3);
  mk('eng',BUF.fire,'lowpass',1500,.8,dry);mk('eng2',BUF.fire,'bandpass',900,.7,dry,2.01);mk('riv',BUF.fire,'lowpass',1300,.7,dry);mk('riv2',BUF.fire,'lowpass',1100,.7,dry,.9);mk('shore',BUF.shore,'lowpass',3800,.3,dry);mk('rumble',nB,'lowpass',95,.7,fxBus,.5);mk('roar',nB,'bandpass',300,.6,fxBus,.6);mk('rain',BUF.spray,'highpass',2600,.3,dry,1.3);mk('crowd',nB,'bandpass',880,1.1,fxBus,.8);mk('under',BUF.wash,'lowpass',420,.8,dry,.6);
  {const o=AC.createOscillator(),g=G_(0,dry);o.type='triangle';o.frequency.value=300;o.connect(g);o.start();loops.pump={g,o};}
  for(const k in SAMPLES)fetch(SAMPLES[k]).then(r=>r.arrayBuffer()).then(b=>AC.decodeAudioData(b)).then(b=>SAM[k]=b).catch(()=>{});}
const pitch=(k,r)=>{const l=loops[k];l&&l.s&&l.s.playbackRate.setTargetAtTime(r,AC.currentTime,.05);};
const loop=(k,v,f,t=.07)=>{const l=loops[k];if(!l)return;l.g.gain.setTargetAtTime(v,AC.currentTime,t);f&&l.b.frequency.setTargetAtTime(f,AC.currentTime,.1);};
const panTo=(k,v)=>{const l=loops[k];l&&l.p.pan&&l.p.pan.setTargetAtTime(clamp(v,-1,1),AC.currentTime,.08);};
function out(g,wet=.4,bus=fxBus){g.connect(bus);if(wet&&bus===fxBus){const w=AC.createGain();w.gain.value=wet;g.connect(w).connect(verb);}}
function tone(f,t=.12,type='sine',v=.2,to=f,at=0,wet=.3,bus=fxBus,att=.002){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime+Math.max(0,at);o.type=type;o.frequency.setValueAtTime(f,n);if(to!==f)o.frequency.exponentialRampToValueAtTime(Math.max(20,to),n+t);g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(v,n+att);g.gain.exponentialRampToValueAtTime(.0005,n+t);o.connect(g);out(g,wet,bus);o.start(n);o.stop(n+t+.02);}
function hiss(t=.15,f=1200,v=.3,at=0,{to=f,q=.8,type='bandpass',buf=nB,wet=.4,bus=fxBus,rate=1,pan=0}={}){if(!AC)return;const s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain(),n=AC.currentTime+Math.max(0,at);s.buffer=buf;s.playbackRate.value=rate;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,n);if(to!==f)b.frequency.exponentialRampToValueAtTime(to,n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0005,n+t);let e=s.connect(b).connect(g);if(pan&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=pan;e=g.connect(p);}out(e,wet,bus);s.start(n,Math.random());s.stop(n+t+.02);}
/* a dry burst cut from one of the baked textures: soft attack, natural decay */
function grit(k,t,v,at=0,{att=.006,hp=120,lp=16000,pan=0,rate=1,wet=.05}={}){if(!AC||!BUF[k])return;const s=AC.createBufferSource(),g=AC.createGain(),a=AC.createBiquadFilter(),b=AC.createBiquadFilter(),n=AC.currentTime+Math.max(0,at);s.buffer=BUF[k];s.playbackRate.value=rate;a.type='highpass';a.frequency.value=hp;a.Q.value=.3;b.type='lowpass';b.frequency.value=lp;b.Q.value=.3;g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(v,n+att);g.gain.setTargetAtTime(0,n+att,t/3.2);let e=s.connect(a).connect(b).connect(g);if(pan&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=pan;e=g.connect(p);}out(e,wet);s.start(n,Math.random()*3.5);s.stop(n+att+t*1.7);}
/* close the filter over everything, then let it breathe back */
function muffle(f,hold=.25,back=1.2){if(!AC)return;const n=AC.currentTime,p=world.frequency;p.cancelScheduledValues(n);p.setValueAtTime(Math.max(60,p.value),n);p.exponentialRampToValueAtTime(f,n+.05);p.setValueAtTime(f,n+.05+hold);p.exponentialRampToValueAtTime(18000,n+.05+hold+back);}
const thud=(v,at=0,f=72)=>{tone(f,.13,'sine',v,f*.6,at,.05,fxBus,.003);grit('wash',.16,v*1.5,at,{lp:900,hp:40});};
let coinN=0,coinT=0;
const sfx={
 click(){tone(1500,.04,'sine',.08,900,0,0);hiss(.03,3200,.08,0,{wet:0});},
 coin(){const n=performance.now();coinN=n-coinT<700?Math.min(coinN+1,12):0;coinT=n;const f=880*Math.pow(2,[0,2,4,7,9,12,14,16,19,21,24,26,28][coinN]/12);tone(f,.5,'sine',.09);tone(f*2.76,.22,'sine',.035);hiss(.03,8000,.08);},
 jump(){grit('spray',.3,1.4,0,{hp:600});grit('wash',.25,1.2,.01);},
 land(v){thud(.5+v*.5,0,rnd(58,72));grit('slap',.3,2.4+v*2,0,{lp:2200});grit('wash',.6+v*.6,2+v*1.6,.02);grit('spray',.7+v*.9,1+v*1.3,.06,{hp:900,wet:.3});if(v>.7)grit('spray',1.6,.6,.3,{hp:1400,wet:.5});},
 splash(v=1){grit('wash',.7,2.4*v,0,{lp:2400});grit('spray',1,1.5*v,.05,{hp:900,wet:.4});thud(.4*v,0,80);},
 plip(){grit('wash',.3,1.6,0);grit('spray',.5,.9,.03,{hp:1200});tone(1900,.09,'sine',.03,2600,.05,.6);},
 trick(n){[0,4,7,12].forEach((s,i)=>tone(392*Math.pow(2,(s+Math.min(n,8))/12),.5,'triangle',.1,undefined,i*.05,.6));},
 perfect(){[784,1175,1568,2349].forEach((f,i)=>tone(f,.9-i*.1,'sine',.09,f,i*.055,.9));},
 crash(){thud(.95,0,58);grit('slap',.4,4,0);grit('wash',1.2,3.4,.03,{lp:2600});grit('spray',1.4,2,.08,{hp:700,wet:.4});muffle(420,.5,1.2);},
 bump(v=1){thud(.55*v,0,96);hiss(.05,700,.45*v,0,{q:1.2,wet:.1});grit('slap',.12,1.6*v,0);},
 near(){hiss(.32,900,.5,0,{to:3800,q:1.4,pan:rnd(-.8,.8)});tone(1400,.12,'sine',.05,2000);},
 gate(){tone(660,.3,'triangle',.12);tone(990,.4,'triangle',.11,990,.07);},
 miss(){tone(240,.3,'square',.09,170);tone(180,.4,'square',.08,120,.14);},
 boost(){thud(.6,0,58);grit('spray',.5,1.8,0,{hp:300});hiss(.75,1400,.3,.02,{q:.3,wet:.15,to:3000});},
 dive(){grit('wash',.9,3,0,{lp:1600});thud(.5,0,60);for(let i=0;i<9;i++)tone(rnd(180,420),.12,'sine',.07,rnd(500,900),.15+i*.07,.1);},
 surface(){grit('wash',.6,2.4,0);grit('spray',1.1,2,.03,{hp:700,wet:.3});},
 bank(){[523,659,784,1047].forEach((f,i)=>tone(f,.5,'triangle',.12,f,i*.06,.6));},
 count(){tone(440,.35,'triangle',.22);tone(880,.2,'sine',.07);},go(){tone(880,.8,'triangle',.22);tone(1320,.7,'sine',.09);hiss(.6,1800,.18,0,{to:5000});},
 star(i){tone(784*Math.pow(1.26,i),.9,'triangle',.18,undefined,0,.8);tone(1568*Math.pow(1.26,i),.6,'sine',.06,undefined,.03,.8);},
 win(){[523,659,784,1047,1319].forEach((f,i)=>{tone(f,.9,'triangle',.15,f,i*.1,.7);tone(f/2,.7,'sawtooth',.035,f/2,i*.1,.5);});},
 no(){tone(200,.18,'square',.1,130);},buy(){tone(1200,.12,'sine',.12);tone(1800,.4,'sine',.12,1800,.08);hiss(.08,5200,.2);},
 horn(v=1,p=1){for(const[f,d]of[[233,0],[294,.0],[349,.01]]){tone(f*p,.55,'sawtooth',.06*v,f*p*.985,d,.5);tone(f*p*2,.5,'square',.014*v,f*p*1.97,d,.5);}},
 bell(x=0){const f=[523,587,659,784][Math.abs(x|0)%4];[[1,.16,1.6],[2.01,.08,1.1],[2.99,.05,.7],[5.4,.03,.3]].forEach(([m,a,d])=>tone(f*m,d,'sine',a,f*m,0,.6));},
 smash(){hiss(.09,900,.7,0,{q:.6,wet:.15});thud(.45,0,120);for(let i=0;i<4;i++)hiss(.05,rnd(900,2600),.3,.02+i*.03,{q:2,wet:.1});},
 cannon(){thud(1.3,0,44);hiss(1.6,240,1.6,0,{type:'lowpass',to:50,wet:.6,q:.4});hiss(.2,1500,.8,0,{wet:.4});},
 geyser(){grit('wash',2,3.4,0,{lp:2600});grit('spray',2.4,2.6,.05,{hp:700,wet:.4});},
 throw(){hiss(.16,900,.3,0,{to:2200});},burst(){grit('wash',.25,2.4,0);grit('spray',.4,1.6,.01,{hp:900});tone(300,.07,'sine',.2,120);},
 gull(pan=0,v=1){const f=rnd(900,1250);for(let i=0;i<2+Math.random()*3;i++){tone(f*1.35,.22,'triangle',.022*v,f*.82,i*.27,.9);tone(f*2.7,.18,'sine',.01*v,f*1.7,i*.27,.9);}},
 dolphin(){for(let i=0;i<7;i++)tone(rnd(2400,3600),.05,'sine',.02,rnd(4200,6200),i*.045,.7);},
 thunder(at=0){hiss(2.8,170,1.3,at,{type:'lowpass',to:45,wet:.7,q:.4});hiss(.4,900,.35,at,{type:'lowpass',to:200,wet:.5});hiss(1.9,110,.9,at+.5,{type:'lowpass',to:40,wet:.8});}
};
for(const k in sfx){const f=sfx[k];sfx[k]=(...a)=>{if(!AC)return;if(SAM[k]){const s=AC.createBufferSource(),g=AC.createGain();s.buffer=SAM[k];g.gain.value=.9;s.connect(g);out(g,.3);s.start();return;}f(...a);};}
/* a sound out in the world: quieter with distance, left or right of the camera */
function sfxAt(k,x,z,v=1){if(!AC)return;const d=Math.hypot(x-cam.position.x,z-cam.position.z);if(d>70)return;const keep=fxBus,g=AC.createGain(),p=AC.createStereoPanner?AC.createStereoPanner():AC.createGain();cam.getWorldDirection(_v);const pan=((x-cam.position.x)*-_v.z+(z-cam.position.z)*_v.x)/(d+4);p.pan&&(p.pan.value=clamp(pan,-.9,.9));g.gain.value=v/(1+d*.09);g.connect(p).connect(keep);fxBus=g;try{sfx[k]();}finally{fxBus=keep;}}

/* ---------- Foley: called every frame with what the hull is doing ---------- */
let gullT=2,rpm=.2,uw=0;
function foley(dt,q){if(!AC)return;const{sp,air,th,slip,turn,boost,dive,crash,wave}=q,w=air||crash?0:1,v=ss(2,28,sp);rpm+=((crash?.12:clamp(.2+th*.42+sp*.0165+(boost?.14:0)+(air&&th?.22:0),.15,1.25))-rpm)*(1-Math.exp(-dt*(air?9:5)));
  const t=AC.currentTime;pitch('eng',.55+rpm*1.5);pitch('eng2',1.1+rpm*2.9);loop('eng',.34+.3*rpm,500+rpm*2100+(air?500:0),.05);loop('eng2',.05+.22*rpm*(.4+.6*th),700+rpm*1500,.05);const pu=loops.pump;pu.g.gain.setTargetAtTime((dive?0:.008+.018*th)*(w?1:1.5),t,.06);pu.o.frequency.setTargetAtTime(240+rpm*760,t,.06);
  const cv=clamp(Math.abs(slip)*.12+Math.abs(turn)*v*.6,0,1.4);loop('hull',w*v*(.35+.4*cv),220,.05);loop('wash',w*(.12+.5*v+cv*.4),1400+v*2000,.06);loop('spray',w*(v*.22+cv*.75)*ss(4,12,sp),1700,.05);loop('slap',w*v*(.3+wave*.5),1500,.06);panTo('spray',turn*.5);
  const gu=.86+.14*noise(time*.55,4);loop('wind',(.05+v*.6*(air?1.3:1)+(MD.storm?.4:0))*gu,70,.12);loop('rush',ss(12,34,sp)*.55*(air?1.4:1)*gu,1300,.1);loop('rain',MD.storm?.5:0,2600,.3);
  if(dive!==uw){uw=dive;const p=world.frequency;p.cancelScheduledValues(t);p.setTargetAtTime(dive?380:18000,t,dive?.05:.16);}loop('under',dive?1:0,420,.1);
  const h=openSea?-40:H(P.x,P.z);loop('shore',ss(-9,-.5,h)*.7,3800,.3);const cr=q.crowd||0;loop('crowd',cr*.3,820+Math.sin(time*3)*90,.3);loop('rumble',q.rogue*1.2,70+q.rogue*60);loop('roar',q.rogue*q.rogue*.9+(q.fall||0)*.5,220+q.rogue*240+(q.fall||0)*420);
  // the two nearest engines, with distance, side and doppler
  const L=q.others||[];for(let i=0;i<2;i++){const k=i?'riv2':'riv',o=L[i];if(!o){loop(k,0);continue;}const dx=o.x-cam.position.x,dz=o.z-cam.position.z,d=Math.hypot(dx,dz)+.1;cam.getWorldDirection(_v);panTo(k,(dx*-_v.z+dz*_v.x)/(d+3)*.9);const cl=((o.vx-P.vx)*dx+(o.vz-P.vz)*dz)/d;pitch(k,(.62+Math.hypot(o.vx,o.vz)*.034+i*.06)*clamp(1-cl/200,.85,1.15));loop(k,.85/(1+d*.11)*(d<90?1:0),1300,.08);}
  gullT-=dt;if(gullT<0){gullT=rnd(3,9);if(!openSea&&!MD.night&&!MD.storm)sfx.gull(rnd(-1,1),clamp(1.2-Math.max(0,-H(P.x,P.z)-6)*.05,.25,1));if(pod.near)sfx.dolphin();}}
const loopsOff=()=>{for(const k in loops)loop(k,0);};

/* ---------- Adaptive soundtrack: layers join as speed, combos and danger build ---------- */
let mN=0,mS=0,mI=0,mT=0;
const SCL=[[0,4,7,11,14],[0,3,7,10,14],[0,4,7,9,14],[0,3,7,8,14],[0,4,7,11,16],[0,3,7,10,13]],PRG=[[0,-3,5,-5],[0,-4,3,-2],[0,5,-3,-5],[0,-4,-2,-5],[0,4,-3,5],[0,1,-4,-2]],ROOT=[0,-3,2,-5,3,-7],BPM=[118,112,108,122,120,132];
const musicState=(i,t)=>{mI+=(clamp(i,0,1)-mI)*.02;mT=t;if(AC){const c=mode==='pause'?420:mode==='run'?(t===2?600:2400+mI*mI*14000):1500;musLP.frequency.setTargetAtTime(c,AC.currentTime,t===1?.18:.35);}};
function chordPad(fs,len,v,at){for(const f of fs)for(const e of[-5,6]){const o=AC.createOscillator(),g=AC.createGain(),l=AC.createBiquadFilter(),n=AC.currentTime+at;o.type='sawtooth';o.frequency.value=f;o.detune.value=e;l.type='lowpass';l.frequency.setValueAtTime(380,n);l.frequency.linearRampToValueAtTime(700+mI*1500,n+len*.5);l.frequency.linearRampToValueAtTime(380,n+len);g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(v,n+len*.25);g.gain.linearRampToValueAtTime(.0001,n+len*1.1);o.connect(l).connect(g).connect(musBus);o.start(n);o.stop(n+len*1.12);}}
function music(){if(!AC||!(S.set.mus>0)||!C)return;if(mN<AC.currentTime)mN=AC.currentTime+.05;const m=(C.mi||0)%6,run=mode==='run',av=run&&C.mode==='rogue',bpm=run?(C.mode==='hub'?96:MD.bpm)+(av?14:0):78,sx=60/bpm/4,sc=av?SCL[3]:SCL[m],pr_=av?PRG[3]:PRG[m],M=(o)=>({bus:musBus,wet:0,...o});
  while(mN<AC.currentTime+.28){const at=mN-AC.currentTime,b=mS%16,bar=mS/16|0,ch=pr_[bar%4],hz=n=>220*Math.pow(2,(n+ROOT[m])/12),I=run?mI:.12,T_=(f,t,ty,v,to,a=0)=>tone(f,t,ty,v,to||f,at+a,0,musBus,.004),fill=bar%4===3&&b>11;
    if(b===0){chordPad([hz(ch-12),hz(ch+sc[1]),hz(ch+sc[2]),hz(ch+sc[3])],sx*16,.013,at);T_(hz(ch-24),sx*7,'sine',.12);}
    if(run){if(b%4===0&&(I>.16||b%8===0)){T_(150,.2,'sine',.42,40);hiss(.02,2500,.12,at,M());}if(I>.6&&(b===7||b===14))T_(140,.14,'sine',.28,42);
      if(b%8===4){hiss(.15,1900,.17,at,M({q:.6}));T_(210,.08,'triangle',.12,140);}if(fill&&I>.3)hiss(.06,1500+b*200,.12,at,M());
      if(I>.22&&b%2===0)hiss(.035,9000,.045+(b%4===2?.03:0),at,M({type:'highpass'}));if(I>.68&&b%2)hiss(.02,10500,.03,at,M({type:'highpass'}));if(I>.45&&b%4===2)hiss(.16,8200,.045,at,M({type:'highpass'}));
      if(I>.2&&[0,3,6,8,11,14].includes(b))T_(hz(ch-24+(b===6||b===14?12:0)),sx*1.8,'sawtooth',.07);
      if(I>.38){const k=[0,2,1,3,2,4,3,2][(mS+bar)%8];T_(hz(ch+sc[k%5]+12),sx*2.4,'triangle',.045);if(I>.75)T_(hz(ch+sc[k%5]+24),sx*1.6,'square',.011,0,sx*.5);}
      if(I>.55&&[0,3,6,10,12].includes(b)){const k=[4,3,2,4,1][[0,3,6,10,12].indexOf(b)];T_(hz(ch+sc[(k+bar)%5]+12),sx*3,'sawtooth',.026);}
      if(av&&b%8<2)T_(52,.16,'sine',.35*I+.1,36);}
    else if([0,3,6,10,13].includes(b)&&(mS*7%5)>1)T_(hz(ch+sc[(mS*3)%5]+12),.9,'sine',.05);
    mS++;mN+=sx;}}


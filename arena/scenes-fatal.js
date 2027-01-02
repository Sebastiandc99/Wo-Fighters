"use strict";
// The ten fatalities (down + power). Each scene is a function of its clock; what
// happens once lives in `update`. Engine: arena/gore.js; stage: arena/fatality.js.
//   owner(t)   pose of the winner        move(s,t)   where the winner stands
//   cam(s,t)   camera of the scene       back / draw behind / in front of the winner
const fatalScenes = (() => {
  const {RED,clamp,ease,rnd,hash,within,spray,cloud,smoke,pool,splash,toss,remains,helmet,figure,body,skin,outline,follow,spring,kick,track,pause,hit,shadow,walk,owner,rope,skeleton,collapse,shout,stamp,coils,crater}=gore;
  const TAU=Math.PI*2;
  const say=name=>startCombatSound(name);
  const last=(list,t)=>{let n=-9;for(const v of list)if(t>=v)n=v;return n;};
  const count=(list,t)=>list.filter(v=>t>=v).length;
  const nervous=(s,t,o)=>body(s,s.x,FLOOR,{turn:Math.sin(t*3.4)*.05,wave:.05,phase:t*7,...o});

  // Ángel ----------------------------------------------------------------------
  const SLAMS=[1.22,1.92,2.72],DROP=3.66;
  const hung=(s,t)=>({x:s.x+s.dir*track(t,[.46,0],[.95,-80,'out'],[1.22,64,'in'],[1.66,150,'out'],[1.92,-74,'in'],[2.42,-20,'out'],[2.72,0,'in']),
    h:track(t,[.46,s.H*.56],[.95,s.H*.56+150,'out'],[1.22,20,'in'],[1.66,240,'out'],[1.92,18,'in'],[2.42,330,'out'],[2.72,10,'hit'])});
  const angel={name:'BOLA DE DEMOLICIÓN',cues:['beamImpact','hookSuper'],length:6.6,
    owner:t=>t<.5?12:t<2.85?(SLAMS.some(v=>t>v-.2&&t<v+.14)?1:12):t<3.3?12:t<3.8?1:t<4.7?0:15,
    cam:(s,t)=>({zoom:track(t,[0,1.5],[.9,1.2],[2.42,1.16],[2.72,1.5,'hit'],[3.3,1.2],[DROP,1.5,'hit'],[4.5,1.3],[6,1.24]),x:s.x-s.dir*track(t,[0,90],[2.7,20],[4.5,60]),lift:track(t,[2,0],[2.42,60],[2.72,0,'in'],[3.3,40],[DROP,0,'in'])}),
    update(s,t,{once,flow,dt}){
      const p=hung(s,t);follow(s,'lag',clamp((p.x-(s.px??p.x))/Math.max(dt,.001)/900,-1,1),150,11);s.px=p.x;
      once(.10,()=>say('hookSuper'));once(.46,()=>{pause(s,.07);screenShake=8;say('beamImpact');spray(s.x,FLOOR-s.H*.56,16,0,3,260);});
      SLAMS.forEach((v,i)=>once(v,()=>{const q=hung(s,v);hit(s,q.x,FLOOR-14,.8+i*.8);addScar(q.x);debrisBurst(q.x,FLOOR,12+i*8);smoke(q.x,FLOOR-8,7+i*4,30,'#cdb894',50,60);kick(s,'lag',i%2?12:-12);if(i===2)remains(q.x,FLOOR-20,.6,3);}));
      if(within(t,.5,2.7))flow(26,()=>spray(p.x,FLOOR-p.h,1,Math.PI/2,1.2,120,1.1));
      once(3.30,()=>say('meleeSwing'));
      once(DROP,()=>{hit(s,s.x,FLOOR-24,3.4,.17);say('superCrush');say('beamImpact');spray(s.x,FLOOR-20,170,-Math.PI/2,2.9,860,1.35);for(const d of [-1,1])spray(s.x+d*40,FLOOR-10,60,d>0?-.12:Math.PI+.12,.3,980,1.2);remains(s.x,FLOOR-30,1.05,8);smoke(s.x,FLOOR-10,18,44,'#cdb894',60,110);splash(14,1.2);pool(s.x,190);toss('helmet',s.x,FLOOR-60,-s.dir*70,-1180,1.1,{bounce:.52});});
      if(within(t,4.25,5.5))flow(60*(1-(t-4.25)/1.25),()=>spray(s.x+rnd(-44,44),FLOOR-70-ease(t,4.3,1)*300,2,Math.PI/2,.4,40,1.2));
    },
    back(s,t){crater(s.x,70+18*count([DROP],t),ease(t,2.70,.06),t>DROP);},
    draw(s,t){
      if(t<.46){shadow(s.x,52);nervous(s,t);}
      else if(t<2.72){
        // Folded over the hook by the belt: arms, head and legs trail behind the swing.
        const p=hung(s,t),turn=-s.dir*track(t,[.46,0],[.72,1.45,'out'],[1.22,1.75],[1.66,1.2],[1.92,1.8],[2.42,1.35],[2.72,1.7]),lag=spring(s,'lag');
        shadow(p.x,46*(1-clamp(p.h/420)*.6),.46*(1-clamp(p.h/420)*.7));
        body(s,p.x,FLOOR-p.h,{pivot:.55,turn:turn-lag*.5,bend:-s.dir*(1.9+.5*Math.sin(t*9))-lag*1.5,wave:.22,phase:t*13});
      }else if(t<DROP)body(s,s.x+s.dir*4,FLOOR-7,{pivot:.5,turn:s.dir*Math.PI/2,sx:.82,bend:.14*Math.sin(t*21)*(1-ease(t,2.8,.6)),wave:.05,phase:t*20});
      const p=hung(s,t),up=ease(t,2.82,.5)**2*640,hy=t<.46?track(t,[.05,-150],[.46,FLOOR-s.H*.56,'in']):FLOOR-p.h-up,hx=t<.46?s.x:p.x;
      if(hy>-190){const top=lerp(s.x,hx,.45);rope(top,-420,hx,hy-46);edition.prop('hook',hx,hy+2,62,(hx-top)*-.0016);}
      if(t>3.28){
        const y=track(t,[3.28,-190],[DROP,FLOOR-84,'in'],[3.82,FLOOR-100,'out'],[3.98,FLOOR-84,'in'],[4.35,FLOOR-84],[5.4,-300,'in']);
        if(y>-260){shadow(s.x,104*(1-clamp((FLOOR-84-y)/500)*.7),.55);workshop.run('strap',s.x,-420,s.x,y-120,30);workshop.draw('ball',s.x,y,196,{v:.62,angle:.03*Math.sin(t*9)});
          if(gore.blood&&t>DROP){ctx.fillStyle='rgba(120,0,10,.86)';for(let i=0;i<16;i++){const a=hash(i,3)*Math.PI,r=62+hash(i)*28;ctx.beginPath();ctx.ellipse(s.x+Math.cos(a)*r,y+Math.sin(a)*r,5+hash(i,5)*13,4+hash(i,6)*15,a,0,TAU);ctx.fill();}}}
      }
    }};

  // Primitivo ------------------------------------------------------------------
  // A flatbed backs in with three containers; the crane slings them one by one and
  // lets go over the rival: the first pins him, the second cuts him in two against the
  // floor, the third catches what is left of him dragging himself away.
  // A picture of `cargoArt` with the origin of its object on x,y, k pixels per metre.
  // Soft shadow where something heavy touches the ground: dark underneath, no outline.
  function contact(x,y,rx,ry,a){ctx.save();ctx.translate(x,y);ctx.scale(1,ry/rx);const g=ctx.createRadialGradient(0,0,0,0,0,rx);g.addColorStop(0,'rgba(0,0,0,'+a+')');g.addColorStop(.62,'rgba(0,0,0,'+a*.82+')');g.addColorStop(.84,'rgba(0,0,0,'+a*.30+')');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(-rx,-rx,rx*2,rx*2);ctx.restore();}
  // Greasy steel rope: a dark core and the strands twisted over it.
  function cable(x1,y1,x2,y2,w){ctx.save();for(const [c,k,dash] of [['#16130f',w,[]],['#6f6a62',w*.72,[2.1,1.3]],['rgba(206,196,178,.55)',w*.24,[1.5,1.9]]]){ctx.strokeStyle=c;ctx.lineWidth=k;ctx.setLineDash(dash);ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}ctx.restore();}
  function cargo(name,x,y,d,k,{at=[0,0,0],lift=false,angle=0,alpha=1}={}){if(d<0&&cargoArt.place[name+'m'])name+='m'; // signs that read well once turned
    const [l,top,w]=cargoArt.place[name],[u,v]=cargoArt.project(...at,lift);ctx.save();ctx.translate(x+d*u*k,y-v*k);if(angle)ctx.rotate(angle);cargoArt.draw(name,d*l*k,-top*k,w*k,{u:0,v:0,flip:d,alpha});ctx.restore();}
  // Loose bowel along some points, sagging to the floor.
  function bowel(points,width=9){if(!gore.blood)return;let run=0;for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i];cargoArt.run('gut',...a,...b,width,-run);run+=Math.hypot(b[0]-a[0],b[1]-a[1]);}}
  // Blood that runs down a wall: `edge(u)` gives the top of the streak number u (0 to 1).
  function streaks(n,t,edge,long=60,seed=0){if(!gore.blood||t<=0)return;ctx.lineCap='round';for(let i=0;i<n;i++){const [x,y]=edge((i+hash(i,seed+1)*.8)/n),l=Math.min(long*(.25+hash(i,seed+2)),t*(26+hash(i,seed+3)*70)),w=1.3+hash(i,seed+4)*2.6;ctx.strokeStyle=RED[i%2];ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+.6,y+l);ctx.stroke();ctx.fillStyle=RED[1];ctx.beginPath();ctx.ellipse(x+.6,y+l,w*.75,w*1.3,0,0,TAU);ctx.fill();}}
  // The helmet ends the right way up.
  const upright=()=>{for(const p of gore.pieces)if(p.kind==='helmet')p.goal=Math.round(p.turn/TAU)*TAU;};
  const KM=58,TAIL=196,BASE=4,TALL=2.2*KM,SLING=46,PARKED=.95,HOVER=196;
  const PICK=[{from:[3.2,3.28],to:44,latch:1.42,over:2.12,drop:2.46,land:2.68,rest:0},{from:[1.72,1.08],to:44,latch:3.44,over:4.04,drop:4.28,land:4.48,rest:1.20*KM},{from:[4.72,1.08],to:-166,latch:5.22,over:5.94,drop:6.36,land:6.57,rest:0}];
  const [ONE,TWO,THREE]=PICK.map(p=>p.land);
  const tail=(s,t)=>s.x+s.dir*(TAIL+track(t,[.05,640],[.76,30,'out'],[PARKED,0]));
  // Where container i is: centre, height of its floor, and how much the sling swings.
  function crate(s,t,i){
    const p=PICK[i],[u,v]=cargoArt.project(p.from[0],0,p.from[1]),x0=tail(s,t)+s.dir*u*KM,h0=v*KM,x1=s.x+s.dir*p.to,up=p.latch+.12;
    if(t<up)return {x:x0,h:h0,a:0,state:0};
    if(t<p.drop){const go=ease(t,up+.14,p.over-up-.14),after=t-p.over;return {x:lerp(x0,x1,go),h:lerp(h0,HOVER,ease(t,up,(p.over-up)*.72)),state:1,a:s.dir*(after<0?.11*Math.sin(go*Math.PI):-.10*Math.sin(after*8)*Math.exp(-after*2.4))};}
    const q=clamp((t-p.drop)/(p.land-p.drop));return {x:x1,h:lerp(HOVER,p.rest,q*q),a:0,state:q<1?2:3};
  }
  const TOPS=[[-1.36,.96],[1.36,.96],[-1.36,-.96],[1.36,-.96]].map(([x,y])=>cargoArt.project(x,y,2.2));
  // The hook: over the container it holds, or on its way to the next one.
  function hookAt(s,t){
    const i=PICK.findIndex(p=>t<p.drop);if(i<0){const q=ease(t,THREE-.2,.7);return {x:s.x+s.dir*PICK[2].to,h:HOVER+TALL+SLING+q*330,hold:-1,a:0,free:t-PICK[2].drop};}
    const p=PICK[i],c=crate(s,t,i),top=c.h+TALL+SLING;if(t>=p.latch)return {x:c.x,h:top,hold:i,a:c.a,free:0};
    const from=i?PICK[i-1].drop+.10:PARKED-.45,q=ease(t,from,p.latch-from-.04),x0=i?s.x+s.dir*PICK[i-1].to:c.x-s.dir*60,h0=i?HOVER+TALL+SLING:620;
    return {x:lerp(x0,c.x,ease(t,from,(p.latch-from)*.66)),h:lerp(h0,top,q)+(i?34*Math.sin(q*Math.PI):0),hold:-1,a:s.dir*.10*Math.sin((t-from)*5)*(1-q),free:i?t-PICK[i-1].drop:9};
  }
  // Four legs of webbing: tight on the corners, or hanging loose from the hook.
  function legs(s,k,near,t){for(const j of near?[2,3]:[0,1]){
    const [u,v]=TOPS[j],x=s.dir*u*KM,y=SLING-(v*KM-TALL);
    if(k.hold>=0)cargoArt.run('sling',s.dir*(j%2?3:-3),-2,x,y,8);
    else{const whip=Math.exp(-k.free*5)*Math.sin(k.free*26+j),x1=s.dir*(j%2?1:-1)*(9+j*3+46*Math.exp(-k.free*3.4)),y1=30-46*whip;cargoArt.run('sling',0,-2,x1*.62,y1*.6+4,7);cargoArt.run('sling',x1*.62,y1*.6+3,x1+Math.sin(t*5+j)*3,y1+30,7);}}}
  const WAIST0=.47;
  // He drags himself off on his hands, in two heaves.
  const dragged=t=>track(t,[TWO+.34,0],[TWO+.62,24],[TWO+.84,26],[TWO+1.14,52],[PICK[2].over,56]);
  const primitivo={name:'ENTREGA INMEDIATA',cues:['containerDrop','craneLift','goreBones','goreCrunch','gorePeel','meleeSwing','mixerTruck','chainRun'],length:8.8,room:480,yard:380,
    owner:t=>{const p=PICK.find(p=>t<p.land+.3);return t<.12||t>THREE+.5?(t>1?15:0):t<PARKED?12:within(t,TWO+.5,TWO+.95)||within(t,ONE+.24,ONE+.44)?walk(t,10):p&&t>p.latch&&t<p.drop-.06?12:p&&t>=p.drop-.06?4:0;},
    move(s,t){owner(s,s.x-s.dir*(200+36*ease(t,ONE+.24,.2)+104*ease(t,TWO+.5,.45)));},
    cam:(s,t)=>({pan:true,zoom:track(t,[0,1.40],[.5,1.06],[PICK[0].latch,1.08],[PICK[0].over,1.06],[ONE-.05,1.10],[ONE,1.46,'hit'],[ONE+.42,1.40],[PICK[1].latch,1.06],[PICK[1].drop,1.08],[TWO,1.46,'hit'],[TWO+.70,1.50],[PICK[2].latch+.1,1.05],[PICK[2].drop,1.10],[THREE,1.48,'hit'],[THREE+.5,1.30],[8.2,1.06]),
      x:s.x+s.dir*track(t,[0,-90],[.5,110],[PICK[0].latch,150],[PICK[0].over,50],[ONE,-20],[ONE+.42,-40],[PICK[1].latch,100],[PICK[1].drop,40],[TWO,-10],[TWO+.70,-90],[PICK[2].latch+.1,10],[PICK[2].over,-40],[THREE,-130],[8.2,-30]),
      lift:track(t,[.3,0],[PICK[0].latch,80],[PICK[0].drop,80],[ONE,0,'in'],[ONE+.42,0],[PICK[1].latch,80],[PICK[1].drop,80],[TWO,0,'in'],[TWO+.70,0],[PICK[2].latch,80],[PICK[2].drop,80],[THREE,0,'in'],[8.2,20])}),
    update(s,t,{once,flow}){
      const d=s.dir,rear=tail(s,t);
      once(.03,()=>say('mixerTruck'));if(within(t,.10,PARKED))flow(26,()=>smoke(rear+d*rnd(40,300),FLOOR-4,1,18,'#cdb894',26,30,.6,d*60));
      once(PARKED,()=>{screenShake=13;pause(s,.04);kick(s,'sink',120);smoke(rear+d*90,FLOOR-4,12,28,'#cdb894',34,110);dustBurst(rear,FLOOR,14);});
      PICK.forEach((p,i)=>{
        once(p.latch-.46,()=>say('chainRun'));once(p.latch+.02,()=>{say('craneLift');kick(s,'sink',-90);screenShake=Math.max(screenShake,5);});
        once(p.drop,()=>{say('meleeSwing');kick(s,'sink',i<2?-40:0);});
        if(within(t,p.latch+.1,p.over))flow(9,()=>{const c=crate(s,t,i);smoke(c.x+rnd(-80,80),FLOOR-c.h+4,1,7,'#cdb894',-30,8,.5);});
      });
      once(ONE,()=>{const x=s.x;hit(s,x,FLOOR-20,2.1,.13);say('containerDrop');say('goreBones');smoke(x,FLOOR-6,11,34,'#cdb894',44,130);dustBurst(x+d*130,FLOOR,16);for(const k of [-1,1])spray(x+k*64,FLOOR-14,60,k>0?-.25:Math.PI+.25,.55,620,1.15);addScar(x);kick(s,'jolt',-9);toss('boot',x+d*140,FLOOR-14,d*190,-360);});
      if(within(t,ONE+.1,TWO))flow(16,()=>spray(s.x-d*52,FLOOR-12,2,d>0?Math.PI+.4:-.4,.9,210,1));
      once(TWO,()=>{const x=s.x-d*46;hit(s,x,FLOOR-16,3,.15);say('containerDrop');say('superCrush');say('goreCrunch');smoke(s.x+d*40,FLOOR-6,12,34,'#cdb894',60,140);spray(x,FLOOR-14,130,d>0?Math.PI+.22:-.22,.8,900,1.25);spray(s.x+d*146,FLOOR-10,70,d>0?-.25:Math.PI+.25,.5,620,1.15);splash(10,1.1);pool(s.x,170);pool(x-d*70,70);for(let i=0;i<9;i++)toss(['meat0','bone','meat1','meat2'][i%4],x,FLOOR-20,-d*rnd(40,420),rnd(-420,-80),rnd(.6,1.1));toss('boot',x+d*200,FLOOR-16,d*rnd(120,210),rnd(-430,-300),1,{bounce:.4});kick(s,'jolt',13);});
      if(within(t,TWO,THREE))flow(t<TWO+.5?70:24,()=>spray(s.x-d*(54+dragged(t)),FLOOR-12,2,d>0?.2:Math.PI-.2,1.2,230,1.05));
      for(const v of [TWO+.36,TWO+.88])once(v,()=>{say('gorePeel');pool(s.x-d*(60+dragged(v)),64);});
      once(THREE,()=>{const x=s.x+d*PICK[2].to;hit(s,x,FLOOR-20,3.4,.19);say('containerDrop');say('superCrush');say('goreBones');smoke(x,FLOOR-6,13,38,'#cdb894',80,150);for(const k of [-1,1]){spray(x+k*100,FLOOR-10,150,k>0?-.30:Math.PI+.30,.7,980,1.35);spray(x+k*96,FLOOR-8,40,k>0?-.9:Math.PI+.9,.6,760,1.2);}splash(18,1.25);pool(x,205);addScar(x);remains(x-d*96,FLOOR-20,.8,5);for(let i=0;i<8;i++)toss('meat'+i%3,x+(i%2?1:-1)*100,FLOOR-12,(i%2?1:-1)*rnd(60,360),rnd(-480,-120),rnd(.7,1.3));toss('ribs',x-d*100,FLOOR-20,-d*16,-420);toss('helmet',x,FLOOR-TALL,d*26,-1060,1.05,{bounce:.42,lift:TALL*.62});kick(s,'jolt',-16);});
      if(within(t,THREE,THREE+1.3))flow(70*(1-(t-THREE)/1.3),()=>{const k=Math.random()<.5?-1:1;spray(s.x+d*PICK[2].to+k*100,FLOOR-6,2,k>0?-.5:Math.PI+.5,.9,300,1);});
      once(THREE+1.7,()=>upright());
      follow(s,'sink',0,230,8);follow(s,'jolt',0,260,8);
    },
    back(s,t){
      if(t<.05||!cargoArt.ready())return;const d=s.dir,x=tail(s,t),sink=spring(s,'sink')*.10+Math.sin(t*70)*.4,y=FLOOR+BASE;
      contact(x+d*222,FLOOR+6,300,26,.72);
      cargo('truck',x,y+sink,d,KM);const roll=(tail(s,t)-s.x)*d/(.49*KM),frame=((Math.floor(-roll/(TAU/30))%5)+5)%5;for(const u of [2.36,1.22])cargo('road'+frame,x,y,d,KM,{at:[u,-.86,.49]});
      for(const i of [2,1,0]){const c=crate(s,t,i);if(c.state)continue;const [u,v]=cargoArt.project(PICK[i].from[0],0,PICK[i].from[1]);contact(c.x+d*4,y+sink-v*KM+4,108,9,.62);cargo('box'+i,c.x,y+sink-c.h,d,KM);}
    },
    draw(s,t){
      const d=s.dir,H=s.H,y=FLOOR+BASE,jolt=spring(s,'jolt'),cs=PICK.map((_,i)=>crate(s,t,i));
      // Shadow of what hangs over him: it closes as it comes down.
      cs.forEach((c,i)=>{if(c.state===1||c.state===2){const q=1-clamp(c.h/HOVER)*.45;shadow(c.x,112*q,.26+.34*(1-clamp(c.h/HOVER)));}});
      if(t<ONE){
        const c=cs[0],fear=ease(t,PICK[0].latch+.1,.3),low=c.state===2&&c.h<H?Math.max(.12,c.h/H):1;shadow(s.x,52);
        if(t<PARKED)nervous(s,t);else body(s,s.x+Math.sin(t*46)*1.6*fear,FLOOR,{pose:t>PICK[0].over-.1?9:3,turn:Math.sin(t*(3.4+fear*8))*.05,wave:.06,phase:t*12,sy:low,sx:1+(1-low)*.5});
        if(within(t,PICK[0].over,PICK[0].drop))shout('¡NO!',s.x-d*74,FLOOR-H+6,27,'#fff',1+.3*clamp(1-(t-PICK[0].over)/.12));
      }else{
        // Under the first one from the waist down; what sticks out still fights.
        const since=t-TWO,cut=since>=0&&gore.blood,pull=dragged(t),x=s.x-d*(50+pull),heave=Math.sin(clamp((t-TWO-.34)/.28)*Math.PI)+Math.sin(clamp((t-TWO-.84)/.30)*Math.PI),look=ease(t,PICK[2].latch+.2,.4),hurt=Math.exp(-(t-ONE)*3.2)+(since>0?Math.exp(-since*3):0);
        if(pull>0&&gore.blood){ctx.save();const g=ctx.createLinearGradient(s.x-d*40,0,x,0);g.addColorStop(0,'#5a0006');g.addColorStop(1,'rgba(122,4,12,.85)');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse((s.x-d*40+x)/2,FLOOR+3,pull/2+22,7,0,0,TAU);ctx.fill();ctx.restore();}
        if(t<THREE){
          if(cut)for(let j=0;j<3;j++){const a=[s.x-d*44,FLOOR-3+j*2],b=[x+d*2,FLOOR-17+j*5],pts=[a];for(let i=1;i<7;i++){const q=i/7;pts.push([lerp(a[0],b[0],q)+Math.sin(i*2.1+j*2)*7,lerp(a[1],b[1],q)+Math.sin(q*Math.PI)*(5+j*3)+Math.sin(i*1.7+j)*3]);}pts.push(b);bowel(pts,8.5-j);}
          shadow(x-d*46,56,.4);
          body(s,x,FLOOR-19-3*heave,{pose:12,pivot:WAIST0,from:cut?WAIST0:.455,raw:cut,turn:-d*(1.50+.05*Math.sin(t*9)),bend:d*(.72+.34*Math.sin(t*(7+hurt*10))*(.35+hurt)+.75*look-.30*heave),wave:.10+.10*hurt,phase:t*13});
          if(cut){workshop.draw('bone',x+d*10,FLOOR-20-3*heave,26,{angle:.16*d});workshop.draw('meat1',x+d*3,FLOOR-14,28,{angle:1.3});workshop.draw('meat0',x+d*4,FLOOR-25,24,{angle:-.9});}
          if(within(t,PICK[2].over,PICK[2].drop))shout('¡NOOO!',s.x-d*140,FLOOR-118,27,'#fff',1+.3*clamp(1-(t-PICK[2].over)/.12));
        }
      }
      // The pile, and on top of its near end the last one.
      if(cs[0].state===3){
        contact(cs[0].x,FLOOR+4,128,17,.78);const tilt=t<TWO?d*(.085+jolt*.004):jolt*.0012,c=cs[0],px=c.x+d*84;ctx.save();ctx.translate(px,y);ctx.rotate(tilt);ctx.translate(-px,-y);cargo(t<TWO?'dent0':'crush0',c.x,y,d,KM);ctx.restore();
        streaks(mobileRendering?8:13,t-ONE,u=>[c.x+d*lerp(-66,96,u),FLOOR-lerp(20,44,hash(Math.round(u*99),7))],24,20);
      }
      if(cs[1].state===3){const c=cs[1];cargo('crush1',c.x+d*4,y-c.h,d,KM,{angle:d*.022+jolt*.0016});streaks(mobileRendering?5:9,t-TWO,u=>[c.x+d*lerp(-60,92,u),FLOOR-c.h-4-28*hash(Math.round(u*77),9)],46,40);}
      if(cs[2].state===3){const c=cs[2];contact(c.x,FLOOR+4,128,17,.78);cargo('crush2',c.x,y,d,KM,{angle:jolt*.0012});streaks(mobileRendering?14:26,t-THREE,u=>[c.x+d*lerp(-98,98,u),FLOOR-lerp(18,86,hash(Math.round(u*131),5))],54,60);}
      // Whatever is in the air, with its sling, block and cables.
      cs.forEach((c,i)=>{if(c.state===2){cargo('box'+i,c.x,y-c.h,d,KM);}});
      const k=hookAt(s,t);if(t>PARKED-.45&&k.h<700){
        ctx.save();ctx.translate(k.x,y-k.h);ctx.rotate(k.a);const top=-1.24*64;for(const o of [-9,9])cable(o,-760,o*.8,top+12,3);
        legs(s,k,false,t);if(k.hold>=0&&cs[k.hold].state===1)cargo('box'+k.hold,0,SLING+TALL,d,KM);legs(s,k,true,t);cargo('hook',0,top+4,d,64);ctx.restore();
      }
    }};

  // Peluche --------------------------------------------------------------------
  const CRUSH=[2.75,3.2,3.65],BURST=4.32;
  const peluche={name:'CIMIENTO',cues:['concreteImpact','concreteSuper','woodBreak','woodHit'],length:6.6,
    owner:t=>t<.3?9:t<2.0?4:t<2.55?0:t<3.75?(CRUSH.some(v=>t>v-.1&&t<v+.18)?4:0):t<4.14?walk(t,13):t<4.26?8:t<4.62?12:t<5.1?0:15,
    move(s,t){const near=s.x-s.dir*(s.H*.30+40);owner(s,t<2.0?s.home-s.dir*24:t<3.75?lerp(s.home-s.dir*24,s.home-s.dir*70,ease(t,2.1,.4)):lerp(s.home-s.dir*70,near,track(t,[3.75,0],[4.16,1,'in'])),FLOOR-(t>4.26&&t<4.75?Math.sin((t-4.26)/.49*Math.PI)*46:0));},
    cam:(s,t)=>({zoom:track(t,[0,1.42],[2.2,1.42],[3.65,1.6],[4.1,1.45],[BURST,1.6,'hit'],[5.2,1.28]),x:s.x-s.dir*track(t,[0,70],[2.2,50],[3.6,16],[5,50])}),
    update(s,t,{once,flow}){
      once(.12,()=>say('meleeSwing'));for(const v of [.50,.68])once(v,()=>{screenShake=8;say('woodHit');smoke(s.x,FLOOR-6,7,28,'#cdb894',34,70);});
      once(.95,()=>{screenShake=11;pause(s,.05);say('woodHit');smoke(s.x,FLOOR-6,9,30,'#cdb894',34,80);});once(.72,()=>say('concreteSuper'));
      once(2.42,()=>{say('woodBreak');screenShake=8;smoke(s.x,FLOOR-8,12,34,'#cfcabf',36,100);});
      CRUSH.forEach((v,i)=>once(v,()=>{screenShake=10+i*5;pause(s,.05);say(i>1?'goreCrush':'goreSplat');say('concreteImpact');pool(s.x,60+i*36);splash(2+i*2);kick(s,'shake',i%2?90:-90);for(let k=0;k<3+i*2;k++)toss('rubble',s.x+(k%2?1:-1)*s.H*.28,FLOOR-s.H*rnd(.1,.8),(k%2?1:-1)*rnd(60,220),rnd(-240,-40),rnd(.3,.6));}));
      CRUSH.forEach((v,i)=>{if(within(t,v,v+.36))flow(90+i*50,()=>{const side=Math.random()<.5?-1:1;spray(s.x+side*s.H*.27,FLOOR-s.H*rnd(.12,.78),4,side>0?-.15:Math.PI+.15,.2,700,1);});});
      once(BURST,()=>{hit(s,s.x,FLOOR-s.H*.5,3.2,.16);say('superCrush');for(let i=0;i<30;i++)toss('rubble',s.x+rnd(-36,36),FLOOR-rnd(10,s.H*.85),s.dir*rnd(-140,560),rnd(-820,-120),rnd(.6,1.9));smoke(s.x,FLOOR-s.H*.4,22,46,'#c4c5bf',50,70);spray(s.x,FLOOR-s.H*.6,150,-Math.PI/2+s.dir*.5,2.4,840,1.3);remains(s.x,FLOOR-s.H*.5,1.1);toss('skull',s.x,FLOOR-s.H*.8,s.dir*150,-880,1.15,{bounce:.5});toss('ribs',s.x,FLOOR-s.H*.5,s.dir*230,-560);toss('helmet',s.x,FLOOR-s.H,s.dir*60,-1120,1,{bounce:.5});splash(12,1.2);pool(s.x,170);});
    },
    draw(s,t){
      if(t<BURST){
        const H=s.H,n=count(CRUSH,t),since=t-last(CRUSH,t),pulse=since<.3?Math.sin(since/.3*Math.PI):0,w=H*.60*(1-n*.09-pulse*.05),h=H*.80*(1+n*.02),x=s.x+spring(s,'shake')*1.1+(t>3.9?Math.sin(t*60)*1.5:0),fill=ease(t,1.05,.95),boards=ease(t,2.38,.34);
        shadow(s.x,w*.9,.5);if(boards<1)for(const d of [-1,1]){const y=track(t,[.12+.18*(d>0),-260],[.5+.18*(d>0),0,'in']);if(t>.12)workshop.draw('panel',s.x+d*w*.56,FLOOR+3+y,H*.16,{v:1,flip:-d,sy:H*.86/(H*.16*330/190),angle:d*boards*1.45,alpha:1-boards*.0});}
        body(s,x,FLOOR,t<.93?{turn:Math.sin(t*22)*.04,wave:.06,phase:t*16}:{pose:15,raw:false,from:fill*.80,wave:.05*(1+n),phase:t*(15+n*8),sx:1-n*.03});
        if(fill>0){ctx.save();ctx.beginPath();ctx.rect(x-H,FLOOR+6-h*fill-(fill<1?0:20),H*2,h*fill+30);ctx.clip();const f=workshop.frames.block;workshop.draw('block',x,FLOOR+6,w,{v:1,sy:h/(w*f[3]/f[2])});ctx.restore();}
        if(n){ // cracks that widen with every squeeze, and what comes out of them
          for(let i=0;i<n*3+1;i++){let cx=(hash(i,4)-.5)*w*.3,cy=-h*(.12+hash(i,5)*.76);const steps=5,way=i%2?1:-1;ctx.beginPath();ctx.moveTo(x+cx,FLOOR+cy);const path=[[cx,cy]];for(let j=0;j<steps;j++){cx=clamp(cx+way*w*.10,-w*.47,w*.47);cy+=(hash(i*7+j)-.45)*26;path.push([cx,cy]);ctx.lineTo(x+cx,FLOOR+cy);}
            ctx.strokeStyle='#1a1716';ctx.lineWidth=2+n*1.1;ctx.stroke();if(gore.blood){ctx.strokeStyle=RED[1+i%2];ctx.lineWidth=1+n*.9;ctx.stroke();for(const k of [2,4]){const [px,py]=path[k],l=Math.min(-py-2,(since+(n-1)*.45)*(50+hash(i,k)*90));ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(x+px,FLOOR+py);ctx.lineTo(x+px+1,FLOOR+py+l);ctx.stroke();}}}
        }
        if(t>.60&&t<2.9){const y=track(t,[.60,-340],[.95,0,'in']),q=boards;workshop.draw('panel',s.x,FLOOR+8+y+q*8,H*.66,{v:1,sy:(H*.80/(H*.66*330/190))*Math.max(.06,1-q),alpha:1-ease(t,2.72,.18)});}
      }
      const o=s.owner,at=edition.hand(o);
      if(at&&t>.3&&t<2.0){const f=clamp((t-.85)/.12)*clamp((1.94-t)/.10);craft.jet(at.x+s.dir*30,at.y+7,s.x-s.dir*6,FLOOR-s.H*.80,t,f,26,2.3);craft.pipe(o,at,t,f);}
      if(t>=BURST)gore.pieces.length;
    }};

  // Tren Valencia ----------------------------------------------------------------
  const BLAST=2.72,FALL=4.95;
  const tren={name:'RADIOGRAFÍA',cues:['arcShot','goreBones','superThunder'],length:7,
    owner:t=>t<.35?9:t<BLAST+.1?12:t<3.2?4:t<4.6?0:15,
    cam:(s,t)=>({zoom:track(t,[0,1.45],[.5,1.34],[BLAST,1.55,'in'],[3.3,1.42],[3.8,1.62],[4.7,1.55],[5.4,1.3]),x:s.x-s.dir*track(t,[0,80],[2.5,30],[3.8,10],[5.2,60])}),
    update(s,t,{once,flow}){
      once(.30,()=>say('superThunder'));
      for(let i=0;i<12;i++)once(.42+i*.185,()=>{screenShake=8+i;pause(s,.028);say(i%3?'arcShot':'superThunder');s.strike=t;kick(s,'jerk',(i%2?1:-1)*(26+i*3));if(i>3){spray(s.x,FLOOR-s.H*rnd(.4,.8)-50,14+i*2,-Math.PI/2,5.5,360);pool(s.x,34+i*6);}});
      once(BLAST,()=>{const y=FLOOR-s.H*.55-64;hit(s,s.x,y,3,.18);cloud(s.x,y,40,64);spray(s.x,y,240,0,TAU,760,1.3);say('superThunder');splash(14,1.2);pool(s.x,165);for(let i=0;i<20;i++)toss('meat'+i%3,s.x+rnd(-24,24),y+rnd(-50,60),rnd(-460,460),rnd(-620,40),rnd(.6,1.25));toss('boot',s.x,y+60,-320,-300);toss('boot',s.x,y+60,300,-340);});
      once(BLAST+.30,()=>{say('goreBones');screenShake=8;smoke(s.x,FLOOR-6,6,22,'#cdb894',26,40);});
      if(within(t,BLAST,4.2))flow(20,()=>spray(s.x+rnd(-20,20),FLOOR-s.H*rnd(.3,.8),1,Math.PI/2,.5,40,1));
      once(FALL,()=>{say('goreBones');say('goreBones');collapse(s,s.x,.8);});
    },
    back(s,t){if(t<BLAST+.1)electricity.floor(s.x,.9,240);},
    draw(s,t){
      const since=t-(s.strike??-9),lift=track(t,[.42,0],[.8,40,'out'],[2.6,66],[BLAST,72],[BLAST+.26,0,'in']),x=s.x+(within(t,.42,BLAST)?Math.sin(t*113)*4:0),y=FLOOR-lift,jerk=spring(s,'jerk');
      if(t<BLAST){
        shadow(x,54-lift*.2,.44);const ray=t>.42&&(since<.07||within(since,.10,.135));
        if(ray){body(s,x,y-s.H*.55,{shade:'xray',pivot:.55,bend:jerk*.10});skeleton(s,x,y,t,{glow:1,limp:1,jaw:1});}
        else body(s,x,y-s.H*.55,{pivot:.55,turn:jerk*.02,bend:jerk*.11,wave:.10,phase:t*30,flash:t>.42&&since<.16?.35:0});
        if(t>.42)electricity.coat(x,y,s.H,s.H*.24,t);
        if(since<.14)for(let i=0;i<3;i++)drawElectricArc(x+(hash(Math.round(s.strike*9)+i)-.5)*460,-170,x+(i-1)*14,y-s.H*.86,t,(14-i*4)*(1-since/.16),i);
        for(let i=0;i<3;i++)if(t>.42)drawElectricArc(x+(i-1)*16,y-8,x+(hash(Math.floor(t*22)+i)-.5)*210,FLOOR+3,t,2.6,i+4);
        const at=edition.hand(s.owner);if(at&&t>.4)drawElectricArc(at.x,at.y,x,y-s.H*.6,t,4.5,9);
      }else if(t<FALL){
        shadow(s.x,46);const q=t-BLAST,squat=Math.sin(clamp((q-.26)/.24)*Math.PI)*.12,wave=ease(t,3.5,.22)*(1-ease(t,4.45,.2)),shiver=t>4.6?Math.sin(t*70)*2.2:0;
        ctx.save();ctx.translate(s.x+shiver,y);ctx.scale(1+squat*.5,1-squat);skeleton(s,0,0,t,{wave,jaw:wave?.5+.5*Math.sin(t*24):0,glow:clamp(1-q*1.4),limp:clamp(.6-q*.5)+(t>4.6?.5:0)});ctx.restore();
        if(q<.5)electricity.coat(s.x,y,s.H,s.H*.24,t);if(within(t,3.62,4.55))shout('¡CHAU!',s.x+s.dir*98,FLOOR-s.H-6,28,'#fff',1+.25*clamp(1-(t-3.62)/.12));
      }
    }};

  // Linares --------------------------------------------------------------------
  // The rival becomes the power line itself: strung between two masts, tightened
  // notch by notch, wired up, and reeled in once he gives way at the belt.
  const SPAN=225,LINE=220,WIND=37,WAIST=.46,NECK=.76,TIED=15;
  const POSTS=[.38,.56],YANK=.98,NOTCH=[1.46,1.96,2.46],LIVE=2.72,PART=3.42,CAUGHT=PART+.20,TURNS=[3.80,4.04,4.28,4.52],LACES=4.72,HANG=5.20;
  const taut=t=>track(t,[NOTCH[0],1],[NOTCH[0]+.10,1.34,'back'],[NOTCH[1],1.36],[NOTCH[1]+.10,1.68,'back'],[NOTCH[2],1.70],[NOTCH[2]+.10,2.0,'back'],[LIVE,2.02],[PART,2.22,'in']);
  const thin=k=>{const loss=1-k**-.62;return u=>1-loss*ease(u,.10,.14)*(1-ease(u,.58,NECK-.58))-(k-1)*.22*Math.exp(-(((u-WAIST)/.09)**2));};
  const post=(s,i)=>s.x+s.dir*(i?SPAN:-SPAN),hub=()=>FLOOR-LINE+WIND,wire=()=>FLOOR-289;
  const wound=t=>track(t,[YANK,0],[YANK+.26,2.4,'out'],[NOTCH[0],2.4],[NOTCH[0]+.10,3.1],[NOTCH[1],3.1],[NOTCH[1]+.10,3.8],[NOTCH[2],3.8],[NOTCH[2]+.10,4.5],[PART,4.7],[CAUGHT,8.5,'line'],[TURNS[3],8.5+TAU*3.4,'line'],[TURNS[3]+.5,8.5+TAU*3.8,'out']);
  // Bare conductor, wire by wire, along any path; `rest` is the soft shadow it leaves on what it presses.
  function line(points,width=6.5,rest=0){
    if(points[0][0]>points[points.length-1][0])points=[...points].reverse(); // the light always falls on its upper side
    if(rest){ctx.save();ctx.lineCap=ctx.lineJoin='round';for(const [w,a] of [[width+5,.20],[width+2.4,.34]]){ctx.strokeStyle=`rgba(12,6,3,${a*rest})`;ctx.lineWidth=w;ctx.beginPath();points.forEach(([x,y])=>ctx.lineTo(x+1,y+1.4));ctx.stroke();}ctx.restore();}
    let run=0;for(let i=1;i<points.length;i++){const [a,b]=points[i-1],[c,d]=points[i];workshop.run('strand',a,b,c,d,width,-run);run+=Math.hypot(c-a,d-b);}
  }
  function cord([a,m,b],width){const n=mobileRendering?7:11,p=[];for(let i=0;i<=n;i++){const u=i/n,v=1-u;p.push([v*v*a[0]+2*v*u*m[0]+u*u*b[0],v*v*a[1]+2*v*u*m[1]+u*u*b[1]]);}line(p,width);}
  const loop=(x,y,rx,ry,from,to,tilt=0)=>{const p=[];for(let i=0;i<=8;i++){const a=lerp(from,to,i/8),u=Math.cos(a)*rx,v=Math.sin(a)*ry;p.push([x+u*Math.cos(tilt)-v*Math.sin(tilt),y+u*Math.sin(tilt)+v*Math.cos(tilt)]);}return p;};
  // Turns around somebody who is standing: each one closes in front of him.
  function winds(x,y,H,n,from,to,width){for(let i=0;i<Math.ceil(n);i++){const part=Math.min(1,n-i);line(loop(x,y-H*lerp(from,to,i/Math.max(1,Math.ceil(n)-1)),H*width,H*.040,Math.PI-.1,Math.PI-.1-(Math.PI-.2)*part,-.10+.05*Math.sin(i*3)),6,1);}}
  // Belly up along the line, feet towards the owner; the head keeps its shape.
  function strung(s,x,y,k,{from=0,to=1,pivot=WAIST,raw=false,...look}={}){
    look={pose:TIED,...look};const at=u=>x+s.dir*s.H*((Math.min(u,NECK)-Math.min(pivot,NECK))*k+Math.max(0,u-NECK)-Math.max(0,pivot-NECK)),turn=s.dir*Math.PI/2;
    if(from<NECK)body(s,at(WAIST),y,{from,to:Math.min(to,NECK),pivot:WAIST,turn,sy:k,girth:thin(k),raw,...look});
    if(to>NECK)body(s,at(Math.max(from,NECK)),y,{from:Math.max(from,NECK),to,pivot:Math.max(from,NECK),turn,raw:false,...look});
    return at;
  }
  function lashes(s,at,y,k,list){ // turns of cable around a body that lies along the line
    const g=thin(k);for(const u of list){const [bx,bw]=outline(s.target,TIED,u),w=Math.min(17,bw*g(u)+3);line(loop(at(u),y+s.dir*bx*g(u),5,w,-1.7,1.7),6,1);}
  }
  // One winch: the drum with its cable, half of the rival when his turn comes, and the front wheel over him.
  const MAST=122,FRAME=172,AXIS={u:.503,v:.495};
  function winch(s,i,t,front){
    if(t<POSTS[i]-.14)return;
    const x=post(s,i),flip=i?s.dir:-s.dir,way=flip,turn=way*wound(t),y=hub()+(1-ease(t,POSTS[i]-.14,.14))*-640+spring(s,'post'+i)*.4;
    ctx.save();ctx.translate(x,y);
    if(!front)workshop.draw('winch',0,0,FRAME,{flip,...AXIS});
    else{
      if(t>=CAUGHT){
        const half=i?1-WAIST:WAIST,q=clamp((wound(t)-8.5)*WIND/s.H/half),flat=track(t,[TURNS[0],1],[TURNS[0]+.06,.78],[TURNS[1],.78],[TURNS[1]+.06,.6],[TURNS[2],.6],[TURNS[2]+.06,.46],[TURNS[3],.46],[TURNS[3]+.06,.36]),spin=way*(wound(t)-8.5);
        ctx.save();ctx.rotate(spin);body(s,0,-WIND,{pose:TIED,from:i?1-half*q:0,to:i?1:half*q,pivot:i?1:0,turn:s.dir*Math.PI/2,bend:s.dir*s.H/WIND,sx:flat,raw:false});ctx.restore();
        if(gore.blood)workshop.draw('mince',0,0,FRAME*track(t,[TURNS[0],.80],[TURNS[3]+.06,1]),{flip,angle:spin,alpha:track(t,[TURNS[0],0],[TURNS[1],.55],[TURNS[2]+.06,1]),...AXIS});
      }
      const k=((Math.floor(turn*flip/(Math.PI/18))%6)+6)%6;workshop.draw('wheel'+k,0,0,FRAME,{flip,...AXIS});
    }
    ctx.restore();
    if(front&&gore.blood&&t>TURNS[0]){ctx.lineCap='round';for(let k=0;k<6;k++){const u=(hash(k,i+3)-.5)*78,l=Math.min(12+hash(k,i+4)*34,(t-TURNS[0])*(10+hash(k,6)*24)),y0=y+Math.sqrt(Math.max(0,62*62-u*u))-2;ctx.strokeStyle=RED[k%2];ctx.lineWidth=1.1+hash(k,i+9)*1.3;ctx.beginPath();ctx.moveTo(x+u,y0);ctx.lineTo(x+u,y0+l);ctx.stroke();ctx.fillStyle=RED[1];ctx.beginPath();ctx.ellipse(x+u,y0+l,ctx.lineWidth*.8,ctx.lineWidth*1.5,0,0,TAU);ctx.fill();}}
  }
  const wireAt=(s,q)=>wire()+4*q*(1-q)*(13+spring(s,'sag'));
  const linares={name:'ALTA TENSIÓN',cues:['arcShot','arcStorm','cable','chainRun','forkliftImpact','goreBones','goreCrunch','gorePeel','goreSlice','safetyChain','superThunder','woodHit'],length:7.7,
    owner:t=>t<.34?1:t<.84?walk(t,11):t<YANK-.12?0:t<NOTCH[0]-.14?12:t<LIVE-.12?(NOTCH.some(v=>t>v-.10&&t<v+.24)?12:0):t<LIVE+.34?1:t<PART?12:t<PART+.5?9:t<HANG?0:15,
    move(s,t){owner(s,lerp(s.home,s.x-s.dir*122,ease(t,.34,.5)));},
    cam:(s,t)=>({zoom:track(t,[0,1.42],[.34,1.36],[.60,1.22],[YANK,1.24],[NOTCH[0],1.30],[LIVE,1.38],[PART-.04,1.44],[PART+.12,1.24,'out'],[LACES,1.26],[5.7,1.16]),x:s.x-s.dir*track(t,[0,90],[.6,12],[1.2,0]),lift:track(t,[.3,0],[.6,20],[PART,26],[5.0,28],[5.8,36])}),
    update(s,t,{once,flow}){
      const Y=FLOOR-LINE,H=s.H;
      once(.05,()=>{say('meleeSwing');say('cable');});once(.32,()=>{say('goreSplat');kick(s,'tug',5);spray(s.x,FLOOR-H*.6,10,-Math.PI/2,3,240);});
      POSTS.forEach((v,i)=>once(v,()=>{const x=post(s,i);screenShake=14;pause(s,.04);say('woodHit');say('forkliftImpact');smoke(x,FLOOR-4,12,30,'#cdb894',40,60);debrisBurst(x,FLOOR,10);kick(s,'post'+i,i?90:-90);}));
      once(.70,()=>say('safetyChain'));once(YANK,()=>{say('chainRun');say('meleeSwing');screenShake=9;dustBurst(s.x,FLOOR,10);});once(YANK+.24,()=>{say('cable');kick(s,'twang',-420);});
      NOTCH.forEach((v,i)=>once(v,()=>{screenShake=10+i*4;pause(s,.05);say('chainRun');say(i>1?'goreCrunch':'gorePeel');say('woodHit');kick(s,'twang',i%2?430+i*90:-430-i*90);for(const k of [0,1])kick(s,'post'+k,k?-70:70);spray(s.x,Y,16+i*22,Math.PI/2,2.6,240+i*90,1);cloud(s.x,Y,1+i,18);pool(s.x,30+i*22);if(i===2)splash(4);}));
      if(within(t,NOTCH[1],PART))flow(t>NOTCH[2]?34:14,()=>spray(s.x+rnd(-12,12),Y+8,1,Math.PI/2,.7,70,1));
      once(LIVE,()=>{say('superThunder');say('arcShot');screenShake=16;});once(LIVE+.24,()=>say('arcStorm'));once(LIVE+.46,()=>say('arcShot'));
      if(within(t,LIVE,PART)){screenShake=Math.max(screenShake,7);flow(46,()=>burst(s.x+rnd(-SPAN,SPAN),Y,Math.random()<.5?'#bfe8ff':'#fff',1));kick(s,'twang',rnd(-40,40));}
      once(PART,()=>{hit(s,s.x,Y,3.2,.17);say('superCrush');say('goreSlice');cloud(s.x,Y,22,50);for(const d of [-1,1])spray(s.x+d*14,Y,120,d>0?0:Math.PI,1.1,900,1.25);spray(s.x,Y,120,Math.PI/2,2.4,560,1.2);splash(14,1.2);pool(s.x,175);for(let i=0;i<14;i++)toss('meat'+i%3,s.x+rnd(-20,20),Y+rnd(-10,14),rnd(-300,300),rnd(-420,120),rnd(.6,1.25));for(const k of [0,1])kick(s,'post'+k,k?260:-260);});
      once(CAUGHT,()=>{say('woodHit');say('goreSplat');say('chainRun');screenShake=12;for(const k of [0,1])kick(s,'post'+k,k?120:-120);});
      TURNS.forEach((v,i)=>once(v,()=>{screenShake=11;say(i%2?'goreCrush':'goreCrunch');say(i===3?'goreBones':'goreSplat');for(const k of [0,1]){const x=post(s,k);kick(s,'post'+k,(k?1:-1)*(i%2?80:-80));spray(x,hub(),46+i*8,-Math.PI/2+(k?1:-1)*s.dir*-.5,3.4,520,1.1);cloud(x,hub(),3,26);pool(x,46+i*20);toss(['bone','meat1','bone','meat0'][i],x,hub(),(k?-1:1)*s.dir*rnd(40,190),rnd(-420,-200),rnd(.8,1.1));}}));
      if(within(t,TURNS[0],LACES+.3))flow(50,()=>{const x=post(s,Math.random()<.5?0:1);spray(x+rnd(-34,34),hub()+40,2,Math.PI/2,.8,120,1.1);});
      // What the reels give back: his skull and bones from one, his boots from the other.
      once(LACES,()=>{say('goreSplat');say('meleeSwing');spray(post(s,0),hub()-20,30,-Math.PI/2+s.dir*.5,.8,480,1);const x=post(s,1);['skull','bone','ribs','bone','jaw','pelvis','bone'].forEach((k,i)=>toss(k,x,hub(),-s.dir*rnd(20,210),rnd(-420,-120),1.05,{delay:i*.05,bounce:.42}));toss('helmet',x,hub()-30,-s.dir*95,-520,1.05,{bounce:.5});});
      once(HANG,()=>{say('cable');say('goreSplat');screenShake=6;kick(s,'sag',260);kick(s,'swing',s.dir*-9);});once(HANG+.12,()=>say('goreBones'));
      if(within(t,HANG,7.2))flow(7,()=>spray(s.x+rnd(-14,14),wire()+100,1,Math.PI/2,.2,20,1.1));
      follow(s,'swing',0,38,1.5);follow(s,'sag',0,300,7);follow(s,'twang',0,900,8);for(const k of [0,1])follow(s,'post'+k,0,520,13);
    },
    back(s,t){
      for(const i of [0,1]){if(t<POSTS[i]-.14)continue;const y=-640*(1-ease(t,POSTS[i]-.14,.14)),x=post(s,i),lean=spring(s,'post'+i)*.0022;
        shadow(x,40,.5);ctx.save();ctx.translate(x,FLOOR+7+y);ctx.rotate(lean);if(t<POSTS[i]){ctx.beginPath();ctx.rect(-90,-420,180,420-26);ctx.clip();}workshop.draw('mast',0,8,MAST,{v:1});ctx.restore();} // the earth only comes up when it lands
      if(t>POSTS[1]){const q=ease(t,POSTS[1],.12);ctx.globalAlpha=q;const a=post(s,0)+s.dir*48,b=post(s,1)-s.dir*48;line(Array.from({length:13},(_,k)=>[lerp(a,b,k/12),wireAt(s,k/12)]),3.6);ctx.globalAlpha=1;}
      winch(s,0,t);winch(s,1,t);
    },
    draw(s,t){
      const H=s.H,d=s.dir,Y=FLOOR-LINE,k=taut(t),tw=spring(s,'twang')*.55,up=track(t,[YANK,0],[YANK+.26,1,'back']),flat=ease(t,YANK,.24);
      if(t<PART){
        const x=s.x,low=FLOOR-H*WAIST,y=lerp(low,Y,up)+(t>YANK+.24?tw:0),live=t>LIVE,flick=live&&Math.floor(t*17)%2===0,shake=live?Math.sin(t*131)*3:t>NOTCH[2]?Math.sin(t*90)*1.6:0;
        const a=d*Math.PI/2*flat,knot=u=>[x+Math.sin(a)*(u-WAIST)*H*k,y-Math.cos(a)*(u-WAIST)*H*k],chest=knot(.64),feet=knot(.10);
        shadow(x,52+flat*(k-1)*46+flat*20,.42-.16*flat);
        const run=clamp((t-.66)/.14),slack=(1-ease(t,.82,.18))*54; // both reels hook on
        const pull=(i,end)=>{const a=[post(s,i),Y],b=[lerp(a[0],end[0],run),lerp(a[1],end[1],run)];cord([a,[(a[0]+b[0])/2,(a[1]+b[1])/2+slack+(live?Math.sin(t*140+i)*3:0)],b]);};
        if(t>.66){pull(1,chest);pull(0,feet);}
        if(t<.30)nervous(s,t);
        else if(t<YANK)body(s,s.x+spring(s,'tug'),FLOOR,{pose:TIED,turn:Math.sin(t*26)*.03,wave:.07,phase:t*20});
        else if(flat<1||k<1.02){body(s,x+shake,y,{pose:TIED,pivot:WAIST,turn:a,wave:.13,phase:t*22});if(flat>=1)lashes(s,u=>x+d*H*(u-WAIST),y,1,[.08,.13,.56,.61,.66]);}
        else{
          let at;
          if(live&&flick){at=strung(s,x+shake,y,k,{shade:'xray'});ctx.save();ctx.translate(x+shake,y);ctx.rotate(d*Math.PI/2);ctx.scale(1,lerp(1,k,.8));skeleton(s,0,H*WAIST,t,{glow:.9,limp:.7,jaw:1,hat:false});ctx.restore();}
          else at=strung(s,x+shake,y,k,{flash:live&&t%.12<.05?.4:0});
          lashes(s,at,y,k,[.08,.12,.60,.64,.68]);
          if(gore.blood&&k>1.5){ctx.lineCap='round';for(let i=0;i<7;i++){const u=(hash(i,4)-.5)*30,l=(k-1.45)*(12+hash(i,6)*40);ctx.strokeStyle=RED[i%2];ctx.lineWidth=.9+hash(i,7)*1.5;ctx.beginPath();ctx.moveTo(x+u,y-3);ctx.lineTo(x+u,y+6+l);ctx.stroke();}}
        }
        if(t>.30&&t<YANK)winds(s.x+spring(s,'tug'),FLOOR,H,3*clamp((t-.30)*9),.52,.66,.15);
        if(t>.70&&t<YANK)winds(s.x,FLOOR,H,2*clamp((t-.70)*9),.09,.15,.12);
        if(t>=.05&&t<.80){ // thrown from his own hand, and let go when the reels take over
          const at=edition.hand(s.owner);if(at){const q=clamp((t-.05)/.25),end=[lerp(at.x,s.x,q),lerp(at.y,FLOOR-H*.60,q)],loose=clamp((t-.62)/.18);ctx.save();ctx.globalAlpha=1-loose;cord([[at.x,at.y],[(at.x+end[0])/2,(at.y+end[1])/2+(t<.30?-44:20+Math.sin(t*36)*6)],end]);ctx.restore();edition.grip(s.owner,at,9);}}
        if(live){
          for(let i=0;i<4;i++){const u=i/4*2-1,a=s.x+u*SPAN,b=s.x+(u+.5)*SPAN;drawElectricArc(a,Y+(hash(i,Math.floor(t*20))-.5)*16,b,Y+(hash(i+3,Math.floor(t*20))-.5)*16,t,4.6,i);}
          for(let i=0;i<3;i++)drawElectricArc(s.x+(i-1)*70,Y+12,s.x+(hash(Math.floor(t*15)+i)-.5)*420,FLOOR+4,t,3,i+5);
          for(const i of [0,1])drawElectricArc(post(s,i),wire(),post(s,i)+(hash(Math.floor(t*18),i)-.5)*60,Y,t,3.6,i+9);
          ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.6;edition.glow(s.x,Y,H*k*.62,46,'#2f8dff');ctx.restore();
        }
      }else if(t<TURNS[0]+.3){
        // Each half flies home along its own cable, shrinking back like rubber.
        const q=clamp((t-PART)/(CAUGHT-PART)),k2=track(t,[PART,2.22],[CAUGHT,1,'out']),ends=[];
        for(const i of [0,1]){
          const start=i?H*((NECK-WAIST)*2.22+1-NECK):H*WAIST*2.22,tip=s.x+(i?d:-d)*lerp(start,SPAN,q**1.6),half=i?1-WAIST:WAIST,in1=t>CAUGHT?clamp((wound(t)-8.5)*WIND/H/half):0;if(in1>=1)continue;
          if(q<1)line([[post(s,i),Y],[tip,Y]]);
          const edge=i?1-half*in1:half*in1;strung(s,tip,Y,k2,{from:i?WAIST:edge,to:i?edge:WAIST,pivot:edge===0?0:edge,raw:i?'from':'to'});ends[i]=tip-(i?d:-d)*(i?H*((NECK-WAIST)*k2+1-NECK):H*WAIST*k2);
        }
        if(gore.blood&&q<.8&&ends.length>1){ctx.lineCap='round';for(let i=0;i<5;i++){ctx.strokeStyle=RED[i%3+1];ctx.lineWidth=(6-i*.6)*(1-q);ctx.beginPath();for(let j=0;j<=14;j++){const u=j/14;ctx.lineTo(lerp(ends[0],ends[1],u),Y+(i-2)*3+Math.sin(u*Math.PI)*(16+i*9)*(1+q*2)+Math.sin(u*19+i*2)*5);}ctx.stroke();}}
      }
      winch(s,0,t,1);winch(s,1,t,1);
      if(t>LACES){ // his boots, tied by the laces, end up where old boots always do
        const f=clamp((t-LACES)/(HANG-LACES)),on=f>=1,a=(post(s,0)+post(s,1))/2,wy=wireAt(s,.5),x=lerp(post(s,0),a,f),y=on?wy:lerp(hub()-24,wy,f)-Math.sin(f*Math.PI)*62,swing=spring(s,'swing');
        for(const i of [0,1]){const l=on?(i?84:58):42,g=on?swing*(i?.10:.13)+(i?.10:-.10):(i?0:Math.PI)+t*15,bx=x+Math.sin(g)*l,by=y+Math.cos(g)*l;for(const [w,c] of [[3.4,'#1d1510'],[1.7,'#e9dcc2']]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(bx,by);ctx.stroke();}
          ctx.save();ctx.translate(bx,by);ctx.rotate(on?-g:-g);workshop.draw('boot',5*(i?1:-1),13,40,{flip:i?1:-1,v:.5});ctx.restore();}
        if(on){ctx.strokeStyle='#e9dcc2';ctx.lineWidth=2.4;ctx.beginPath();ctx.arc(x,y,4,Math.PI,TAU);ctx.stroke();}
      }
    }};

  // Gabriel --------------------------------------------------------------------
  const CUTS=[[.62,.74],[.94,.55],[1.26,.37],[1.58,.19]],SNAP=2.72,BARS=['#42caff','#ffb13d','#ff3263','#6ef29a'];
  const parts=[[.74,1],[.55,.74],[.37,.55],[.19,.37],[0,.19]];
  const gabriel={name:'RUTA CRÍTICA',cues:['click','goreSlice'],length:6.4,
    owner:t=>t<.3?9:t<1.95?(CUTS.some(([v])=>t>v-.14&&t<v+.12)?1:4):t<SNAP-.2?0:t<SNAP+.5?12:t<4.0?0:15,
    cam:(s,t)=>({zoom:track(t,[0,1.42],[1.6,1.5],[2.6,1.78],[SNAP+.2,1.7],[3.7,1.36],[5,1.28]),x:s.x-s.dir*track(t,[0,90],[1.6,60],[2.6,8],[3.6,50])}),
    update(s,t,{once,flow}){
      CUTS.forEach(([v,h],i)=>{once(v-.16,()=>say('meleeSwing'));once(v,()=>{const y=FLOOR-s.H*h;pause(s,.075);screenShake=9+i*2;say('goreSlice');for(const d of [-1,1])spray(s.x+d*16,y,26+i*6,d>0?-.12:Math.PI+.12,.35,620,1.05);cloud(s.x,y,3,26);s['cut'+i]=t;});});
      if(within(t,1.7,SNAP))flow(9,()=>{const h=CUTS[Math.floor(rnd(0,4))][1];spray(s.x+rnd(-16,16),FLOOR-s.H*h,2,Math.PI/2,1.6,60,.9);});
      once(1.7,()=>pool(s.x,48));
      once(SNAP,()=>{say('click');say('goreSlice');});
      parts.slice(0,4).forEach(([from,to],i)=>once(SNAP+.16+i*.17,()=>{const y=FLOOR-s.H*(from+to)/2,d=i%2?-1:1;say(i%2?'goreSplat':'goreCrush');toss('slice',s.x+d*8,y,[210,-150,300,-40][i]*s.dir,-rnd(110,200),1,{who:s.target,from,to,turn:0,spin:d*rnd(2.4,4.2),bounce:.16,lift:12});spray(s.x,FLOOR-s.H*from,46,-Math.PI/2,.75,560,1.1);cloud(s.x,y,4,30);pool(s.x,80+i*28);screenShake=8;}));
      if(within(t,SNAP+.2,4.9))flow(70*(1-(t-SNAP-.2)/2),()=>spray(s.x,FLOOR-s.H*.19*(t>SNAP+.8?1:2.4),3,-Math.PI/2+Math.sin(t*9)*.18,.35,420,1));
      once(3.92,()=>{say('powerHit');screenShake=16;pause(s,.06);splash(8);});
    },
    draw(s,t){
      // The bars of the schedule cross the arena like blades.
      if(t<SNAP+.95)shadow(s.x,52);
      const open=t>SNAP;
      if(t<CUTS[0][0])nervous(s,t);
      else parts.forEach(([from,to],i)=>{
        if(open&&i<4&&t>=SNAP+.16+i*.17)return;
        const done=i<4&&s['cut'+i]!==undefined,above=CUTS.filter(([v],k)=>k>=i&&t>=v).length,q=i<4?t-(s['cut'+Math.min(3,i)]??t):0,slip=done?Math.sin(clamp(q/.16)*Math.PI)*9*s.dir+(i%2?2.5:-2.5)*Math.min(1,q*4):0;
        body(s,s.x+slip+(open?Math.sin(t*60+i)*2:Math.sin(t*2.2)*above*.5),FLOOR,{from,to,raw:open});
      });
      if(!open)CUTS.forEach(([v,h],i)=>{ // the thin red line each one leaves behind
        const q=t-v;if(q<0)return;const [bx,bw]=outline(s.target,3,h),w=bw*clamp(q/.05),x=s.x+bx,y=FLOOR-s.H*h;ctx.strokeStyle=gore.blood?RED[2]:'#dfe9ff';ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(x-w,y);ctx.lineTo(x+w,y+1);ctx.stroke();
        if(q<.2){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1-q/.2;edition.glow(x,y,150,9,BARS[i]);ctx.fillStyle='#fff';ctx.fillRect(x-240,y-1,480,2);ctx.restore();}
      });
      CUTS.forEach(([v,h],i)=>{const q=(t-(v-.30))/.60;if(q<0||q>1)return;const x=lerp(s.home+s.dir*40,s.x+s.dir*(s.x-s.home)*s.dir*2.6,q**1.5),y=FLOOR-s.H*h;ctx.save();ctx.globalAlpha=clamp(q*6)*clamp((1-q)*5);for(let k=5;k>0;k--){ctx.globalAlpha*=.62;edition.block(x-s.dir*k*26,y,150,17,BARS[i],t*4);}ctx.globalAlpha=clamp(q*6)*clamp((1-q)*5);edition.block(x,y,176,20,BARS[i],t*4);ctx.restore();});
      if(t>=SNAP&&t<SNAP+.25){const at=edition.hand(s.owner);if(at){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1-(t-SNAP)/.25;edition.glow(at.x,at.y,60,60,'#9fe8ff');ctx.restore();}}
    },
    top(s,t){stamp('TAREA ELIMINADA',s.x,FLOOR-s.H*.72,clamp((t-3.80)/.12)*(t<6.9?1:clamp(1-(t-6.9)*3)),'#e01525',34,-.10);}};

  // Heraldo --------------------------------------------------------------------
  // One single object from start to end: the rival is rolled where he stands, the
  // roll is squeezed until it fits a fist, struck on the ground like a match and
  // smoked. From the moment his fist closes on it, it hangs from that fist.
  const GRIPS=[1.50,1.80],CAP=1.94,GRAB=2.24,STRIKE=2.74,MOUTH=3.34,DRAGS=[3.62,4.52],FLICK=5.42,TOUCH=5.98,STOMP=6.64,BESIDE=70,STEPIN=14,TRAY=104,CORK=.215;
  const mouth=s=>{const o=s.owner,H=bodyHeight(o);return {x:o.x+s.dir*H*.062,y:o.y-H*.865};};
  const left=t=>lerp(1,.36,ease(t,DRAGS[0],.6)*.5+ease(t,DRAGS[1],.6)*.5);
  const slim=t=>track(t,[GRIPS[0],56],[GRIPS[0]+.09,42,'back'],[GRIPS[1],42],[GRIPS[1]+.09,29,'back'],[GRAB,29],[GRAB+.10,15.5,'back']),long=(s,t)=>s.H*track(t,[GRAB,1.06],[GRAB+.1,.94,'back']);
  // The cigarette with its filter on x,y, running along `angle` (0: away from the
  // owner; 90°: hanging). `open` is what is still to be rolled at the filter's side,
  // `burnt` what is left, `fist` where along it the fingers are closed.
  function roll(s,x,y,angle,length,width,{open=0,burnt=1,lit=0,stain=0,squirm=0,fist=0,t=0}={}){
    if(!workshop.ready())return;const n=CORK+(1-CORK)*burnt;if(n<=open)return;
    ctx.save();ctx.translate(x,y);ctx.scale(s.dir,1);ctx.rotate(angle);ctx.imageSmoothingEnabled=true;
    const thin=ease(-width,-40,18),paint=(name,alpha)=>{ // drawn in slices, so whoever is inside can still be seen kicking
      if(alpha<=0)return;const f=workshop.frames[name],slices=squirm?mobileRendering?20:36:1,at=u=>u>CORK?squirm*Math.sin(u*9+t*31)*Math.sin(Math.min(1,(u-CORK)*2)*Math.PI*.5):0;ctx.globalAlpha=alpha;
      for(let i=0;i<slices;i++){const a=lerp(open,n,i/slices),b=lerp(open,n,(i+1)/slices),m=(a+b)/2,swell=1+Math.abs(at(m))*.05;ctx.drawImage(workshop.sheet,f[0]+f[2]*a,f[1],f[2]*(b-a),f[3],length*a-.3,-width/2*swell+at(m),length*(b-a)+.6,width*swell);}};
    const wet=gore.blood?stain:0;
    if(thin<1){paint('parcel0',1);paint('parcel1',wet);}if(thin>0){paint('human0',thin);paint('human1',thin*wet);}
    ctx.globalAlpha=1;
    if(fist){const c=length*fist,g=ctx.createLinearGradient(c-15,0,c+15,0);g.addColorStop(0,'rgba(24,10,4,0)');g.addColorStop(.22,'rgba(24,10,4,.62)');g.addColorStop(.78,'rgba(24,10,4,.62)');g.addColorStop(1,'rgba(24,10,4,0)');ctx.fillStyle=g;ctx.fillRect(c-15,-width*.48,30,width*.96);} // shadow of the fingers
    if(lit){const e=length*n;workshop.draw('ember',e+1,0,width*.78,{angle:0});ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.55;edition.glow(e,0,width*(1.1+lit*1.3),width*(1.1+lit*1.3),'#ff6a1a');}
    ctx.restore();
  }
  // Where his fist is, and how the cigarette passes through it, at any moment
  // after he grabs it: `u` is the point of the cigarette between his fingers.
  const HALF=Math.PI/2;
  function held(s,t){
    const at=edition.hand(s.owner);if(!at)return null;const l=long(s,t),smoking=at.pose===17;
    let x=at.x,y=at.y,u=track(t,[GRAB,.10],[STRIKE,.10],[MOUTH,.16],[DRAGS[0]+.62,.16]),a;
    if(smoking){x+=s.dir*at.tall*.066;y-=at.tall*.016;u=.076;a=.03+Math.sin(t*2.6)*.03;} // in this pose the listed point is his mouth
    else if(t<MOUTH)a=track(t,[GRAB,HALF],[GRAB+.18,HALF],[STRIKE-.06,.62],[STRIKE+.02,.98],[STRIKE+.20,2.02,'in'],[MOUTH-.08,-.55]);
    else a=t>FLICK-.12?-.5:-.62+Math.sin(t*3)*.05;
    return {x:x-s.dir*Math.cos(a)*u*l,y:y-Math.sin(a)*u*l,a,u,at:{...at,x,y}};
  }
  const tipOf=(s,t)=>{const h=held(s,t);if(!h)return {x:s.x,y:FLOOR-20};const l=long(s,t)*(CORK+(1-CORK)*left(t));return {x:h.x+s.dir*Math.cos(h.a)*l,y:h.y+Math.sin(h.a)*l};};
  const tray=s=>s.x+s.dir*TRAY;
  const fernando={name:'ÚLTIMA PITADA',cues:['altFernando','fireWhoosh','goreBones','goreCrunch','goreCrush','gorePeel','goreSlice','goreSplat','meleeSwing','superCrush','heavyStep','lighter','tapeWrap'],length:8.7,
    owner:t=>t<.20?1:t<1.06?(t%.36<.18?0:1):t<GRIPS[0]-.18?walk(t,11):t<GRAB-.10?(GRIPS.some(v=>t>v-.10&&t<v+.20)?4:0):t<STRIKE+.26?1:t<MOUTH?19:DRAGS.some(v=>t>v+.66&&t<v+.90)?19:t<FLICK-.12?17:t<FLICK+.28?1:t<STOMP-.50?0:t<STOMP-.03?10:t<STOMP+.32?8:15,
    // His step is measured from his fist, so the hand reaches the cigarette and not the other way round.
    move(s,t){const q=clamp((t-STOMP+.48)/.48),near=s.x-s.dir*BESIDE,strike=track(t,[GRAB+.18,0],[STRIKE-.06,-10],[STRIKE+.20,16,'in'],[MOUTH,0]);owner(s,q>0?lerp(near,tray(s),q):lerp(s.home,near,ease(t,1.06,.32))+s.dir*(strike-STEPIN*ease(t,GRAB-.12,.10)),FLOOR-(q>0?Math.sin(q*Math.PI)*150+27*q:0));},
    cam:(s,t)=>({zoom:track(t,[0,1.42],[1.1,1.52],[GRIPS[1],1.72],[GRAB+.1,1.84],[STRIKE,1.72],[MOUTH+.1,1.86],[FLICK-.1,1.9],[FLICK+.35,1.42],[STOMP-.4,1.34],[STOMP,1.6,'hit'],[7.5,1.3]),x:track(t,[0,s.x-s.dir*90],[1.1,s.x-s.dir*50],[GRAB,s.x-s.dir*26],[MOUTH,s.x-s.dir*2],[FLICK,s.x-s.dir*6],[TOUCH,s.x+s.dir*50],[7.5,s.x+s.dir*70]),lift:track(t,[1.2,0],[GRAB,16],[STRIKE,4],[MOUTH,24],[FLICK,24],[FLICK+.4,0])}),
    update(s,t,{once,flow}){
      const H=s.H,top=FLOOR-long(s,t);
      once(.08,()=>{say('meleeSwing');say('tapeWrap');});once(.52,()=>say('tapeWrap'));once(.90,()=>say('gorePeel'));if(within(t,.22,1.0))flow(24,()=>dustBurst(s.x+rnd(-26,26),FLOOR,1));
      GRIPS.forEach((v,i)=>once(v,()=>{screenShake=9+i*3;pause(s,.055);say(i?'goreCrush':'goreCrunch');say('goreSplat');kick(s,'gulp',-60-i*20);for(const d of [-1,1])spray(s.x+d*8,FLOOR-long(s,t)*(1-CORK),18+i*12,-Math.PI/2+d*.5,.8,380+i*70,1);spray(s.x,FLOOR-4,16+i*8,-Math.PI/2,2.8,240,1);pool(s.x,40+i*18);if(i){toss('boot',s.x,FLOOR-14,-s.dir*150,-300);toss('boot',s.x,FLOOR-14,s.dir*170,-330);}}));
      once(CAP,()=>{say('tapeWrap');say('gorePeel');});
      once(GRAB,()=>{screenShake=15;pause(s,.07);say('goreCrunch');say('goreBones');for(const y of [top,FLOOR-3])spray(s.x,y,34,y===top?-Math.PI/2:-Math.PI/2,y===top?.6:2.8,420,1);cloud(s.x,FLOOR-70,5,24);pool(s.x,80);splash(4);});
      once(STRIKE-.10,()=>say('meleeSwing'));once(STRIKE+.02,()=>{say('goreSlice');dustBurst(s.x,FLOOR,8);});
      if(within(t,STRIKE,STRIKE+.22)){const e=tipOf(s,t);flow(90,()=>burst(e.x,Math.min(FLOOR-2,e.y),Math.random()<.4?'#ffe0a0':'#ff7a2c',1));}
      once(STRIKE+.12,()=>{say('fireWhoosh');say('lighter');});if(within(t,STRIKE+.14,MOUTH)){const e=tipOf(s,t);flow(26,()=>smoke(e.x,e.y-6,1,8,'#a59fa3',60,5,.5));}
      once(MOUTH,()=>say('altFernando'));
      const m=mouth(s),e=tipOf(s,t);
      if(within(t,MOUTH,FLICK))flow(9,()=>smoke(e.x,e.y-8,1,7,'#a59fa3',54,4,.42));
      DRAGS.forEach((v,i)=>{once(v,()=>{say('fireWhoosh');say('goreCrunch');});once(v+.30,()=>say(i?'goreBones':'goreSplat'));
        if(within(t,v,v+.62)){flow(46,()=>burst(e.x,e.y+rnd(-10,10),'#ff7a2c',1));flow(20,()=>spray(e.x,e.y+8,1,Math.PI/2,.7,60,1.1));flow(26,()=>toss('ash',e.x+rnd(-3,5),e.y+rnd(-6,8),s.dir*rnd(-10,50),rnd(-40,30),rnd(.12,.3),{bounce:.1}));}
        // What does not burn drops out with the ash.
        once(v+.26,()=>{(i?['skull','bone','ribs','bone']:['bone','bone','pelvis']).forEach((k,j)=>toss(k,e.x+s.dir*4,e.y+6,s.dir*rnd(10,70),rnd(-70,20),k==='bone'?.8:.72,{delay:j*.07,bounce:.4,wet:.2}));pool(e.x,42+i*16);});
        if(within(t,v+.62,v+.86))flow(46,()=>smoke(m.x+s.dir*4,m.y-16,1,8,'#dad6dd',95,4,.62,s.dir*120));});
      once(FLICK,()=>say('meleeSwing'));once(TOUCH-.34,()=>{say('heavyStep');screenShake=10;smoke(tray(s),FLOOR-4,8,20,'#cdb894',24,70);for(const p of gore.pieces){const gap=p.x-tray(s);if(Math.abs(gap)>125)continue;const way=gap<0?-1:1;p.rest=0;p.vx=way*(330-Math.abs(gap)*1.3+rnd(0,90));p.vy=-rnd(230,420);p.spin=way*rnd(4,11);}});
      once(TOUCH,()=>{say('goreSplat');say('fireWhoosh');burst(tray(s),FLOOR-18,'#ff7a2c',18);smoke(tray(s),FLOOR-24,6,14,'#8d8a88',60,16);});
      once(STOMP,()=>{const x=tray(s);hit(s,x,FLOOR-20,3.2,.16);say('superCrush');spray(x,FLOOR-14,190,-Math.PI/2,2.6,900,1.3);for(const d of [-1,1])spray(x+d*60,FLOOR-10,50,d>0?-.12:Math.PI+.12,.35,900,1.1);remains(x,FLOOR-24,1,4);smoke(x,FLOOR-10,14,34,'#8d8a88',60,70);splash(14,1.2);pool(x,170);toss('helmet',x,FLOOR-40,s.dir*70,-1050,1,{bounce:.5});});
      once(7.30,()=>{const q=mouth(s);for(let i=0;i<8;i++)smoke(q.x+s.dir*(6+i*3),q.y,1,8+i,'#d7d3da',10,3,.6,s.dir*180);});
      follow(s,'gulp',0,300,11);
    },
    back(s,t){
      if(t>TOUCH-.64){const y=track(t,[TOUCH-.64,-420],[TOUCH-.34,0,'in']),q=t>=STOMP?.62:1;shadow(tray(s),96,.5);workshop.draw('ashtray',tray(s),FLOOR+16+y,196,{v:.94,sy:q});}
    },
    draw(s,t){
      const H=s.H,q=ease(t,.20,.86),w=slim(t),l=long(s,t),gulp=spring(s,'gulp');
      if(t<GRAB+.06){
        shadow(s.x,lerp(52,30,ease(t,GRIPS[0],.8)));
        // From the boots up: the paper stops at his neck, and the cork goes over his head at the end.
        const cap=ease(t,CAP,.18),open=lerp(1,CORK,q)*(1-cap),top=FLOOR+3-l*(1-open),sink=cap,wob=t<1.1?Math.sin(t*24)*.045:Math.sin(t*19)*.018;
        if(t<.12)nervous(s,t);
        else if(sink<1){ // only what still sticks out of the paper
          ctx.save();ctx.beginPath();ctx.rect(s.x-120,-300,240,300+top+4);ctx.clip();
          const squash=1-(56-w)/56*.34;body(s,s.x,FLOOR+sink*H*.20-gulp*.12,{pose:15,turn:wob,from:Math.max(0,q*.74),raw:false,sx:squash*(1-sink*.35),wave:.04,phase:t*18});ctx.restore();
        }
        const a=HALF-(t<1.1?wob:Math.sin(t*19)*.012);
        if(q>0)roll(s,s.x-s.dir*Math.cos(a)*l,FLOOR+3-Math.sin(a)*l,a,l,w,{open,stain:ease(t,GRIPS[0],.75),squirm:t>GRIPS[0]?1.3:0,t});
        const at=edition.hand(s.owner);
        if(at&&t<1.12){ // a ribbon of rolling paper from his fist to the edge of the roll
          const f=clamp((t-.02)/.18),x1=lerp(at.x,s.x-s.dir*w*.40,f),y1=lerp(at.y,Math.min(FLOOR-12,top+12),f),edge=(u,o)=>[lerp(at.x,x1,u),lerp(at.y,y1,u)+Math.sin(u*Math.PI)*15+Math.sin(u*8-t*26)*5*Math.sin(u*Math.PI)+o*(4+9*u+3*u*Math.sin(u*7-t*21))];
          ctx.save();ctx.globalAlpha=clamp((1.12-t)*9);const g=ctx.createLinearGradient(at.x,at.y,x1,y1);[['#8f887b',0],['#d8d3c8',.16],['#a9a294',.40],['#d3cec3',.66],['#8d8678',1]].forEach(([c,p])=>g.addColorStop(p,c));ctx.fillStyle=g;ctx.strokeStyle='rgba(60,52,42,.45)';ctx.lineWidth=.8;
          ctx.beginPath();for(let k=0;k<=16;k++)ctx.lineTo(...edge(k/16,-1));for(let k=16;k>=0;k--)ctx.lineTo(...edge(k/16,1));ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();edition.grip(s.owner,at,10);
        }
        if(at&&at.pose===4&&t>1.2)edition.grip(s.owner,{...at,x:at.x-s.dir*2,y:at.y-3},17); // the near palm presses on it, the other one stays behind
        if(at&&t>=GRAB-.08)edition.grip(s.owner,at,10);
      }else if(t<FLICK){
        const h=held(s,t),glow=DRAGS.reduce((a,v)=>Math.max(a,Math.sin(clamp((t-v)/.62)*Math.PI)),0);if(!h)return;
        shadow(s.x,lerp(30,56,ease(t,STRIKE,.3)),.28);
        roll(s,h.x,h.y,h.a,l,w,{burnt:left(t),stain:1,lit:t>STRIKE+.12?.55+glow*1.1+.15*Math.sin(t*31):0,squirm:.7+glow*1.1,fist:h.u,t});
        edition.grip(s.owner,h.at,h.at.pose===17?8.5:10); // his fingers, closed over it
      }else if(t<STOMP){
        const f=clamp((t-FLICK)/(TOUCH-FLICK)),m=mouth(s),rest=f>=1,hop=rest?Math.abs(Math.sin((t-TOUCH)*15))*7:0,spin=f*TAU*2;
        const cl=l*(CORK+(1-CORK)*left(t)),cx=lerp(m.x+s.dir*cl/2,tray(s),f),cy=lerp(m.y,FLOOR-26,f*f)-Math.sin(f*Math.PI)*100-hop,a=rest?-.22+Math.sin(t*28)*.06:spin-.22*f;
        roll(s,cx-s.dir*Math.cos(a)*cl/2,cy-Math.sin(a)*cl/2,a,l,w,{burnt:left(t),stain:1,lit:.9,squirm:3,t});
      }
      // The second breath of smoke says it all.
      const g=t-DRAGS[1]-.78;if(g>0&&g<1.1){const m=mouth(s),k=ease(g,0,.5),fade=clamp(g*4)*clamp((1.1-g)*2);ctx.save();ctx.globalAlpha=.50*fade;ctx.globalCompositeOperation='screen';workshop.draw('skull',m.x+s.dir*(40+g*48),m.y-48-g*30,34+k*26,{flip:s.dir});ctx.restore();}
    }};

  // Germán ---------------------------------------------------------------------
  const BLOWS=[.86,1.30,1.74,2.18,2.98],SIGN=132,GRIP=.63,REACH=SIGN*420/160*(GRIP-.17);
  const german={name:'CLAUSURADO',cues:['altGerman','altGermanBack','forkliftImpact'],length:6.6,
    owner:t=>t<.30?0:t<3.35?(BLOWS.some(v=>t>v-.07&&t<v+.19)?1:12):t<4.2?4:15,
    move(s,t){const n=count(BLOWS,t),k=n<5?BLOWS[n]:9,q=n===4?clamp((t-2.55)/(k-2.55)):0;owner(s,s.x-s.dir*(t<3.5?track(t,[0,200],[.5,196],[2.4,190],[2.98,182]):lerp(182,205,ease(t,3.5,.4))),FLOOR-Math.sin(clamp(q)*Math.PI)*92);},
    cam:(s,t)=>({zoom:track(t,[0,1.42],[2.18,1.5],[2.7,1.22],[2.98,1.62,'hit'],[3.9,1.36],[5,1.36]),x:s.x-s.dir*track(t,[0,90],[2.9,60],[4,40])}),
    update(s,t,{once,flow}){
      once(.12,()=>say('altGerman'));
      BLOWS.forEach((v,i)=>{once(v-.16,()=>say('meleeSwing'));once(v,()=>{const y=FLOOR-s.H*(1-(i+1)*.19);hit(s,s.x,Math.min(y,FLOOR-14),.7+i*.5,.07+i*.02);say('altGermanBack');say('forkliftImpact');debrisBurst(s.x,FLOOR,8+i*4);smoke(s.x,FLOOR-6,6+i*3,26,'#cdb894',46,70);for(const d of [-1,1])spray(s.x+d*18,FLOOR-8,18+i*12,d>0?-.45:Math.PI+.45,.5,520,1);addScar(s.x);
        if(i===4){say('superCrush');screenShake=30;splash(14,1.2);spray(s.x,FLOOR-6,230,-Math.PI/2,.55,1050,1.35);pool(s.x,175);remains(s.x,FLOOR-10,.9,5);for(let k=0;k<10;k++)toss('rubble',s.x+rnd(-40,40),FLOOR-10,rnd(-360,360),rnd(-560,-160),rnd(.5,1.2));}});});
      if(within(t,2.98,4.1))flow(80*(1-(t-2.98)/1.12),()=>spray(s.x,FLOOR-4,3,-Math.PI/2,.35,760*(1-(t-2.98)/1.4),1.1));
      for(const v of [3.72,3.86])once(v,()=>{say('forkliftImpact');screenShake=6;});once(4.3,()=>{say('powerHit');screenShake=10;pause(s,.04);});
    },
    back(s,t){const n=count(BLOWS,t);if(n)crater(s.x,34+n*9,ease(t,BLOWS[0],.05),n===5);},
    draw(s,t){
      const n=count(BLOWS,t),since=t-last(BLOWS,t),deep=v=>v/5*.92*s.H,sunk=n?lerp(deep(n-1),deep(n),track(since,[0,.2],[.045,1.12],[.12,.96],[.2,1])):0;
      if(n<5){ctx.save();ctx.beginPath();ctx.rect(s.x-500,-900,1000,900+FLOOR+6);ctx.clip();if(!n){shadow(s.x,52);nervous(s,t);}else body(s,s.x+(since<.3?Math.sin(t*90)*3*(1-since/.3):Math.sin(t*5)*2),FLOOR+sunk,{pose:15,sx:1+(since<.12?.10:0),sy:since<.12?.93:1});ctx.restore();
        if(n)for(let i=0;i<9;i++){const a=i/9*Math.PI;workshop.draw('rock'+i%6,s.x+Math.cos(a)*(40+n*8),FLOOR+8+Math.sin(a)*9,13+n*2+hash(i)*8,{angle:i*2});}}
      else helmet(s.x+Math.sin(since*9)*4*(1-clamp(since)),FLOOR-15-Math.abs(Math.sin(clamp(since*2.2)*Math.PI))*46,64,Math.sin(since*11)*.25*(1-clamp(since*.8)));
      // STOP paddle in both hands: he winds it up behind his back and brings it down.
      const at=edition.hand(s.owner);
      if(at&&t<3.42){
        const next=BLOWS[n]??99,rest=Math.max(0,s.H-deep(n))+46,aim=v=>{const y=FLOOR-(Math.max(0,s.H-deep(v))+44);return Math.acos(clamp((at.y-y)/REACH,-.55,.97));},land=aim(Math.max(1,n)),back=n===4?-1.25:-.85;
        const a=!n&&t<.7?track(t,[.10,2.2],[.42,back,'out']):since<.17?land-.04*Math.sin(since*60):track(t,[last(BLOWS,t)+.17,land],[Math.min(next-.12,last(BLOWS,t)+.40),back],[next-.12,back],[next,aim(n+1),'in']);
        const draw=(k,alpha)=>workshop.draw('paddle',at.x,at.y,SIGN,{v:GRIP,angle:s.dir*k,alpha});
        if(t>next-.12&&t<next)for(let i=4;i>0;i--)draw(a-i*.16,.13*(5-i)/4);draw(a,1);
        if(gore.blood&&n){const hx=at.x+Math.sin(a*s.dir)*REACH,hy=at.y-Math.cos(a)*REACH;ctx.fillStyle=RED[1];for(let i=0;i<n*4;i++){const r=3+hash(i,4)*9;ctx.beginPath();ctx.ellipse(hx+(hash(i)-.5)*82,hy+(hash(i,2)-.5)*82,r*1.2,r,hash(i,3)*3,0,TAU);ctx.fill();}}
        edition.grip(s.owner,at,12);
      }else if(t>4.15){const x=s.owner.x-s.dir*58,y=track(t,[4.15,-300],[4.32,0,'in']);workshop.draw('paddle',x,FLOOR+8+y,74,{v:1,angle:-s.dir*.05+.10*Math.sin((t-4.32)*26)*Math.exp(-(t-4.32)*5)*(t>4.32)});}
      if(t>3.5){
        for(const d of [-1,1]){const y=track(t,[3.5+(d>0)*.14,-420],[3.72+(d>0)*.14,0,'in']);edition.prop('cone',s.x+d*108,FLOOR+9+y,50);}
        const run=ease(t,3.95,.32);if(run>0)for(const [a,b] of [[-36,-52],[-54,-34]]){const x0=s.x-108,x1=lerp(x0,s.x+108,run);ctx.lineCap='butt';for(const [w,c,dash] of [[15,'#17181c'],[13,'#f6d02c'],[13,'#17181c',[13,13]]]){ctx.setLineDash(dash||[]);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x0,FLOOR+a);ctx.quadraticCurveTo((x0+x1)/2,FLOOR+(a+b)/2+14+3*Math.sin(t*3),x1,FLOOR+lerp(a,b,run));ctx.stroke();}ctx.setLineDash([]);}
      }
    },
    top(s,t){stamp('CLAUSURADO',s.x,FLOOR-104,clamp((t-4.18)/.12),'#d3202a',34,-.07);}};

  // Matías ---------------------------------------------------------------------
  const BITE=1.18,UP=2.55,GULP=3.42,CHEW=[3.62,3.95,4.28],BURP=4.95,BEAST=620;
  const beast=(s,t)=>{ // it comes from behind the victim and faces its owner
    const face=-s.dir,far=track(t,[.12,980],[BITE,0,'out'],[5.7,0],[6.9,900,'in']),shake=within(t,BITE+.1,UP)?Math.sin(t*27)*clamp((t-BITE)*3):0;
    const up=track(t,[2.3,0],[2.62,-.10],[UP+.2,.30,'out'],[GULP-.05,.34],[GULP,.02,'hit'],[BURP-.28,.02],[BURP,.24,'out'],[BURP+.5,.02]),a=-face*up+shake*.035;
    const x=s.x+s.dir*(far+BEAST*.455)+shake*26,y=FLOOR+16;
    const mx=x+face*Math.cos(up)*BEAST*.455+face*Math.sin(up)*-BEAST*.10,my=y-BEAST*.385-Math.sin(up)*BEAST*.455;return {x,y,a,face,mx,my,shake,run:far>4?t*24:t*2.2,walk:far>4};
  };
  const matias={name:'BANQUETE',cues:['beastBurp','beastRoar','goreBones','goreCrunch','goreSlice','heavyStep','lizardBite'],length:7.2,
    owner:t=>t<.8?12:t<2.4?4:t<3.3?0:t<4.6?0:t<5.3?9:15,
    move(s,t){owner(s,s.home-s.dir*40*ease(t,.2,.5));},
    cam:(s,t)=>({zoom:track(t,[0,1.36],[.5,1.1],[1.3,1.24],[2.4,1.24],[3,1.02],[3.4,1.2],[4.6,1.24],[5.4,1.1],[6.6,1.1]),x:s.x+s.dir*track(t,[0,-90],[1,40],[4,60],[5.2,-20],[6.6,-20])}),
    update(s,t,{once,flow}){
      once(.08,()=>say('beastRoar'));for(const v of [.32,.50,.68,.86,1.02])once(v,()=>{screenShake=9;say('heavyStep');const p=beast(s,t);smoke(p.x-s.dir*40,FLOOR-4,3,24,'#cdb894',34,120);});
      once(BITE,()=>{hit(s,s.x,FLOOR-s.H*.55,1.8,.13);say('lizardBite');say('goreCrunch');});
      const p=beast(s,t);
      if(within(t,BITE,UP)){screenShake=Math.max(screenShake,5);flow(120,()=>spray(p.mx,p.my+12,2,Math.random()<.5?-.5:Math.PI+.5,1.5,620,1.1));}
      [1.45,1.72,1.98,2.24].forEach((v,i)=>once(v,()=>{say(i%2?'goreSlice':'goreSplat');splash(3);pool(s.x,70+i*22);toss(i%2?'boot':'meat1',p.mx,p.my,(i%2?1:-1)*rnd(160,320),-rnd(180,380),1);}));
      once(UP,()=>{say('goreSplat');pause(s,.05);spray(p.mx,p.my,60,-Math.PI/2,.9,620,1.1);});
      once(GULP,()=>{const q=beast(s,GULP);say('lizardBite');say('goreCrush');screenShake=22;pause(s,.12);spray(q.mx,q.my,170,-Math.PI/2,5.2,640,1.25);cloud(q.mx,q.my,18,50);splash(9,1.1);});
      CHEW.forEach((v,i)=>once(v,()=>{const q=beast(s,t);say('goreCrunch');screenShake=8;spray(q.mx-q.face*20,q.my+16,34,Math.PI/2,2.4,300,1);if(i<2)toss('meat'+i,q.mx,q.my,q.face*rnd(60,200),-120,1);}));
      if(within(t,GULP,BURP-.2))flow(26,()=>{const q=beast(s,t);spray(q.mx-q.face*rnd(4,40),q.my+20,1,Math.PI/2,.4,40,1.1);});
      once(BURP,()=>{const q=beast(s,t);say('beastBurp');screenShake=12;for(let i=0;i<9;i++)smoke(q.mx+q.face*i*9,q.my,1,20+i*3,'#7fae4e',14,10,.7);const f=q.face;
        ['skull','ribs','bone','pelvis','bone','jaw','bone','boot','bone','boot','bone'].forEach((k,i)=>toss(k,q.mx,q.my,f*rnd(90,430),rnd(-420,-40),i===0?1.2:1,{delay:i*.035,bounce:.42}));toss('helmet',q.mx,q.my,f*210,-520,1.05,{bounce:.55,delay:.1});});
      once(BURP+.55,()=>say('goreBones'));
    },
    back(s,t){
      const p=beast(s,t);shadow(p.x,250,.5);
      if(p.walk)for(let i=0;i<4;i++){const u=(t*2.8+i*.25)%1;craft.puff(i,p.x-p.face*(60+u*190),FLOOR-6-26*u,16+34*u,.45*(1-u),i+u,'#cdb894');}
      const chewing=within(t,GULP,BURP-.3)?.5+.5*Math.sin(t*19):within(t,BITE,UP)?1:0;
      craft.lizard(p.x,p.y-Math.abs(Math.sin(p.run))*(p.walk?8:0),BEAST,p.face,p.run,{angle:p.a,bite:chewing*.6});
      if(gore.blood&&t>BITE){ctx.save();ctx.fillStyle='rgba(140,4,12,.82)';for(let i=0;i<13;i++){const r=4+hash(i,3)*10;ctx.beginPath();ctx.ellipse(p.mx-p.face*(4+hash(i)*74),p.my+4+hash(i,2)*22,r*1.3,r*.7,.4,0,TAU);ctx.fill();}ctx.restore();}
    },
    draw(s,t){
      const p=beast(s,t);
      if(t<BITE){shadow(s.x,52);body(s,s.x+Math.sin(t*50)*1.6*(t>.6),FLOOR,{turn:Math.sin(t*3.4)*.05,wave:.05,phase:t*9});}
      else if(t<UP+.05)body(s,p.mx-p.face*16,p.my+14,{pivot:.52,turn:p.face*(1.05+p.shake*.55),bend:p.shake*2.6+p.face*.5,wave:.30,phase:t*24});
      else if(t<GULP){const q=(t-UP)/(GULP-UP),end=beast(s,GULP-.02),x=lerp(p.mx,end.mx,q),y=lerp(p.my,end.my-10,q)-Math.sin(q*Math.PI)*190,k=q>.93?lerp(1,.35,(q-.93)/.07):1;body(s,x,y,{pivot:.5,turn:p.face*(1.05+q*9.6),wave:.22,phase:t*16,sx:k,sy:k});}
    }};

  // Darío ----------------------------------------------------------------------
  const SUCK=1.62,OFF=3.02,CRASH=4.05,PLANE=640;
  const plane=(s,t)=>{const go=Math.max(0,t-OFF),px=s.x+s.dir*(-1050*(1-clamp((t-.12)/1.25))**1.8-58+Math.min(44,Math.max(0,t-SUCK)*40)+go*go*980),rise=go*go*330;return {x:px-s.dir*PLANE*.29,y:FLOOR-96-rise,a:-s.dir*Math.min(.30,go*.42),px,py:FLOOR-88-rise-Math.min(.3,go*.42)*PLANE*.29};};
  function propeller(s,t,p){ // of the near engine: behind the victim until it starts to chew
    if(t<3.95){ctx.save();ctx.translate(p.px,p.py);ctx.rotate(p.a);ctx.scale(.26,1);ctx.globalAlpha=.34;ctx.fillStyle=gore.blood&&t>SUCK?'#a80813':'#cfdbe6';ctx.beginPath();ctx.arc(0,0,86,0,TAU);ctx.fill();ctx.globalAlpha=.9;ctx.lineCap='round';for(let i=0;i<4;i++){const a=t*41+i*Math.PI/2;for(const [w,c] of [[17,'#14181d'],[10,gore.blood&&t>SUCK?'#7d0a12':'#39424d']]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*84,Math.sin(a)*84);ctx.stroke();}ctx.strokeStyle='#f4c526';ctx.lineWidth=11;ctx.beginPath();ctx.moveTo(Math.cos(a)*70,Math.sin(a)*70);ctx.lineTo(Math.cos(a)*84,Math.sin(a)*84);ctx.stroke();}ctx.restore();}
  }
  const dario={name:'VUELO DIRECTO',cues:['goreBones','goreSlice','propeller','radioCall','superFire'],length:7.4,
    owner:t=>t<.9?12:t<SUCK?4:t<OFF?0:t<CRASH?12:t<5.2?0:15,
    cam:(s,t)=>({zoom:track(t,[0,1.36],[.8,1.12],[1.6,1.36],[2.9,1.5],[3.3,1.08],[4,1],[5.2,1.02],[6.4,1.22]),x:s.x-s.dir*track(t,[0,90],[1.6,40],[2.9,10],[4,10],[6.4,70])}),
    update(s,t,{once,flow}){
      once(.02,()=>say('radioCall'));once(.12,()=>say('propeller'));
      const p=plane(s,t);
      if(within(t,.4,OFF+.5))flow(24,()=>smoke(p.px-s.dir*rnd(80,300),FLOOR-4,1,16,'#cdb894',20,30,.45));
      if(within(t,.95,SUCK))flow(40,()=>smoke(s.x+s.dir*rnd(40,150),FLOOR-rnd(10,150),1,7,'#d8d2c6',4,10,.35));
      once(SUCK,()=>{hit(s,p.px,p.py,2,.13);say('goreSlice');});
      if(within(t,SUCK,OFF)){screenShake=Math.max(screenShake,9);flow(150,()=>{const a=Math.random()<.5?-Math.PI/2:Math.PI/2+rnd(-.4,.4);spray(p.px+rnd(-6,6),p.py+Math.sin(a)*46,4,a,.7,900,1.15);});flow(16,()=>spray(p.px-s.dir*40,p.py,8,s.dir>0?Math.PI:0,.8,620,1.1));flow(7,()=>toss(['bone','meat0','meat1','bone','meat2','boot'][Math.floor(rnd(0,6))],p.px,p.py,-s.dir*rnd(-160,480),rnd(-720,-160),rnd(.6,1.2)));flow(5,()=>cloud(p.px,p.py,1,40));}
      [1.85,2.10,2.35,2.60,2.85].forEach((v,i)=>once(v,()=>{say(i%2?'goreCrush':'goreSlice');splash(3,1.1);pool(s.x,70+i*24);}));
      once(OFF,()=>{say('propeller');remains(p.px,FLOOR-80,1,5);});
      if(within(t,OFF,3.9))flow(40,()=>spray(p.px,p.py,1,Math.PI/2,.6,120,1.2));
      once(CRASH,()=>{const x=s.x+s.dir*210;say('superFire');say('superCrush');screenShake=20;for(let i=0;i<30;i++)smoke(x,96,1,rnd(18,44),i%3?'#4a4442':'#ff8a2a',rnd(-20,70),60,.8);burst(x,96,'#ffb52e',50);spray(x,100,110,0,TAU,620,1.1);for(let i=0;i<12;i++)toss(['bone','rubble','meat1','boot','bone','ribs'][i%6],x+rnd(-30,30),100,rnd(-330,140)*s.dir,rnd(-260,120),rnd(.7,1.2),{delay:rnd(0,.2)});});
      once(4.9,()=>say('goreBones'));once(6.35,()=>dustBurst(s.x-s.dir*40,FLOOR,6));
    },
    back(s,t){const p=plane(s,t);if(t<3.95){shadow(p.x,250*(1-clamp((t-OFF)*.8)),.5);edition.prop('regionalPlane',p.x,p.y,PLANE,p.a,s.dir,1,.5);if(t<SUCK)propeller(s,t,p);}},
    draw(s,t){
      const p=plane(s,t);
      if(t<SUCK){ // digs his heels in while the air drags him
        const q=ease(t,.75,.8),x=s.x+(q>0?Math.sin(t*46)*2.2*q:0)-s.dir*18*q;shadow(x,52);if(q<=0)nervous(s,t);else body(s,x,FLOOR,{turn:-s.dir*.55*q*q,bend:-s.dir*.7*q,wave:.10*q,phase:t*40});
        if(q>0){ctx.save();ctx.strokeStyle='rgba(235,240,246,.55)';ctx.lineWidth=2;for(let i=0;i<12;i++){const u=(t*3.2+hash(i))%1,y=p.py+(hash(i,2)-.5)*190*(1-u*.8),x1=lerp(s.x+s.dir*170,p.px,u);ctx.globalAlpha=q*u*(1-u)*3;ctx.beginPath();ctx.moveTo(x1,y);ctx.lineTo(x1+s.dir*(18+30*u),y+(y-p.py)*.12);ctx.stroke();}ctx.restore();}
      }else if(t<OFF){const q=(t-SUCK)/(OFF-SUCK);ctx.save();ctx.beginPath();const edge=p.px+s.dir*2;ctx.rect(Math.min(edge,edge+s.dir*700),-400,700,1000);ctx.clip();body(s,p.px+s.dir*s.H*(.94-1.02*q),p.py+4+Math.sin(t*97)*3,{turn:-s.dir*Math.PI/2+Math.sin(t*83)*.05,wave:.20,phase:t*50,raw:false});ctx.restore();}
      if(t>=SUCK)propeller(s,t,p);
      if(t>CRASH&&t<CRASH+.3){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1-(t-CRASH)/.3;edition.glow(s.x+s.dir*210,96,300,230,'#ffb04a');ctx.restore();}
      if(t>4.55){ // what is left of the passenger comes down by parachute
        const q=clamp((t-4.55)/1.8),sway=Math.sin(t*2.7)*(1-q),x=s.x-s.dir*40+sway*40,y=lerp(-70,FLOOR-14,q),a=Math.cos(t*2.7)*.16*(1-q);
        if(q<1){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.strokeStyle='#e8e8e8';ctx.lineWidth=1.5;for(const k of [-62,-24,24,62]){ctx.beginPath();ctx.moveTo(k*.12,-14);ctx.lineTo(k,-112);ctx.stroke();}workshop.draw('chute',0,-112,140,{v:.9});ctx.restore();}
        else workshop.draw('chute',x-s.dir*54,FLOOR+10,150,{v:1,sy:lerp(1,.34,ease(t,6.35,.5)),angle:-s.dir*.06});
        shadow(x,30*q,.4*q);helmet(x,y,58,a);
      }
    }};

  return {angel,primitivo,peluche,tren,linares,gabriel,fernando,german,matias,dario,tools:{say,last,count,nervous,TAU,cargo,contact,bowel,streaks,upright}};
})();

"use strict";
// The ten short finishers (power alone). Same engine and same format as the
// fatalities of arena/scenes-fatal.js: owner, cam, update, back, draw, top.
const shortScenes = (() => {
  const {RED,clamp,ease,rnd,hash,within,spray,cloud,smoke,pool,splash,toss,remains,helmet,figure,body,skin,outline,follow,spring,kick,track,pause,hit,shadow,walk,owner,rope,skeleton,collapse,shout,stamp,coils,crater}=gore;
  const {say,last,count,nervous,TAU,cargo,bowel,streaks,upright}=fatalScenes.tools;
  const lit=paint=>{ctx.save();ctx.globalCompositeOperation='lighter';paint();ctx.restore();};
  // The body pressed flat on the floor, in perspective, head away from the owner.
  function flat(s,x,{thick=.36,sx=2,alpha=1}={}){
    ctx.save();ctx.globalAlpha*=alpha;ctx.translate(x-s.dir*s.H*.56,FLOOR+6);ctx.scale(1,thick);ctx.rotate(s.dir*Math.PI/2);body(s,0,0,{pose:15,sx,sy:1.12});ctx.restore();
  }
  function cable(points,layers){ctx.lineJoin='round';for(const [w,c,dash] of layers){ctx.setLineDash(dash||[]);ctx.lineCap=dash?'butt':'round';ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();const [a,...rest]=points;ctx.moveTo(...a);for(let i=0;i<rest.length-1;i++){const [x,y]=rest[i],[u,v]=rest[i+1];ctx.quadraticCurveTo(x,y,i<rest.length-2?(x+u)/2:u,i<rest.length-2?(y+v)/2:v);}ctx.stroke();}ctx.setLineDash([]);}

  // Ángel ----------------------------------------------------------------------
  const YELLOW=[[19,'#3a2b06'],[16,'#d9a612'],[9,'#efc531'],[1.4,'#7d5c08']],WHIRL=1.42,SMASH=3.02,LAUNCH=3.42;
  const load=(s,t)=>{ // the parcel on its way: round in circles, down, and up for good
    const q=clamp((t-WHIRL-.12)/(SMASH-.34-WHIRL)),a=Math.PI/2+q*q*(3-2*q)*TAU*2,r=165*Math.sin(Math.PI*Math.min(1,q*1.06))**.6,h=track(t,[WHIRL,0],[WHIRL+.34,120,'out'],[SMASH-.34,235],[SMASH,0,'in'],[LAUNCH,0],[LAUNCH+.62,900,'in']);
    return {x:s.x+s.dir*(16+Math.cos(a)*r),h,z:q>0&&q<1?Math.sin(a)*.5*Math.sin(q*Math.PI):0,a,r,q};};
  const angel={name:'DESPACHADO',cues:['beamImpact','bell','chainRun','gorePeel','hookSuper','safetyChain'],length:5.8,
    owner:t=>t<.30?12:t<1.35?(t%.26<.13?1:4):t<SMASH-.10?12:t<SMASH+.2?1:t<LAUNCH+.3?12:t<4.2?0:15,
    cam:(s,t)=>({zoom:track(t,[0,1.45],[1.35,1.5],[1.9,1.12],[2.7,1.12],[SMASH,1.5,'hit'],[3.7,1.1],[5,1.24]),x:s.x-s.dir*track(t,[0,90],[1.4,60],[2,20],[4,60])}),
    update(s,t,{once,flow}){
      once(.08,()=>say('hookSuper'));for(let i=0;i<5;i++)once(.36+i*.17,()=>{say(i%2?'meleeSwing':'safetyChain');if(i>1)spray(s.x,FLOOR-s.H*.45,8+i*4,-Math.PI/2,3,240);});
      once(1.26,()=>{say('gorePeel');say('goreCrush');screenShake=11;pause(s,.07);for(const d of [-1,1])spray(s.x+d*20,FLOOR-s.H*.5,38,d>0?-.35:Math.PI+.35,.9,520,1.1);pool(s.x,56);});
      const p=load(s,t);for(const v of [1.62,1.98,2.32])once(v,()=>say('meleeSwing'));
      if(p.q>0&&p.q<1)flow(80,()=>spray(p.x,FLOOR-p.h-s.H*.4,2,Math.cos(p.a)>0?Math.PI*.8:.2*Math.PI,1.1,420,1.05));
      once(SMASH,()=>{hit(s,p.x,FLOOR-20,2.6,.15);say('superCrush');say('beamImpact');addScar(p.x);spray(p.x,FLOOR-14,120,-Math.PI/2,2.8,760,1.25);smoke(p.x,FLOOR-8,12,36,'#cdb894',46,90);remains(p.x,FLOOR-20,.7,4);pool(p.x,150);});
      once(LAUNCH,()=>{say('chainRun');say('goreSplat');screenShake=9;for(const d of [-1,1])toss('boot',s.x+d*26,FLOOR-14,d*46,-190,1.1,{bounce:.2});spray(s.x,FLOOR-24,70,-Math.PI/2,.5,820,1.15);});
      if(within(t,LAUNCH,4.6))flow(46,()=>spray(s.x+rnd(-26,26),FLOOR-Math.min(460,p.h),2,Math.PI/2,.5,80,1.2));
      once(4.10,()=>toss('tag',s.x+s.dir*70,-30,-s.dir*30,60,1,{bounce:.1}));once(4.35,()=>toss('helmet',s.x-s.dir*20,-40,s.dir*26,120,1.05,{bounce:.5}));once(4.05,()=>say('bell'));
    },
    back(s,t){crater(s.x+s.dir*16,58,ease(t,SMASH,.05),true);},
    draw(s,t){
      const n=track(t,[.30,0],[1.18,5,'line']),p=load(s,t),k=1+p.z*.34,x=t<WHIRL?s.x:p.x,y=FLOOR-(t<WHIRL?0:p.h),tight=ease(t,1.24,.06),lean=clamp((p.r||0)/165)*(p.q>0&&p.q<1?1:0);
      if(t>LAUNCH+.66)return;
      shadow(x,48*(1-clamp(p.h/420)*.5),.44*(1-clamp(p.h/420)*.6));
      const top=y-s.H*.98*k-34;
      if(t>.10){const hy=track(t,[.10,-160],[.40,FLOOR-s.H-34,'in'],[WHIRL,FLOOR-s.H-34]),yy=t<WHIRL?hy:top,xx=t<WHIRL?s.x:x-Math.cos(p.a)*lean*26;rope(lerp(s.x,xx,.35),-420,xx,yy-44);edition.prop('hook',xx,yy,58);
        if(t>.42)for(const d of [-1,1])cable([[xx,yy+14],[x+d*17*k,y-s.H*.80*k]],[[7,'#2a2006'],[5,'#e8b414']]);}
      if(t<.30){nervous(s,t);return;}
      const spin=t<1.22?Math.cos((t-.30)*22):1,sq=t>=SMASH&&t<LAUNCH?.62+.06*Math.sin((t-SMASH)*30)*Math.exp(-(t-SMASH)*8):1,turn=Math.cos(p.a)*lean*.55*s.dir;
      ctx.save();ctx.translate(x,y);ctx.rotate(turn);ctx.scale(k*(1+(1-sq)*.5),k*sq);
      body(s,0,0,{pose:15,sx:(Math.abs(spin)<.12?.12*Math.sign(spin||1):spin)*(1-tight*.16),wave:lean*.10,phase:t*20});coils(0,0,s.H,n,.10,.72,YELLOW,.165);
      if(t>1.20){workshop.draw('tag',26,-s.H*.42,66,{angle:.24+.10*Math.sin(t*9),u:.05});}
      ctx.restore();
    }};

  // Primitivo ------------------------------------------------------------------
  // He drives the forklift in himself: the forks take the rival by the waist, lift him,
  // and close like shears. Then the wheels go over both halves, there and back.
  const KL=108,REACH=92,AXLE=1.38*.788*KL,LIFTRUN=.48,STOP=1.62,UP=2.02,HIGH=2.86,PINCH=[3.14,3.50,3.88],SPLIT=3.88,FALLEN=4.34,AWAY=4.62,CHARGE=5.36,BACK=6.46,CLIMB=1.14,BELT=.50;
  const wheelbase=(s,t)=>-track(t,[LIFTRUN,760],[1.34,150,'out'],[STOP,REACH],[AWAY,REACH],[AWAY+.56,246],[CHARGE,256],[CHARGE+.92,-210,'in'],[BACK-.12,-236,'out'],[BACK,-236],[BACK+.86,150],[BACK+1.16,176,'out']);
  const axle=(s,t)=>s.x+s.dir*wheelbase(s,t); // front axle
  const low=s=>s.H*BELT/KL+.02;
  const raised=(s,t)=>track(t,[UP,low(s)],[HIGH,low(s)+CLIMB],[AWAY,low(s)+CLIMB],[AWAY+.60,.46],[BACK+.95,.46],[BACK+1.3,.95,'back']);
  const gap=t=>track(t,[STOP-.02,.47],[STOP+.10,.27,'hit'],[PINCH[0]-.08,.27],[PINCH[0]+.04,.19,'hit'],[PINCH[1]-.08,.19],[PINCH[1]+.04,.11,'hit'],[PINCH[2]-.10,.11],[SPLIT,.015,'in'],[AWAY,.015],[AWAY+.5,.30]);
  // The halves on the floor, from the cut outwards: legs towards him, chest away.
  const LEGS=-64,CHEST=52;
  // When the front (0) or the rear (1) axle goes over a point, on the way there.
  const over=(at,rear)=>{const x=at+(rear?AXLE:0);let a=CHARGE,b=CHARGE+.92;for(let i=0;i<22;i++){const m=(a+b)/2;if(wheelbase(null,m)<x)a=m;else b=m;}return a;};
  const PASS={legs:[over(LEGS,0),over(LEGS,1)],chest:[over(CHEST+26,0),over(CHEST+26,1)]},MASH=BACK+.42;
  const pulp=(t,[a,b])=>1-.52*ease(t,a-.02,.07)-.20*ease(t,b-.02,.07)-.12*ease(t,MASH,.3);
  // How much the remains lift a wheel.
  const bump=(x,t)=>{const h=t<PASS.chest[1]?15:9;return h*(Math.exp(-(((x-LEGS)/30)**2))+1.15*Math.exp(-(((x-CHEST-30)/36)**2)));};
  function pose(s,t){const x=wheelbase(s,t),on=t>CHARGE-.1,f=on?bump(x,t):0,r=on?bump(x-AXLE,t):0;return {x:axle(s,t),y:FLOOR+5-(f+r)/2-Math.sin(t*64)*.5,a:-s.dir*Math.atan2(f-r,AXLE)+s.dir*(spring(s,'pitch')*.0022)};}
  function forklift(s,t,load){
    const d=s.dir,p=pose(s,t),z=raised(s,t),g=gap(t),sag=spring(s,'sag')*.0016,o=s.owner,rolled=(wheelbase(s,t)+REACH),put=(name,at=[0,0,0])=>cargo(name,0,0,d,KL,{at,lift:true});
    const turn=(r)=>{const n=Math.floor(-rolled/(r*KL)/(TAU/30));return ((n%5)+5)%5;};
    ctx.fillStyle='rgba(0,0,0,.5)';ctx.beginPath();ctx.ellipse(p.x-d*52,FLOOR+9,128,15,0,0,TAU);ctx.fill();
    ctx.save();ctx.translate(p.x-d*AXLE/2,p.y);ctx.rotate(p.a);ctx.translate(d*AXLE/2,0);
    put('cabin');
    // At the wheel, seen from the belt up; the hull hides the rest.
    const [su,sv]=cargoArt.project(-.66,0,.93,true),drive=within(t,SPLIT+.1,AWAY)||t>BACK+1.2,lean=spring(s,'pitch')*.004;
    figure(o.kind,d,d*su*KL,-sv*KL,{pose:drive?16:0,from:.40,to:1,pivot:.40,raw:false,turn:d*(.04-lean)+Math.sin(t*31)*.006});
    put('chassis');put('tyre'+turn(.33),[0,-.50,.33]);{const [u,v]=cargoArt.project(REAR,-.47,.27,true);cargo('tyre'+turn(.27),d*u*KL,-v*KL,d,KL*.82);}
    put('mast');put('inner',[0,0,(z-.1)*.5+sag]);put('carriage',[0,0,z+sag]);put('fork',[0,g,z+sag]);
    load?.();
    put('fork',[0,-g,z+sag]);
    // What ran down the forks and the mast.
    if(t>SPLIT&&gore.blood){const [u,v]=cargoArt.project(.66,-g,z+.05,true);streaks(mobileRendering?7:12,t-SPLIT,q=>[d*(u+.95*q)*KL,-(v-.13*q)*KL+2],34,80);const [mu,mv]=cargoArt.project(.56,-.5,z+.95,true);streaks(6,t-SPLIT-.05,q=>[d*(mu+.62*q)*KL,-(mv-.03+.06*q)*KL],60,90);}
    ctx.restore();
  }
  const REAR=-1.38;
  // A half lying on the floor, pressed flatter by every wheel that goes over it.
  function half(s,t,from,to,x,turn,o={}){
    const q=o.press??1;ctx.save();ctx.translate(x,FLOOR+6);ctx.scale(1+(1-q)*.26,q);body(s,0,o.rise??-34,{pose:3,from,to,pivot:from?from:to,turn,raw:false,...o});
    const edge=from?from:to;if(gore.blood&&edge<1){ // torn flesh and the spine where the forks met
      const [bx,bw]=outline(s.target,o.pose??3,edge),w=Math.max(17,bw);ctx.translate(0,o.rise??-34);ctx.rotate(turn);const out=from?1:-1;
      workshop.draw('bone',bx,out*7,w*1.3,{angle:Math.PI/2+.15});for(const [u,k,a] of [[-.62,1.15,.2],[.58,1.2,-.25],[-.05,1.35,2.9]])workshop.draw(k>1.3?'meat1':u>0?'meat0':'meat2',bx+u*w,out*2,w*k,{angle:a});
    }
    ctx.restore();
  }
  const primitivo={name:'CARGA PESADA',cues:['forkLift','forkRun','forkSqueeze','forklift','goreBones','goreCrunch','gorePeel','goreSlice','meleeSwing'],length:8.9,room:330,yard:420,
    rides:t=>t>.40,
    owner:t=>t<.1?0:walk(t,14),
    move(s,t){owner(s,t<.42?s.home-s.dir*250*ease(t,.06,.42):Math.max(FIGHTER_LEFT,Math.min(FIGHTER_RIGHT,s.x-s.dir*160)));s.owner.facing=t>.06&&t<.42?-s.dir:s.dir;},
    cam:(s,t)=>({pan:true,zoom:track(t,[0,1.46],[.44,1.40],[1.2,1.14],[STOP,1.34],[UP,1.30],[HIGH,1.24],[PINCH[0],1.34],[SPLIT-.06,1.44],[SPLIT,1.52,'hit'],[AWAY,1.24],[CHARGE,1.16],[CHARGE+.5,1.34],[BACK,1.16],[BACK+.7,1.26],[8.3,1.20]),
      x:s.x+s.dir*track(t,[0,0],[.40,30],[1.2,-70],[STOP,-20],[HIGH,-14],[SPLIT,-2],[AWAY,-10],[CHARGE,-60],[CHARGE+.5,10],[BACK-.1,60],[BACK+.8,-10],[8.3,-60]),
      lift:track(t,[UP,0],[HIGH,70],[SPLIT,74],[FALLEN,10],[AWAY,0])}),
    update(s,t,{once,flow}){
      const d=s.dir,x=axle(s,t),top=FLOOR-(raised(s,t)-.02)*KL;
      once(.34,()=>say('forklift'));if(within(t,LIFTRUN,1.5)||within(t,CHARGE,CHARGE+.9)||within(t,BACK,BACK+.9))flow(26,()=>smoke(x-d*rnd(0,190),FLOOR-4,1,15,'#cdb894',22,20,.5,-d*40));
      if(t>LIFTRUN)flow(7,()=>smoke(x-d*178,FLOOR-96,1,8,'#5d5a58',40,3,.45,-d*30));
      once(STOP-.02,()=>{kick(s,'pitch',-60);say('goreSplat');say('powerHit');screenShake=9;pause(s,.05);});
      once(UP-.06,()=>say('forkLift'));once(HIGH,()=>{kick(s,'sag',-60);screenShake=6;});
      PINCH.slice(0,2).forEach((v,i)=>once(v,()=>{say('forkSqueeze');screenShake=8+i*4;pause(s,.05);kick(s,'sag',50);kick(s,'jerk',i?-9:9);for(const k of [-1,1])spray(s.x+k*16,top,30+i*26,k>0?-.35:Math.PI+.35,.9,360+i*120,1.05);cloud(s.x,top,2+i*2,26);pool(s.x,46+i*26);if(i)toss('meat1',s.x,top,d*90,-120,.8);}));
      if(within(t,PINCH[0],SPLIT))flow(t<PINCH[1]?34:70,()=>spray(s.x+rnd(-22,22),top+4,2,Math.PI/2,.7,70,1.1));
      once(SPLIT,()=>{hit(s,s.x,top,3.2,.18);say('goreSlice');say('goreCrunch');say('goreBones');spray(s.x,top,120,-Math.PI/2,1.2,680,1.3);for(const k of [-1,1])spray(s.x,top,90,k>0?0:Math.PI,.5,820,1.25);spray(s.x,top+6,90,Math.PI/2,1.3,260,1.3);cloud(s.x,top,12,44);splash(16,1.25);pool(s.x,150);for(let i=0;i<12;i++)toss(['meat0','meat1','bone','meat2'][i%4],s.x+rnd(-14,14),top+rnd(-8,14),rnd(-240,240),rnd(-320,60),rnd(.55,1.05));kick(s,'sag',-130);kick(s,'pitch',40);});
      if(within(t,SPLIT,AWAY+.2))flow(50*(1-(t-SPLIT)/1.1),()=>spray(s.x+rnd(-50,40),top+8,2,Math.PI/2,.5,60,1.15));
      once(FALLEN-.10,()=>{say('goreSplat');screenShake=8;spray(s.x-d*20,FLOOR-10,46,-Math.PI/2,2.8,300,1.1);dustBurst(s.x-d*30,FLOOR,8);});once(FALLEN,()=>{say('goreCrush');screenShake=10;spray(s.x+d*60,FLOOR-10,56,-Math.PI/2,2.8,330,1.1);pool(s.x+d*60,110);dustBurst(s.x+d*90,FLOOR,8);});
      once(CHARGE-.16,()=>say('forkRun'));
      [[PASS.legs[0],LEGS],[PASS.chest[0],CHEST+30],[PASS.legs[1],LEGS],[PASS.chest[1],CHEST+30],[MASH,CHEST+20],[MASH+.18,LEGS]].forEach(([v,at],i)=>once(v,()=>{
        const px=s.x+d*at,way=i<4?-d:d;hit(s,px,FLOOR-12,1.4+(i%2)*.5,.035);say(i%2?'goreBones':'goreCrunch');kick(s,'pitch',i%2?50:-50);
        spray(px,FLOOR-8,90,way>0?-.45:Math.PI+.45,.7,780,1.25);spray(px,FLOOR-8,50,way>0?Math.PI+.3:-.3,.6,520,1.15);cloud(px,FLOOR-14,4,34);splash(4+i,1.1);pool(px,92+i*16);
        for(let k=0;k<4;k++)toss(['meat0','bone','meat2','meat1'][k],px,FLOOR-14,way*rnd(60,380),rnd(-460,-120),rnd(.6,1.1));
        if(i===0)for(const k of [0,1])toss('boot',px-d*34,FLOOR-14,-d*rnd(60,190),rnd(-480,-300),1,{bounce:.4});
        if(i===1){toss('skull',px+d*50,FLOOR-20,d*120,-560,1.1,{bounce:.45});toss('ribs',px,FLOOR-18,d*60,-330,1);toss('helmet',px+d*60,FLOOR-30,d*40,-900,1.05,{bounce:.5});}}));
      if(within(t,CHARGE+.2,CHARGE+.9)||within(t,BACK+.2,BACK+.8))flow(80,()=>{const k=t<BACK?-d:d;spray(x-d*(Math.random()<.5?0:AXLE),FLOOR-10,2,k>0?-.5:Math.PI+.5,.6,460,1.05);});
      once(BACK,()=>say('forkRun'));once(7.5,()=>upright());once(8.0,()=>say('forklift'));
      follow(s,'pitch',0,170,6);follow(s,'sag',0,240,7);follow(s,'jerk',0,210,7);
    },
    back(s,t){
      if(t<PASS.legs[0])return;
      // The remains, pressed into the ground with the print of the tyres.
      const d=s.dir,q=ease(t,PASS.legs[0],.5),far=clamp((wheelbase(s,Math.min(t,CHARGE+.92))-LEGS)/300),left=t>BACK?clamp((-wheelbase(s,t)+AXLE*0+LEGS)/110):0;
      for(const row of [0,1]){const y=FLOOR+6+row*9;ctx.fillStyle=gore.blood?'rgba(96,2,10,.72)':'rgba(40,30,24,.42)';for(let i=-Math.floor(left*13);i<far*32;i++){const x=s.x+d*(LEGS+i*9.4),a=clamp(1.15-Math.abs(i-12)/26);if(a<=0)continue;ctx.globalAlpha=a*q;for(const k of [-1,1]){ctx.beginPath();ctx.moveTo(x,y+k*.6);ctx.lineTo(x+d*5,y+k*.6);ctx.lineTo(x+d*(5-2.6),y+k*3.6);ctx.lineTo(x-d*2.6,y+k*3.6);ctx.fill();}}}
      ctx.globalAlpha=1;
    },
    draw(s,t){
      const d=s.dir,H=s.H,cut=gore.blood,jerk=spring(s,'jerk'),x=s.x;
      if(!cargoArt.ready()||t<STOP){shadow(x,52);body(s,x+(t>1?Math.sin(t*52)*1.5:0),FLOOR,{pose:t>1.0?3:t>.5?9:3,turn:Math.sin(t*3.4)*.05,wave:.06,phase:t*(t>1?18:8)});if(within(t,.95,STOP))shout('¡PARÁ!',x+d*64,FLOOR-H-2,27,'#fff',1+.3*clamp(1-(t-.95)/.12));}
      // On the floor, between the fall and the last wheel.
      const ground=()=>{
        if(t<SPLIT)return;const fall=clamp((t-SPLIT)/(FALLEN-SPLIT)),from=FLOOR-(raised(s,SPLIT)-.02)*KL;
        if(!cut){const q=fall*fall;ctx.save();if(fall<1)body(s,lerp(x,x+d*10,fall),lerp(from,FLOOR-20,q),{pivot:BELT,turn:-d*-1.5*fall});else half(s,t,0,1,x+d*10,d*1.5,{pivot:BELT,press:pulp(t,PASS.chest)});ctx.restore();return;}
        const q=Math.min(1,fall*1.18),legPress=pulp(t,PASS.legs),chestPress=pulp(t,PASS.chest),faceless=t>PASS.chest[0]-.03;
        if(q<1)body(s,lerp(x,x-d*4,q),lerp(from,FLOOR-20,q*q),{pose:15,from:0,to:BELT,pivot:BELT,turn:d*1.42*q*q+.2*Math.sin(q*9),wave:.12,phase:t*22});
        else half(s,t,0,BELT,x-d*4,d*1.45+.03*Math.sin(t*19)*Math.exp(-(t-FALLEN)*2),{press:legPress,rise:-22,pose:15});
        const twitch=faceless?0:Math.sin(t*15)*Math.exp(-Math.max(0,t-FALLEN)*.9);
        // Bowel, from one half to the other.
        const ax=x-d*6,bx=fall<1?lerp(x,x+d*26,fall):x+d*26,ay=q<1?lerp(from,FLOOR-20,q*q)+4:FLOOR-18*legPress,by=fall<1?lerp(from,FLOOR-28,fall*fall)-4-46*Math.sin(fall*Math.PI):FLOOR-26*chestPress;
        for(let j=0;j<3;j++){const pts=[[ax,ay]];for(let i=1;i<7;i++){const u=i/7;pts.push([lerp(ax,bx,u)+Math.sin(i*2.3+j*2.4)*(6+j*3),lerp(ay,by,u)+Math.sin(u*Math.PI)*(fall<1?24+j*12:6)+Math.cos(i*1.9+j)*4]);}pts.push([bx,by]);bowel(pts,9-j);}
        if(fall<1)body(s,lerp(x,x+d*26,fall),by,{pose:3,from:BELT,pivot:BELT,turn:d*1.50*fall**1.3,bend:-d*.06*fall,wave:.16,phase:t*20});
        else{half(s,t,BELT,faceless?.80:1,x+d*26,d*1.50,{press:chestPress,bend:-d*(.06+.20*twitch)*(faceless?.1:1),wave:faceless?0:.06,phase:t*9});}
        if(t>PASS.legs[0]){ // what the wheels leave: flesh and splintered bone pressed into the floor
          const list=mobileRendering?16:28,age=t-PASS.legs[0];for(let i=0;i<list;i++){const u=hash(i,61),px=LEGS-34+u*186;if(px>wheelbase(s,Math.min(t,CHARGE+.92))&&t<BACK)continue;const kind=['meat0','bone','meat1','meat2','bone','rib'][i%6],k=clamp(age*3);ctx.save();ctx.translate(x+d*px,FLOOR+1+hash(i,62)*12);ctx.scale(1,.46-.12*ease(t,MASH,.3));workshop.draw(kind==='rib'?'ribs':kind,0,0,(kind==='rib'?52:kind==='bone'?40:38)*(.8+.5*hash(i,63))*k,{angle:hash(i,64)*6});ctx.restore();}
        }
      };
      if(t<=LIFTRUN)return;
      const held=()=>{
        if(t<STOP||t>=SPLIT)return;const z=FLOOR-(raised(s,t)-.02)*KL+spring(s,'sag')*-.16,n=count(PINCH,t),since=t-last(PINCH,t),k=[0,.30,.62][n]*(n?ease(since,-.01,.06):1)+(n?0:.10),fight=Math.sin(t*13)*.10+Math.sin(t*21)*.05,p=pose(s,t);
        const paint=()=>body(s,x,z,{pose:n?12:3,pivot:BELT,turn:d*(.03+jerk*.006),bend:d*(fight+jerk*.03),wave:.12+.06*n,phase:t*(16+n*7),girth:u=>1-k*Math.exp(-(((u-BELT)/.078)**2))+k*.20*Math.exp(-(((u-BELT)/.16)**2))});
        // The forklift paints this inside its own frame: undo it.
        ctx.save();ctx.translate(-d*AXLE/2,0);ctx.rotate(-p.a);ctx.translate(d*AXLE/2-p.x,-p.y);paint();ctx.restore();
      };
      const run=t>CHARGE-.1;if(run)ground();
      if(t>=STOP&&t<SPLIT)shadow(x,54-18*ease(t,UP,.8),.4);
      forklift(s,t,held);
      if(!run)ground();
      if(within(t,PINCH[0]+.05,PINCH[1]+.25))shout('¡AAAH!',x+d*74,FLOOR-(raised(s,t)+1.0)*KL,28,'#fff',1+.3*clamp(1-(t-PINCH[0])/.15));
    }};

  // Peluche --------------------------------------------------------------------
  // His mixer truck backs in; the rival goes head first into the hopper, the blades
  // of the drum take him apart and he comes down the chute as reinforced concrete.
  const METRE=86,GAP=52,PARK=1.0,GRAB=1.40,THROW=2.02,LAND=2.44,GULPS=[2.74,3.02,3.28],SEE=3.42,CHOPS=[3.82,4.22,4.60,4.96],SEAL=5.42,POUR=5.78,DRY=7.45,TOPPED=7.22,CROWN=7.72;
  const DRUM=[2.95,2.52],MOUTH=[.50,3.98],THROAT=[.74,3.10],HINGE=[.40,1.98],CHUTE=170,PILE=78;
  const parked=(s,t)=>s.x+s.dir*(GAP+track(t,[.05,640],[.80,34,'out'],[PARK,0]));
  const spot=(s,t,[u,v])=>[parked(s,t)+s.dir*u*METRE,FLOOR+7-v*METRE];
  // Turns of the drum: loading, crushing, and backwards to let it all out.
  const turns=t=>track(t,[0,0],[SEE,5.2,'line'],[CHOPS[3],8.6,'line'],[SEAL,9.4,'out'],[POUR,9.0,'in'],[DRY,7.2,'line'],[DRY+.8,6.9,'out']);
  const drumFrame=t=>((Math.floor(turns(t)*16)%8)+8)%8;
  const swallowed=t=>track(t,[LAND,0],[LAND+.07,.10,'out'],[GULPS[0],.13],[GULPS[0]+.09,.32,'out'],[GULPS[1],.35],[GULPS[1]+.09,.56,'out'],[GULPS[2],.59],[GULPS[2]+.10,1,'in']);
  const tilt=t=>track(t,[SEAL-.10,1.50],[SEAL+.26,.36,'back']);
  const lip=(s,t)=>{const [x,y]=spot(s,t,HINGE),a=tilt(t);return [x-s.dir*Math.cos(a)*CHUTE*.94,y+Math.sin(a)*CHUTE*.94];};
  const heap=t=>ease(t,POUR+.22,DRY-POUR-.35);
  const pileTop=(s,t)=>FLOOR+17-93*(.42+.58*heap(t))*(.30+.70*heap(t));
  const art=(s,t,name,o)=>{const [u,v,w]=mixerArt.place[name],[x,y]=spot(s,t,[u,v]);mixerArt.draw(name,x,y,w*METRE,{u:0,v:0,flip:s.dir,...o});};
  const mix=(points,width,shift)=>{let run=0;for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i];gore.blood?mixerArt.run('slop',...a,...b,width*1.3,shift-run):workshop.run('pour',...a,...b,width*1.5,shift-run);run+=Math.hypot(b[0]-a[0],b[1]-a[1]);}};
  // The whole truck leans on its rear axle with every blow it takes.
  function onTruck(s,t,paint){const [x,y]=spot(s,t,[2.3,0]);ctx.save();ctx.translate(x,y);ctx.rotate(spring(s,'rock')*.0016*s.dir);ctx.translate(-x,-y+spring(s,'sink')*.10+Math.sin(t*74)*.5);paint();ctx.restore();}
  // What tumbles inside: carried up by the blades at the back, falling at the front.
  const PARTS=[[[0,1]],[[0,.47],[.47,1]],[[0,.25],[.25,.47],[.47,.74],[.74,1]],[[0,.13],[.13,.25],[.25,.47],[.47,.60],[.60,.74],[.74,1]]];
  function tumble(i,n,q,t){const a=t*(5.2+hash(i,31)*1.6)+i*2.4,wide=.35+.65*q,u=n<2?0:(i/(n-1)-.5)*2.3*wide;return {x:u+Math.sin(t*2.1+i*1.9)*.22*q,y:.06-.24*q+Math.cos(a)*(.30+.36*q)-Math.abs(u)*.10,z:Math.sin(a),a};}
  // A piece of him; where the blades went through there is flesh and a splintered bone.
  function piece(s,x,y,from,to,turn,pose,extra){
    body(s,x,y,{pose,from,to,centre:true,turn,raw:false,...extra});if(!gore.blood)return;
    ctx.save();ctx.translate(x,y);ctx.rotate(turn);
    for(const cut of [from,to]){if(cut<=0||cut>=1)continue;const [bx,bw]=outline(s.target,pose,cut),y0=-(cut-(from+to)/2)*s.H,out=cut===to?-1:1,w=Math.max(9,bw);
      workshop.draw('bone',bx,y0+out*6,w*1.5,{angle:Math.PI/2+.2,u:.5});workshop.draw('meat1',bx-w*.42,y0+out*1.5,w*1.35,{angle:.15});workshop.draw('meat0',bx+w*.42,y0+out*1.5,w*1.35,{angle:-.2,flip:-1});}
    ctx.restore();
  }
  function contents(s,t){
    const d=s.dir,n=count(CHOPS,t),since=t-last(CHOPS,t),q=n?ease(since,0,.16):0,[cx,cy]=spot(s,t,DRUM),red=gore.blood?ease(t,CHOPS[0],CHOPS[3]-CHOPS[0]):0,at=(x,y)=>[cx+d*x*METRE,cy-(y-x*.20)*METRE];
    ctx.save();ctx.beginPath();for(const p of mixerArt.outline)ctx.lineTo(...spot(s,t,p));ctx.clip();
    if(red){ctx.save();ctx.globalCompositeOperation='multiply';ctx.globalAlpha=.78*red;const g=ctx.createRadialGradient(cx,cy+30,20,cx,cy,190);g.addColorStop(0,'#c81a20');g.addColorStop(1,'#7a0a10');ctx.fillStyle=g;ctx.fillRect(cx-240,cy-150,480,300);ctx.restore();}
    const items=[];
    if(n<4){ // he, whole at first and then in fewer and fewer recognisable pieces
      const fall=ease(t,SEE-.05,.22),list=gore.blood?PARTS[n]:PARTS[0];
      list.forEach(([from,to],i)=>{const p=tumble(i,list.length,q,t),spin=d*(t*(gore.blood?6.4:7.5)+i*1.7*q);items.push([p.z,()=>{const [x,y]=at(lerp(-1.5,p.x,fall),lerp(.5,p.y,fall));piece(s,x,y,from,to,spin,n%2?3:15,{bend:list.length===1?.9*Math.sin(t*17):0,shade:gore.blood?null:n>1?'concrete':null});}]);});
    }
    const loose=gore.blood?[0,8,15,24,34][n]:[4,7,10,13,16][n];
    for(let i=0;i<loose;i++){const p=tumble(i%7+hash(i),7.6,1,t+hash(i,5)*3),kind=!gore.blood?'rock'+i%6:['meat0','bone','meat1','meat2','bone','meat0',n>3&&i<14?'ribs':'meat1',n>3&&i<14?'pelvis':'meat2'][i%8],[x,y]=at(p.x+(hash(i,7)-.5)*.6,p.y+(hash(i,8)-.5)*.3),w={ribs:62,pelvis:46,bone:40}[kind]||(gore.blood?30:18);items.push([p.z,()=>workshop.draw(kind,x,y,w*(.8+.4*hash(i,9)),{angle:t*(4+hash(i,3)*7)+i})]);}
    if(n>2&&gore.blood){const p=tumble(2.3,5,1,t),[x,y]=at(p.x,p.y+.1);items.push([.2,()=>workshop.draw('skull',x,y,38,{angle:d*t*7})]);}
    items.sort((a,b)=>a[0]-b[0]);const behind=items.filter(i=>i[0]<.25),before=items.filter(i=>i[0]>=.25);behind.forEach(i=>i[1]());
    // The mixture itself, grey until he is part of it, thrown about by the blades.
    const slosh=Math.sin(t*9.5)*.045+Math.sin(t*15)*.02,[sx,sy]=at(0,-.30+.07*Math.sin(t*12)+.10*red);
    for(const [name,alpha] of [['soup0',1],['soup1',red]])if(alpha>0)mixerArt.draw(name,sx+Math.sin(t*7)*12,sy,430,{angle:slosh,alpha,v:.10,flip:d});
    before.forEach(i=>i[1]());
    // Blood and grout flung off the blades.
    const drops=mobileRendering?54:110,beat=Math.floor(t*4.1);ctx.lineCap='round';
    for(const [v,k,amount] of [...CHOPS.map((v,i)=>[v,i+1,1]),...(n?[[beat/4.1,beat+20,.4],[(beat-1)/4.1,beat+19,.4]]:[])]){
      const u=t-v;if(u<0||u>.6)continue;const [ox,oy]=at((hash(k,51)-.5)*1.9,.1+(hash(k,52)-.5)*.7),lean=hash(k,53)*TAU;
      for(const tone of [0,1,2]){ctx.strokeStyle=gore.blood?RED[tone]:['#6d706c','#989b95','#bcbeb8'][tone];ctx.lineWidth=[2.6,1.7,1][tone];ctx.globalAlpha=clamp((.6-u)*5);ctx.beginPath();
        for(let i=tone;i<drops*amount;i+=3){const a=lean+(hash(i,k)+hash(i,k+3)-1)*2.3,p=60+hash(i,k+9)**2*620,vx=Math.cos(a)*p,vy=Math.sin(a)*p-110,x=ox+(hash(i,k+5)-.5)*34+vx*u,y=oy+(hash(i,k+6)-.5)*34+vy*u+660*u*u,l=.010+.016*hash(i,k+7);ctx.moveTo(x,y);ctx.lineTo(x-vx*l,y-(vy+1320*u)*l);}
        ctx.stroke();}
    }
    ctx.globalAlpha=1;const shade=ctx.createRadialGradient(cx,cy,90,cx,cy,215);shade.addColorStop(0,'rgba(0,0,0,0)');shade.addColorStop(1,'rgba(0,0,0,.50)');ctx.fillStyle=shade;ctx.fillRect(cx-240,cy-150,480,300);ctx.restore();
  }
  const peluche={name:'HORMIGÓN ARMADO',cues:['bell','concreteImpact','goreBones','goreCrunch','gorePeel','goreSlice','meleeSwing','mixerGrind','mixerPour','mixerTruck'],length:9,room:480,
    owner:t=>t<.34?9:t<PARK-.05?(t%.34<.17?12:4):t<GRAB-.16?walk(t,12):t<GRAB+.10?4:t<THROW-.06?12:t<THROW+.26?1:t<GULPS[2]+.1?0:t<SEE+.1?12:t<SEAL-.42?0:t<SEAL-.12?walk(t,11):t<SEAL+.34?4:t<CROWN+.3?0:15,
    move(s,t){owner(s,t<PARK?s.home:t<SEAL-.45?lerp(s.home,s.x-s.dir*54,ease(t,PARK,GRAB-PARK-.1)):lerp(s.x-s.dir*54,s.x-s.dir*232,ease(t,SEAL-.45,.42)));},
    cam:(s,t)=>({pan:true,zoom:track(t,[0,1.40],[.55,1.14],[GRAB,1.24],[THROW,1.16],[LAND,1.12],[GULPS[2],1.18],[SEE,1.52],[CHOPS[3],1.68],[SEAL,1.42],[POUR+.2,1.22],[DRY,1.32],[8.6,1.26]),
      x:s.x+s.dir*track(t,[0,-90],[.55,60],[GRAB,20],[THROW,70],[LAND,110],[GULPS[2],150],[SEE,GAP+248],[SEAL-.1,GAP+240],[POUR,30],[DRY,-30],[8.6,-6]),lift:track(t,[.3,0],[GRAB,14],[THROW,40],[LAND,50],[GULPS[2],46],[SEE,96],[SEAL-.1,96],[POUR,26],[8.6,18])}),
    update(s,t,{once,flow}){
      const d=s.dir,rear=parked(s,t),[hx,hy]=spot(s,t,MOUTH),[cx,cy]=spot(s,t,DRUM);
      once(.05,()=>say('mixerTruck'));
      if(within(t,.10,PARK))flow(26,()=>smoke(rear+d*rnd(80,300),FLOOR-4,1,20,'#cdb894',26,30,.6,d*60));
      once(PARK,()=>{screenShake=15;pause(s,.04);kick(s,'rock',-460);kick(s,'sink',90);smoke(rear+d*150,FLOOR-4,14,30,'#cdb894',36,130);dustBurst(rear+d*40,FLOOR,16);kick(s,'shove',-150);say('powerHit');spray(s.x,FLOOR-s.H*.6,10,-Math.PI/2,3,240);});
      once(GRAB,()=>{say('meleeSwing');say('goreSplat');screenShake=5;});once(THROW,()=>{say('meleeSwing');dustBurst(s.owner.x,FLOOR,10);});
      once(LAND,()=>{say('goreCrush');say('superCrush');screenShake=17;pause(s,.08);kick(s,'rock',520);kick(s,'sink',160);spray(hx,hy,50,-Math.PI/2,2,520,1.1);cloud(hx,hy,6,34);splash(4);});
      GULPS.forEach((v,i)=>once(v,()=>{say(i%2?'goreCrunch':'gorePeel');say(i>1?'goreBones':'goreSplat');screenShake=10+i*4;pause(s,.04);kick(s,'rock',i%2?-420:420);spray(hx,hy-6,44+i*50,-Math.PI/2,1.1+i*.15,560+i*110,1.15);spray(hx-d*46,hy+8,26+i*8,d>0?Math.PI:0,.9,260,1.1);cloud(hx,hy-10,4+i*3,34);splash(2+i*2);pool(s.x-d*6,48+i*20);for(let k=0;k<2+i;k++)toss('meat'+k%3,hx,hy-14,-d*rnd(20,240),rnd(-460,-220),rnd(.6,1.1));
        if(i===2){for(const k of [-1,1])toss('boot',hx,hy-20,-d*rnd(150,250)+k*50,rnd(-560,-420),1.05,{bounce:.4});}}));
      if(within(t,LAND,SEE+.3))flow(60,()=>spray(hx+rnd(-40,40),hy-4,2,-Math.PI/2,1.3,260,1));
      once(SEE,()=>say('mixerGrind'));
      CHOPS.forEach((v,i)=>once(v,()=>{say(['goreSlice','goreSlice','goreCrush','goreCrush'][i]);say(i>1?'goreBones':'goreSplat');screenShake=11+i*4;pause(s,.045);kick(s,'rock',(i%2?-1:1)*(420+i*90));kick(s,'sink',120);spray(hx,hy,40+i*26,-Math.PI/2-d*.25,.8,600+i*70,1.15);cloud(hx,hy-10,3+i,30);splash(2+i*3,1.1);}));
      if(within(t,SEE,SEAL)){screenShake=Math.max(screenShake,3+4*ease(t,SEE,1.5));flow(26,()=>spray(hx+rnd(-30,30),hy,2,-Math.PI/2-d*.3,1,420,1));}
      once(SEAL-.12,()=>say('bell'));once(SEAL,()=>{say('mixerPour');kick(s,'rock',-260);screenShake=7;});
      const [lx,ly]=lip(s,t),px=s.x-d*PILE;
      once(POUR+.16,()=>{say('goreSplat');say('concreteImpact');screenShake=9;pool(px,110);spray(px,FLOOR-10,60,-Math.PI/2,2.6,340,1.1);});
      if(within(t,POUR+.12,DRY)){screenShake=Math.max(screenShake,2.4);flow(40,()=>spray(px+rnd(-26,26),pileTop(s,t),2,-Math.PI/2,2.4,230,1.05));flow(5,()=>smoke(px+rnd(-50,50),FLOOR-6,1,16,gore.blood?'#a58d86':'#b6b8b2',20,20,.35));flow(5,()=>pool(px,Math.min(205,120+(t-POUR)*60)));}
      ['meat1','bone','meat0','jaw','ribs','meat2','bone','pelvis','meat1','bone','meat0','bone'].forEach((k,i)=>once(POUR+.24+i*.115,()=>{if(!gore.blood){toss('rubble',lx,ly,rnd(-130,130),rnd(-120,20),rnd(.4,.8));return;}const side=i%2?1:-1;toss(k,lx,ly+6,side*rnd(96,215),rnd(-190,-20),1.05,{bounce:.22});if(i%3===1)say('goreSplat');}));
      once(TOPPED,()=>{say('goreBones');say('goreSplat');screenShake=8;spray(px,pileTop(s,t),46,-Math.PI/2,2.2,330,1.1);cloud(px,pileTop(s,t),3,24);});
      once(CROWN,()=>{say('concreteImpact');say('powerHit');screenShake=9;pause(s,.05);kick(s,'nod',9);spray(px,pileTop(s,t)-16,30,-Math.PI/2,2.8,260,1);});once(CROWN+.24,()=>say('bell'));
      follow(s,'rock',0,190,7);follow(s,'sink',0,260,9);follow(s,'shove',0,120,11);follow(s,'nod',0,210,5);
    },
    back(s,t){
      if(t<.05||!mixerArt.ready())return;const d=s.dir,x=parked(s,t),[wx]=spot(s,t,[2.3,0]);
      ctx.fillStyle='rgba(0,0,0,.50)';ctx.beginPath();ctx.ellipse(wx+d*170,FLOOR+9,400,20,0,0,TAU);ctx.fill();
      onTruck(s,t,()=>{
        art(s,t,'back');
        // Legs up in the hopper, a little less of them with every turn of the drum.
        if(t>=LAND&&t<GULPS[2]+.10){const q=swallowed(t),to=Math.max(.02,1-q),[tx,ty]=spot(s,t,THROAT),[mx]=spot(s,t,MOUTH);ctx.save();ctx.beginPath();for(const p of [[-.5,6],[-.16,3.98],[.40,3.12],[1.02,3.12],[1.12,3.98],[1.5,6]])ctx.lineTo(...spot(s,t,p));ctx.clip();body(s,lerp(tx,mx,.6),ty,{from:0,to,pivot:to,turn:Math.PI+.10*Math.sin(t*23),bend:.34*Math.sin(t*31),wave:.16,phase:t*34,raw:false,pose:Math.floor(t*11)%2?15:3});ctx.restore();}
        const open=t<SEAL?ease(t,SEE,.16):1-ease(t,SEAL,.16),n=drumFrame(t);
        if(open>0){art(s,t,'inside'+n);contents(s,t);}
        if(open<1)art(s,t,'drum'+n,{alpha:1-open});
        if(open>0&&open<1){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.sin(open*Math.PI)*.8;ctx.strokeStyle='#ffe9c4';ctx.lineWidth=5;ctx.beginPath();for(const p of mixerArt.outline)ctx.lineTo(...spot(s,t,p));ctx.closePath();ctx.stroke();ctx.restore();}
        for(const u of [1.62,2.98,7.44]){const [ax,ay]=spot(s,t,[u,.555]);mixerArt.draw('wheel',ax,ay-spring(s,'sink')*.06,1.11*METRE,{angle:(x-s.x-d*GAP)/(.555*METRE)});}
        art(s,t,'front');if(open<1)art(s,t,'ladder',{alpha:1-open});
        // What ran down the hopper and the collector.
        if(gore.blood&&t>LAND){const list=mobileRendering?9:15;ctx.lineCap='round';for(let i=0;i<list;i++){const u=-.10+hash(i,41)*1.12,[ax,ay]=spot(s,t,[u,3.90]),l=Math.min(16+hash(i,42)*58*(1-Math.abs(u-.5)*.9),(t-LAND)*(18+hash(i,43)*40));ctx.strokeStyle=RED[i%2];ctx.lineWidth=1.4+hash(i,44)*2.4;const slope=(.72-u)*.55*l;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(ax+d*slope,ay+l);ctx.stroke();ctx.fillStyle=RED[1];ctx.beginPath();ctx.ellipse(ax+d*slope,ay+l,ctx.lineWidth*.75,ctx.lineWidth*1.3,0,0,TAU);ctx.fill();}}
        const [px,py]=spot(s,t,HINGE);mixerArt.draw('spout',px,py,CHUTE,{u:.05,v:.40,flip:-d,angle:-d*tilt(t)});
      });
    },
    draw(s,t){
      const d=s.dir,H=s.H,near=s.x-d*54;
      if(t<GRAB){shadow(s.x+spring(s,'shove')*d,52);if(t<PARK)nervous(s,t);else body(s,s.x+spring(s,'shove')*d,FLOOR,{turn:-d*.10*Math.sin(clamp((t-PARK)/.4)*Math.PI),wave:.09,phase:t*20});}
      else if(t<LAND){
        // Hoisted over his head, and up and over in one turn: in he goes, head first.
        const up=ease(t,GRAB,.30),fly=clamp((t-THROW)/(LAND-THROW)),[mx,my]=spot(s,t,MOUTH),load=t>THROW-.18?-d*16*Math.sin(clamp((t-THROW+.18)/.18)*Math.PI):0,x0=lerp(s.x,near+d*12,up)+load,y0=lerp(FLOOR-H*.5,FLOOR-176,up),x=lerp(x0,mx,fly),y=lerp(y0,my-H*.06,fly**1.1)-Math.sin(fly*Math.PI)*92;
        shadow(x,50-20*fly,.44*(1-.6*fly));body(s,x,y,{pivot:.5,turn:d*(Math.PI/2*up+Math.PI/2*fly**1.4),bend:.30*Math.sin(t*24)*up,wave:.16,phase:t*24});
      }
      const px=s.x-d*PILE,q=heap(t);
      if(t>POUR){
        const [hx,hy]=spot(s,t,[HINGE[0]+.10,HINGE[1]+.04]),[lx,ly]=lip(s,t),run=clamp((t-POUR)/.16),end=clamp((t-DRY+.12)/.22),top=pileTop(s,t);
        if(q>0){shadow(px,150*q,.4);const wide=(gore.blood?256:250)*(.42+.58*q),breath=1+.025*Math.sin(t*22)*(t<DRY?1:0);ctx.save();ctx.beginPath();ctx.rect(px-220,FLOOR-260,440,260+26);ctx.clip();mixerArt.draw(gore.blood?'mound1':'mound0',px,FLOOR+17,wide,{v:1,sy:(.30+.70*q)*breath,flip:d});ctx.restore();}
        if(end<1){ // down the chute and in an arc to the pile
          const a=[lerp(hx,lx,end),lerp(hy,ly,end)-4],b=[lerp(hx,lx,run),lerp(hy,ly,run)-4];
          if(run>end){ctx.save();ctx.beginPath();ctx.moveTo(hx,hy-60);ctx.lineTo(hx,hy+1);ctx.lineTo(lx,ly+1);ctx.lineTo(lx,ly-60);ctx.clip();mix([a,b],33,t*620);mix([[a[0],a[1]+3],[b[0],b[1]+3]],26,t*560+31);ctx.restore();} // heaped above the near wall
          const fall=clamp((t-POUR-.10)/.16);if(fall>0){const goal=top+16,pts=[];for(let i=0;i<=12;i++){const u=i/12;if(u>fall)break;pts.push([lerp(lx,px,u*(2-u)),lerp(ly-7,goal,u*u*.75+u*.25)]);}if(pts.length>1){ctx.save();ctx.globalAlpha=1-end;mix(pts,27,t*760);ctx.restore();}
            for(let i=0;i<4;i++)craft.puff(i,px+(hash(i,7)-.5)*54,goal-8,15+9*hash(i,9),.42*fall*(1-end),t*9+i,gore.blood?'#7d2a2a':'#aeb4b0');}
        }
        // His skull is the last to come out, and it stays where everybody can see it.
        if(gore.blood&&t>TOPPED-.42){const f=clamp((t-TOPPED+.42)/.42),y=top-11,sx=f<.45?lerp(hx,lx,f/.45):lerp(lx,px,(f-.45)/.55),sy=f<.45?lerp(hy,ly,f/.45)-16:lerp(ly-16,y,((f-.45)/.55)**2)-Math.sin((f-.45)/.55*Math.PI)*22;workshop.draw('skull',sx,sy+spring(s,'nod')*.4,40,{angle:f<1?-d*(1-f)*9:spring(s,'nod')*.02-.06,flip:-d});}
        if(t>CROWN-.5){const f=clamp((t-CROWN+.5)/.5),y=top-(gore.blood?30:8);helmet(px+d*2,lerp(-60,y,f*f)+spring(s,'nod')*.5,48,f<1?(1-f)*7:spring(s,'nod')*.03-.07,-d);}
      }
    }};

  // Tren Valencia ----------------------------------------------------------------
  const STICK=.92,VOLTS=[[1.55,'220 V',.12],[2.10,'1.000 V',.42],[2.68,'7.600 V',.95],[3.26,'13.200 V',1.75]],BURST=4.14;
  const swell=(s,t)=>track(t,[1.55,0],[1.72,.16,'back'],[2.10,.16],[2.30,.50,'back'],[2.68,.55],[2.92,1.1,'back'],[3.26,1.1],[3.54,1.95,'back'],[BURST,3.0,'in']);
  const tren={name:'SOBRECARGA',cues:['arcShot','arcStorm','breaker','forkliftImpact','gorePeel','goreSlice','safetyChain','superThunder'],length:6.6,
    owner:t=>t<.42?walk(t,12):t<1.12?4:t<1.40?walk(t,12):t<BURST-.5?(VOLTS.some(([v])=>t>v-.12&&t<v+.14)?1:0):t<BURST+.5?9:t<4.9?0:15,
    move(s,t){owner(s,track(t,[0,s.home],[.42,s.x-s.dir*92,'in'],[1.10,s.x-s.dir*92],[1.42,s.home-s.dir*8]));s.owner.facing=within(t,1.42,3.50)?-s.dir:s.dir;},
    cam:(s,t)=>({zoom:track(t,[0,1.36],[.9,1.6],[1.5,1.42],[3.26,1.5],[BURST-.05,1.6],[BURST+.5,1.12],[5.6,1.22]),x:s.x-s.dir*track(t,[0,100],[.9,40],[1.5,130],[3.0,120],[BURST-.3,86],[BURST+.2,40],[5.4,80])}),
    update(s,t,{once,flow}){
      const g=swell(s,t),y=FLOOR-s.H*.62;
      once(.30,()=>{say('forkliftImpact');say('superCrush');screenShake=9;smoke(board(s),FLOOR-4,8,24,'#cdb894',28,50);});
      once(STICK,()=>{say('goreSplat');say('goreSlice');say('safetyChain');screenShake=10;pause(s,.09);spray(s.x-s.dir*10,y,54,s.dir>0?Math.PI:0,1.1,420,1.1);pool(s.x,40);});
      VOLTS.forEach(([v],i)=>once(v,()=>{say('breaker');say(['arcShot','arcStorm','superThunder','superThunder'][i]);say('gorePeel');screenShake=7+i*4;pause(s,.04);burst(s.x,y,'#cfe6ff',8+i*6);spray(s.x,y,12+i*10,-Math.PI/2,5,300+i*60,1);kick(s,'wob',(i%2?1:-1)*(9+i*4));}));
      if(within(t,1.55,BURST)){screenShake=Math.max(screenShake,g*3.4);flow(10+g*24,()=>burst(s.x+rnd(-1,1)*(24+g*40),y+rnd(-40,40),Math.random()<.5?'#9fd0ff':'#fff',1));flow(6+g*12,()=>spray(s.x-s.dir*(14+g*30),y+rnd(-10,16),1,Math.PI/2,1.4,90,1));flow(g*9,()=>smoke(s.x+rnd(-20,20),FLOOR-s.H*1.12-20,1,9,'#d8d8dc',70,8,.35));}
      once(3.62,()=>say('gorePeel'));once(3.86,()=>say('gorePeel'));
      once(BURST,()=>{hit(s,s.x,y,3.4,.20);say('superThunder');say('superCrush');screenShake=36;spray(s.x,y,420,0,TAU,980,1.4);cloud(s.x,y,40,86);splash(20,1.3);pool(s.x,190);
        for(let i=0;i<26;i++)toss('meat'+i%3,s.x+rnd(-40,40),y+rnd(-50,50),rnd(-620,620),rnd(-760,60),rnd(.7,1.5));for(let i=0;i<12;i++)toss('bone',s.x+rnd(-30,30),y+rnd(-50,50),rnd(-540,540),rnd(-820,-60));toss('ribs',s.x,y,s.dir*250,-560,1.1);toss('skull',s.x,y-50,s.dir*90,-900,1.15,{bounce:.5});toss('pelvis',s.x,y+20,-s.dir*140,-420);toss('helmet',s.x,y-70,-s.dir*60,-1180,1.05,{bounce:.5});toss('clamp',s.x,y,-s.dir*220,-260,.9);toss('clamp',s.x,y,-s.dir*300,-340,.9);});
      if(within(t,BURST+.1,6.4))for(const d of [-1,1])flow(9,()=>smoke(s.x+d*20,FLOOR-32,1,8,'#c7c2c6',52,3,.5));
      if(within(t,BURST+.3,5.7))flow(9,()=>burst(board(s)+rnd(-30,30),FLOOR-rnd(20,150),'#ffd75c',2));if(t>BURST+.2&&t<8)flow(10,()=>smoke(board(s)+rnd(-14,14),FLOOR-172,1,14,'#4b474a',66,10,.55));
    },
    back(s,t){
      const g=swell(s,t);if(within(t,1.55,BURST))electricity.floor(s.x,.5+g*.25,200+g*40);
      // Electrical cabinet: its needle climbs with every step.
      const x=board(s),y=track(t,[.02,-420],[.30,0,'in'],[.40,-8,'out'],[.48,0,'in']);shadow(x,60,.45);const w=122,h=w*270/184;workshop.draw('board',x,FLOOR+6+y,w,{v:1,flip:1});
      const n=count(VOLTS.map(v=>v[0]),t),dead=t>BURST,goal=dead?-2.2:[-2.2,-1.5,-.6,.7,2.05][n],a=follow(s,'needle',goal,190,12)+(n&&!dead?Math.sin(t*61)*.05*n:0);
      ctx.save();ctx.translate(x+w*.03,FLOOR+6+y-h*.725);ctx.rotate(a);ctx.strokeStyle='#d3202a';ctx.lineWidth=3.4;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(0,6);ctx.lineTo(0,-w*.20);ctx.stroke();ctx.fillStyle='#111';ctx.beginPath();ctx.arc(0,0,4,0,TAU);ctx.fill();ctx.restore();
      if(n&&!dead){const label=VOLTS[n-1][1],hot=n>2&&Math.sin(t*22)>0,since=t-VOLTS[n-1][0],pop=1+.5*Math.max(0,1-since/.16);shout(label,x,FLOOR-h-14,n>2?34:28,hot?'#fff':['#7dff9a','#ffe15a','#ffa23c','#ff4030'][n-1],pop);}
      const at=chest(s,t);if(t>.30&&t<BURST)for(const [k,c] of [[-1,'#c3202a'],[1,'#22252b']]){const far=at(k);cable([[x+k*13,FLOOR-18+y],[x+s.dir*50,FLOOR+18+k*4],[lerp(x,far[0],.6),FLOOR+16+k*5],[far[0]-s.dir*34,far[1]+38],far],[[7.5,'#0c0d10'],[5,c],[1.4,'rgba(255,255,255,.35)']]);}
      else if(t>=BURST)for(const [k,c] of [[-1,'#c3202a'],[1,'#22252b']])cable([[x+k*13,FLOOR-18],[x+s.dir*50,FLOOR+18+k*4],[s.x-s.dir*(96+k*18),FLOOR+10+k*6],[s.x-s.dir*(64+k*18),FLOOR+8+k*7]],[[7.5,'#0c0d10'],[5,c],[1.4,'rgba(255,255,255,.35)']]);
    },
    draw(s,t){
      if(t>=BURST){for(const d of [-1,1])workshop.draw('boot',s.x+d*21,FLOOR+2,38,{v:1,flip:s.target.facing});if(t<BURST+.22)lit(()=>{ctx.globalAlpha=1-(t-BURST)/.22;edition.glow(s.x,FLOOR-s.H*.6,330,280,'#bcd8ff');});return;}
      const g=swell(s,t),wob=follow(s,'wob',0,240,7),beat=g*(1+.05*Math.sin(t*(26+g*16))),n=count(VOLTS.map(v=>v[0]),t),since=t-last(VOLTS.map(v=>v[0]),t),float=ease(t,3.3,.7)*26,x=s.x+(n?Math.sin(t*97)*(1+g*1.6):0),y=FLOOR-float;
      shadow(s.x,52+g*24,.46);
      // Everything below the neck blows up like a balloon; the head only watches.
      const girth=u=>1+beat*clamp((.83-u)/.09)*(Math.exp(-(((u-.52)/.235)**2))+.24*Math.exp(-(((u-.20)/.12)**2))),ray=n>1&&(since<.06||within(since,.10,.14)||n>3&&Math.sin(t*37)>.93);
      if(t<STICK)nervous(s,t);
      else{if(n)electricity.coat(x,y,s.H,s.H*(.24+g*.16),t);body(s,x,y,{pose:n?15:3,girth:n?girth:null,turn:wob*.10+Math.sin(t*3)*.02,shade:ray?'xray':null,flash:n&&since<.12?.3:0});if(ray)skeleton(s,x,y,t,{glow:1,limp:.6,jaw:1,hat:false});}
      if(g>.4&&!ray){const q=clamp(g/2),[bx]=outline(s.target,15,.5);ctx.save();ctx.translate(x+bx,y-s.H*.50);ctx.strokeStyle='rgba('+(gore.blood?'140,4,14,':'90,120,190,')+(.35+.4*q)+')';ctx.lineWidth=1.8;for(let i=0;i<8;i++){const a=i/8*TAU+.4;ctx.beginPath();ctx.moveTo(Math.cos(a)*12,Math.sin(a)*10);ctx.quadraticCurveTo(Math.cos(a+.35)*s.H*.13*(1+q),Math.sin(a+.35)*s.H*.10*(1+q),Math.cos(a+.1)*s.H*.20*(1+q),Math.sin(a+.1)*s.H*.15*(1+q));ctx.stroke();}ctx.restore();
        lit(()=>{ctx.globalAlpha=(.16+.20*q)*(.7+.3*Math.sin(t*24));edition.glow(x,y-s.H*.5,s.H*(.2+.25*q),s.H*.3,'#ff4a2a');});}
      if(n){for(let i=0;i<n;i++)if(hash(Math.floor(t*20)+i,2)>.55)drawElectricArc(x+(i%2?1:-1)*s.H*(.14+g*.12),y-s.H*(.35+.15*hash(i)),x+(hash(Math.floor(t*18)+i)-.5)*(220+g*70),FLOOR+3-(i%3===0?s.H*rnd(.5,1.2):0),t,2.4+n*.5,i+2);}
      const at=chest(s,t);for(const k of [-1,1]){const [cx,cy]=at(k);if(t<.30)continue;workshop.draw('clamp',cx,cy,54,{u:t<STICK?.5:.92,flip:s.dir,angle:s.dir*(t<STICK?-.1:.20*k)});if(n)lit(()=>edition.glow(cx+s.dir*3,cy,11+4*Math.sin(t*50+k),11,'#9fd0ff'));}
    }};
  const board=s=>s.home-s.dir*92;
  function chest(s,t){ // both clamps: in his hands first, then in the chest
    const hand=edition.hand(s.owner),q=t<STICK-.10?0:clamp((t-STICK+.10)/.10),g=t>1.5?swell(s,t):0;
    return k=>{const x=s.x-s.dir*(s.H*.06+g*s.H*.10),y=FLOOR-s.H*(.60+.075*k)-(t>3.3?ease(t,3.3,.7)*26:0),h=hand&&t<STICK?[hand.x+s.dir*4,hand.y+k*8]:[s.owner.x+s.dir*30,s.owner.y-s.H*.6+k*8];return [lerp(h[0],x,q),lerp(h[1],y,q)];};
  }

  // Linares --------------------------------------------------------------------
  const ORANGE=[[10,'#1c1408'],[7.5,'#e4a51c'],[2.4,'#ffe58a']],PULL=.78,EAT=1.28,MUNCH=[1.62,2.02,2.42],SPIT=3.10;
  const tank=s=>s.x+s.dir*128;
  const linares={name:'TRANSFORMADO',cues:['arcShot','arcStorm','bell','cable','forkliftImpact','goreBones','goreCrunch','superThunder'],length:5.9,
    owner:t=>t<.55?1:t<EAT?4:t<MUNCH[2]+.2?12:t<4?0:15,
    cam:(s,t)=>({zoom:track(t,[0,1.36],[1.2,1.36],[MUNCH[2],1.52],[SPIT,1.42],[3.6,1.24],[5,1.26]),x:s.x+s.dir*track(t,[0,-60],[1.3,20],[2.4,56],[3.2,40],[4.4,-6])}),
    update(s,t,{once,flow}){
      const x=tank(s);once(.32,()=>{say('superCrush');say('forkliftImpact');screenShake=15;smoke(x,FLOOR-4,12,30,'#cdb894',34,90);});once(.05,()=>say('meleeSwing'));once(.42,()=>say('cable'));
      once(PULL,()=>{say('meleeSwing');say('arcShot');kick(s,'jolt',16);});
      once(EAT,()=>{hit(s,x-s.dir*40,FLOOR-90,1.6,.10);say('goreCrunch');say('superThunder');kick(s,'jolt',30);});
      if(within(t,EAT,MUNCH[2]+.3)){screenShake=Math.max(screenShake,5);flow(60,()=>spray(x-s.dir*rnd(30,54),FLOOR-rnd(50,120),2,s.dir>0?Math.PI:0,1.4,380,1.05));}
      MUNCH.forEach((v,i)=>once(v,()=>{say('goreCrunch');say(i%2?'arcStorm':'superThunder');screenShake=12;pause(s,.05);kick(s,'jolt',(i%2?-1:1)*36);for(const d of [-1,0,1])spray(x+d*30,FLOOR-116,30,-Math.PI/2+d*.3,.4,620,1.1);for(const d of [-1,1])spray(x+d*58,FLOOR-rnd(20,90),24,d>0?-.2:Math.PI+.2,.7,480,1);pool(x,80+i*36);toss(i%2?'meat1':'boot',x,FLOOR-120,rnd(-240,240),-460,1);}));
      once(SPIT,()=>{say('goreBones');say('goreSplat');screenShake=13;kick(s,'jolt',-34);const f=-s.dir;['bone','ribs','bone','skull','bone','pelvis','bone','boot','jaw','bone'].forEach((k,i)=>toss(k,x-s.dir*52,FLOOR-84,f*rnd(70,360),rnd(-440,-120),1.05,{delay:i*.05,bounce:.4}));spray(x-s.dir*50,FLOOR-84,70,s.dir>0?Math.PI+.35:-.35,.7,560,1.1);});
      once(3.66,()=>{say('arcShot');say('bell');});once(4.02,()=>toss('helmet',x,-30,-s.dir*70,90,1.05,{bounce:.55}));
    },
    back(s,t){
      const x=tank(s),y=track(t,[.0,-460],[.32,0,'in'],[.42,-9,'out'],[.50,0,'in']),jolt=follow(s,'jolt',0,320,9),fat=t>EAT?Math.max(0,...MUNCH.map(v=>Math.sin(clamp((t-v)/.26)*Math.PI)))*.13+(t<SPIT?.05:0):0;
      shadow(x,96,.5);ctx.save();ctx.translate(x,FLOOR+6+y);ctx.rotate(jolt*.05);ctx.scale(1+fat,1-fat*.4);edition.prop('transformer',0,0,158);ctx.restore();
      if(within(t,.7,3.0))electricity.floor(x,.7,210);
    },
    draw(s,t){
      const x=tank(s),mouth=[x-s.dir*34,FLOOR-92];
      if(t<EAT+.44){
        const q=t<PULL?0:clamp((t-PULL)/(EAT-PULL)),e=q*q,inside=clamp((t-EAT)/.42),bx=lerp(s.x,mouth[0]-s.dir*s.H*.40,e),by=lerp(FLOOR-s.H*.5,mouth[1],e)-Math.sin(q*Math.PI)*26;shadow(bx,52,.4);
        if(!q&&t<.40)nervous(s,t);
        else{ // dragged feet first and fed into the tank
          ctx.save();if(inside>0){ctx.beginPath();const edge=mouth[0]+s.dir*6;ctx.rect(s.dir>0?edge-900:edge,-300,900,900);ctx.clip();}
          body(s,bx+s.dir*inside*s.H*1.05,by+(inside>0?Math.sin(t*90)*3:0),{pivot:.5,turn:-s.dir*Math.PI/2*ease(t,PULL,.34),bend:q>0?Math.sin(t*30)*.35*(1-inside*.5):0,wave:.12,phase:t*22,flash:q>.5?.3:0});ctx.restore();
          if(q>0)electricity.coat(bx+s.dir*inside*60,by+s.H*.3,s.H*.6,s.H*.3,t);
        }
        const at=edition.hand(s.owner);if(at&&t>.06&&t<PULL+.12){const k=clamp((t-.06)/.30),k2=clamp((t-.40)/.22),end=[lerp(at.x,s.x,k),lerp(at.y,FLOOR-s.H*.46,k)-Math.sin(k*Math.PI)*40];cable([[at.x,at.y],[(at.x+end[0])/2,at.y+18],end],ORANGE);if(k2>0)cable([[s.x,FLOOR-s.H*.46],[(s.x+mouth[0])/2,FLOOR-s.H*.60],[lerp(s.x,mouth[0],k2),lerp(FLOOR-s.H*.46,mouth[1],k2)]],ORANGE);edition.grip(s.owner,at,9);}
        if(t>.36&&t<PULL)coils(s.x,FLOOR,s.H,3*clamp((t-.36)*5),.36,.58,ORANGE,.17);
      }
      if(within(t,PULL,SPIT+.1))for(let i=0;i<5;i++)if(hash(Math.floor(t*22)+i,4)>.3)drawElectricArc(x+(i-2)*24,FLOOR-118+(i%2)*14,x+(hash(Math.floor(t*16)+i)-.5)*330,i%2?FLOOR+2:FLOOR-230-hash(i)*120,t,3.4,i);
      if(gore.blood&&t>EAT){ctx.strokeStyle=RED[1];ctx.lineCap='round';for(let i=0;i<16;i++){const u=(hash(i,2)-.5)*118,l=Math.min(64,(t-EAT)*(14+hash(i,5)*50));ctx.lineWidth=2.5+hash(i,6)*3.5;ctx.beginPath();ctx.moveTo(x+u,FLOOR-104+hash(i,7)*26);ctx.lineTo(x+u,FLOOR-104+hash(i,7)*26+l);ctx.stroke();}}
      // What came out of him: enough power for one bulb.
      if(t>3.3){const y=track(t,[3.30,FLOOR-100],[3.60,FLOOR-196,'back']),on=t>3.66&&(t>4.1||Math.sin(t*47)>-.2);cable([[x,FLOOR-104],[x+Math.sin(t*3)*3,FLOOR-150],[x,y+24]],[[6,'#14161a'],[2,'#5b626b']]);if(on)lit(()=>{const k=.9+.1*Math.sin(t*50);edition.glow(x,y-6,130*k,120*k,'#ffc83a');edition.glow(x,y-6,40,40,'#fff6cf');});workshop.draw('bulb',x,y,34,{v:.55});}
    }};

  // Gabriel --------------------------------------------------------------------
  const HITS=[[.42,'#42caff'],[.86,'#ffb13d'],[1.30,'#ff3263'],[1.74,'#6ef29a']],SELECT=2.45,ERASE=3.00,GONE=4.15;
  const thrown=(s,t)=>({x:s.x+s.dir*track(t,[.42,0],[.86,26,'out'],[1.30,-30],[1.74,34,'in'],[1.90,40],[2.36,-26,'out']),h:track(t,[.42,0],[.66,120,'out'],[.86,112],[1.08,210,'out'],[1.30,196],[1.52,26,'in'],[1.58,0,'in'],[1.74,0],[2.0,16,'out'],[2.36,0,'in']),
    a:track(t,[.42,0],[.86,2.2],[1.30,5.2],[1.55,TAU+Math.PI/2],[1.90,TAU+Math.PI/2],[2.40,TAU+Math.PI/2])});
  const gabriel={name:'TAREA CANCELADA',cues:['click','goreSlice'],length:5.9,
    owner:t=>t<.2?9:t<2.05?(HITS.some(([v])=>t>v-.12&&t<v+.13)?1:4):t<SELECT+.35?12:t<GONE?4:t<4.5?0:15,
    cam:(s,t)=>({zoom:track(t,[0,1.42],[.9,1.16],[1.4,1.2],[1.58,1.4,'hit'],[SELECT,1.5],[ERASE,1.62],[GONE,1.5],[5,1.28]),x:s.x-s.dir*track(t,[0,90],[1.5,40],[ERASE,16],[5,60])}),
    update(s,t,{once,flow}){
      const p=thrown(s,t);HITS.forEach(([v],i)=>{once(v-.14,()=>say('meleeSwing'));once(v,()=>{const y=FLOOR-p.h-s.H*.45;pause(s,.07);screenShake=10+i*3;say(i%2?'goreCrush':'goreSplat');say('powerHit');spray(p.x,y,46+i*12,[-Math.PI/2,s.dir>0?.2:Math.PI-.2,Math.PI/2,s.dir>0?Math.PI:0][i],1.5,560,1.1);cloud(p.x,y,5,30);if(i>1)splash(4);toss('meat'+i%3,p.x,y,rnd(-240,240),-260);});});
      once(1.56,()=>{hit(s,p.x,FLOOR-14,1.8,.10);say('superCrush');addScar(p.x);debrisBurst(p.x,FLOOR,14);});
      if(within(t,1.74,2.36))flow(70,()=>{spray(p.x+rnd(-50,50),FLOOR-6,2,-Math.PI/2,1.4,180,1);if(Math.random()<.2)pool(p.x,60);});
      once(SELECT,()=>say('click'));once(SELECT+.30,()=>say('click'));
      if(within(t,ERASE,GONE)){const u=clamp((t-ERASE)/(GONE-ERASE));flow(44,()=>spray(s.x+s.dir*(-26+(u-.5)*s.H),FLOOR-rnd(4,40),1,-Math.PI/2,2,260,1));}
      for(let i=0;i<8;i++)once(ERASE+i*(GONE-ERASE)/8,()=>{say(i%2?'goreSlice':'goreSplat');screenShake=5;});
      once(GONE,()=>{say('goreCrush');screenShake=12;spray(s.x+s.dir*(s.H*.5-26),FLOOR-20,90,-Math.PI/2,2.4,520,1.1);pool(s.x,150);toss('helmet',s.x+s.dir*(s.H*.5-26),FLOOR-30,-s.dir*60,-640,1,{bounce:.5});toss('boot',s.x-s.dir*70,FLOOR-10,-s.dir*60,-160);toss('boot',s.x-s.dir*90,FLOOR-10,-s.dir*20,-220);splash(6);});
    },
    draw(s,t){
      const p=thrown(s,t),H=s.H;
      if(t<GONE){
        shadow(p.x,52,.44*(1-clamp(p.h/420)*.6));const u=clamp((t-ERASE)/(GONE-ERASE)),row=Math.floor(u*16)/16;
        if(t<HITS[0][0])nervous(s,t);
        else{const lying=clamp((t-1.5)/.08);body(s,p.x,lerp(FLOOR-p.h-H*.5,FLOOR-20-p.h,lying),{pose:t>1.62?15:3,pivot:.5,turn:s.dir*p.a,bend:s.dir*track(t,[.42,1.5],[.86,-.4],[.90,-1.5],[1.3,.6],[1.34,1.6],[1.6,0]),wave:.14*(1-lying),phase:t*20,from:row,sy:1,sx:lerp(1,.86,lying)});}
        // Row by row it turns into cubes that fly up and go out.
        if(u>0)for(let i=0;i<60;i++){const born=hash(i,3)*.9,q=(u-born)/.24;if(q<0||q>1)continue;const x=p.x+s.dir*(born-.5)*H+(hash(i)-.5)*22,y=FLOOR-16+(hash(i,2)-.5)*44-q*(70+hash(i,5)*90),r=(4+hash(i,6)*7)*(1-q);ctx.save();ctx.translate(x,y);ctx.rotate(q*5+i);ctx.globalAlpha=1-q*.6;ctx.fillStyle=gore.blood&&i%3===0?RED[2]:['#42caff','#e6d22c','#22324c'][i%3];ctx.fillRect(-r/2,-r/2,r,r);ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=.8;ctx.strokeRect(-r/2,-r/2,r,r);ctx.restore();}
      }
      HITS.forEach(([v,color],i)=>{const q=t-v;if(q<-.26||q>.34)return;const e=q<0?(1+q/.26)**2:1,out=q>0?q/.34:0,h=thrown(s,v),tx=h.x,ty=FLOOR-h.h-H*.45,from=[[0,210],[s.dir*-420,-30],[0,-420],[s.dir*380,0]][i],to=[[0,-60],[s.dir*90,0],[0,60],[-s.dir*130,0]][i],x=tx+(q<0?from[0]*(1-e):to[0]*out),y=ty+(q<0?from[1]*(1-e):to[1]*out)+[34,0,-34,28][i];
        ctx.save();ctx.globalAlpha=clamp(e*3)*(1-out);if(i%2)for(let k=4;k>0;k--)edition.block(x+from[0]*.10*k*(1-e)+Math.sign(from[0])*k*12,y,120,18,color,t*4);edition.block(x,y,i%2?150:128,26,color,t*4);if(q>0&&q<.1)lit(()=>edition.glow(tx,ty,120,120,color));ctx.restore();});
      if(t>SELECT&&t<GONE+.25){ // the selection of the planner, and its cross
        const q=ease(t,SELECT,.18),fade=clamp((GONE+.25-t)*5),w=H*1.24*q,h=74,x=s.x-s.dir*26,y=FLOOR-20;ctx.save();ctx.globalAlpha=fade;ctx.fillStyle='rgba(66,202,255,.13)';ctx.fillRect(x-w/2,y-h/2,w,h);ctx.setLineDash([11,8]);ctx.lineDashOffset=-t*60;ctx.strokeStyle='#8fe4ff';ctx.lineWidth=2.6;ctx.strokeRect(x-w/2,y-h/2,w,h);ctx.setLineDash([]);ctx.fillStyle='#dff7ff';for(const a of [-1,1])for(const b of [-1,1])ctx.fillRect(x+a*w/2-4,y+b*h/2-4,8,8);
        const press=t>SELECT+.28?.82+.18*ease(t,SELECT+.36,.12):1;ctx.translate(x+s.dir*w/2,y-h/2);ctx.scale(press*q,press*q);ctx.fillStyle='#e01525';ctx.strokeStyle='#fff';ctx.lineWidth=2.6;ctx.beginPath();ctx.arc(0,0,17,0,TAU);ctx.fill();ctx.stroke();ctx.lineWidth=4.6;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-6.5,-6.5);ctx.lineTo(6.5,6.5);ctx.moveTo(6.5,-6.5);ctx.lineTo(-6.5,6.5);ctx.stroke();ctx.restore();
      }
    }};

  // Heraldo --------------------------------------------------------------------
  const CATCH=.92,STAND=2.42,BLOW=2.86,BARE=3.55,DOWN=4.15;
  const runs=t=>track(t,[CATCH,0],[1.30,96],[1.72,-70],[2.10,70],[STAND,0]);
  const fernando={name:'HECHO CENIZA',cues:['fireWhoosh','goreBones','gorePeel','lighter','rocketLift'],length:5.9,
    owner:t=>t<.18?9:t<.50?1:t<BLOW-.3?0:t<BLOW+.5?4:t<4.3?0:15,
    cam:(s,t)=>({zoom:track(t,[0,1.45],[.9,1.4],[1.3,1.24],[STAND,1.46],[BARE,1.5],[DOWN,1.42],[5,1.32]),x:s.x-s.dir*track(t,[0,90],[1,60],[1.5,30],[3,54],[5,56])}),
    update(s,t,{once,flow}){
      once(.20,()=>{say('lighter');say('meleeSwing');});once(.50,()=>say('fireWhoosh'));once(CATCH,()=>{say('fireWhoosh');say('rocketLift');screenShake=10;pause(s,.05);burst(s.x,FLOOR-60,'#ff7a2c',30);});
      const x=s.x+s.dir*runs(t);if(within(t,CATCH,STAND+.2)){flow(40,()=>burst(x+rnd(-20,20),FLOOR-rnd(20,s.H),'#ff9d12',1));flow(24,()=>smoke(x+rnd(-14,14),FLOOR-s.H*1.05,1,16,'#4b4442',70,8,.6));}
      for(const v of [1.14,1.36,1.58,1.8,2.02])once(v,()=>{dustBurst(x,FLOOR,3);});once(1.5,()=>say('gorePeel'));
      once(STAND,()=>{say('goreSplat');spray(s.x,FLOOR-s.H*.5,40,-Math.PI/2,5,340);pool(s.x,60);});
      once(BLOW,()=>say('meleeSwing'));const o=s.owner,H=bodyHeight(o);
      if(within(t,BLOW,BLOW+.55))flow(80,()=>smoke(o.x+s.dir*rnd(26,60),FLOOR-H*.85,1,14,'#d7d3da',8,5,.6,s.dir*330));
      if(within(t,BLOW+.12,BARE)){screenShake=Math.max(screenShake,4);flow(110,()=>smoke(s.x+rnd(-24,24),FLOOR-s.H*rnd(.05,.8),1,rnd(8,18),Math.random()<.5?'#2c2725':'#6d6663',10,8,.75,s.dir*210));flow(26,()=>toss('rubble',s.x+rnd(-18,18),FLOOR-s.H*rnd(.1,.8),s.dir*rnd(40,240),rnd(-120,40),rnd(.12,.34),{bounce:.1}));flow(34,()=>spray(s.x+rnd(-18,18),FLOOR-s.H*rnd(.2,.8),2,s.dir>0?-.2:Math.PI+.2,.9,460,1));}
      once(BLOW+.2,()=>{say('goreSplat');splash(4);pool(s.x,96);});once(BLOW+.42,()=>{say('goreCrush');for(let i=0;i<9;i++)toss('meat'+i%3,s.x,FLOOR-s.H*rnd(.3,.8),s.dir*rnd(60,360),rnd(-360,-40),rnd(.5,1.1));});
      once(DOWN,()=>{say('goreBones');say('goreCrush');screenShake=10;collapse(s,s.x,.7);smoke(s.x,FLOOR-10,12,26,'#6d6663',46,50);spray(s.x,FLOOR-20,60,-Math.PI/2,2.6,360);pool(s.x,130);});
      once(4.62,()=>toss('cigarette',o.x+s.dir*34,FLOOR-H*.8,s.dir*190,-360,.34,{bounce:.2}));
      if(within(t,DOWN,5.7))flow(10,()=>smoke(s.x+rnd(-40,40),FLOOR-14,1,12,'#8d8a88',56,10,.45));
    },
    back(s,t){if(within(t,CATCH,STAND+.4))lit(()=>edition.glow(s.x+s.dir*runs(t),FLOOR,150,46,'#ff6a1a'));if(t>DOWN){const q=ease(t,DOWN,.3);ctx.fillStyle='#2b2624';ctx.beginPath();for(let i=0;i<=20;i++){const a=i/20*Math.PI;ctx.lineTo(s.x-Math.cos(a)*78*q,FLOOR+8-Math.sin(a)*(20+4*Math.sin(i*2.1))*q);}ctx.fill();ctx.fillStyle='#57504d';for(let i=0;i<26;i++){ctx.beginPath();ctx.arc(s.x+(hash(i)-.5)*130*q,FLOOR+6-hash(i,2)*14*q,1.6+hash(i,3)*2.6,0,TAU);ctx.fill();}}},
    draw(s,t){
      const o=s.owner;
      if(t<CATCH){
        shadow(s.x,52);nervous(s,t);
        if(t>.20){ // the lighter lands and a line of fire runs to his boots
          const q=clamp((t-.20)/.34),at=edition.hand(o)||{x:o.x+s.dir*40,y:FLOOR-110},x0=s.home+s.dir*44,lx=lerp(at.x,x0+s.dir*26,q),ly=lerp(at.y,FLOOR-4,q*q)-Math.sin(q*Math.PI)*26;workshop.draw('lighter',lx,ly,24,{angle:q*9*s.dir,flip:s.dir});
          const f=clamp((t-.52)/(CATCH-.52)),x1=lerp(x0+s.dir*26,s.x,f);if(f>0)for(let i=0;i<=12;i++){const u=i/12;if(u<=f+.02){const x=lerp(x0+s.dir*26,s.x,u);edition.flame(x,FLOOR+4,30+16*Math.sin(t*20+i*2),17,t,i);}}if(f>0)lit(()=>edition.glow(x1,FLOOR-8,50,40,'#ff9d12'));
        }
      }else if(t<BARE+.05){
        const x=s.x+s.dir*runs(t),moving=t<STAND,v=runs(t+.02)-runs(t),burn=clamp((t-CATCH)*3)*(1-ease(t,STAND+.1,.4)),char=ease(t,1.5,.8),blown=ease(t,BLOW+.12,.55),face=Math.sign(v)*s.dir||1;
        shadow(x,52);
        if(blown>0)skeleton(s,s.x,FLOOR,t,{limp:.25,jaw:.6});
        if(blown<1){ctx.save();if(moving)ctx.translate(0,-Math.abs(Math.sin(t*17))*16);
          const old=s.target.facing;s.target.facing=moving?face:old;
          // The clothes burn black from the boots up; the ash then comes off from the top.
          const o1={pose:moving?6+Math.floor(t*12)%2:3,wave:moving?.10:.04,phase:t*22,raw:false},cut=.80*char,to=lerp(.80,.02,blown);
          if(cut<.80)body(s,x,FLOOR,{...o1,from:cut});else if(blown<=0)body(s,x,FLOOR,{...o1,from:.80});
          if(cut>.02&&to>.03)body(s,x,FLOOR,{...o1,shade:'char',to:Math.min(cut,to)});s.target.facing=old;
          if(char>.3)lit(()=>{for(let i=0;i<15;i++){const u=hash(i,4)*Math.min(cut,to);if(u>cut)continue;edition.glow(x+(hash(i,5)-.5)*44,FLOOR-s.H*u,5+3*Math.sin(t*13+i),5,'#ff5a12');}});ctx.restore();}
        if(burn>0)for(let i=0;i<7;i++){ctx.save();ctx.globalAlpha=burn;edition.flame(x-36+i*12,FLOOR-(i%3)*34,74+34*Math.sin(t*9+i*2),32,t,i);ctx.restore();}
        if(moving)shout('¡AAAH!',x+s.dir*(face>0?-10:10),FLOOR-s.H-26+Math.sin(t*30)*4,24,'#ffd75c');
      }else if(t<DOWN){shadow(s.x,46);skeleton(s,s.x+(t>3.95?Math.sin(t*70)*2:0),FLOOR,t,{limp:.14+(t>3.9?.6:0),jaw:.3});}
    }};

  // Germán ---------------------------------------------------------------------
  const PASTE=.55,BOOT=2.42,GLASS=2.92,TAPE=[[15,'#17181c'],[12.5,'#f6d02c'],[12.5,'#17181c',[11,11]]];
  const german={name:'EXPULSADO',cues:['altGerman','glassSmash','goreBones','gorePeel','tapeWrap'],length:6,
    owner:t=>t<.40?0:t<.75?4:t<2.05?(t%.3<.15?1:0):t<BOOT-.10?0:t<BOOT+.22?2:t<4.3?0:15,
    move(s,t){owner(s,track(t,[0,s.home],[.30,s.x-s.dir*112],[.80,s.x-s.dir*112],[1.05,s.home],[2.05,s.home],[BOOT-.06,s.x-s.dir*104],[BOOT+.4,s.x-s.dir*104],[3.3,s.x-s.dir*150]));},
    cam:(s,t)=>({zoom:track(t,[0,1.42],[.6,1.5],[2.2,1.45],[BOOT+.1,1.3],[GLASS,1.04,'in'],[6,1.06]),x:s.x-s.dir*track(t,[0,90],[.6,50],[2.4,40],[GLASS,0])}),
    update(s,t,{once,flow}){
      once(.10,()=>say('altGerman'));once(PASTE,()=>{say('powerHit');say('goreSplat');screenShake=11;pause(s,.08);spray(s.x,FLOOR-s.H*.6,30,s.dir>0?0:Math.PI,1.4,360);kick(s,'reel',80);});
      for(let i=0;i<6;i++)once(1.0+i*.17,()=>{say(i%2?'meleeSwing':'tapeWrap');if(i>2){say('goreSplat');pool(s.x,40+i*10);}});
      if(within(t,1.3,2.15))flow(120,()=>{const a=t*24+rnd(-.3,.3);spray(s.x,FLOOR-s.H*rnd(.25,.7),1,Math.cos(a)>0?-.25:Math.PI+.25,.4,560*Math.abs(Math.cos(a)),1);});
      once(BOOT,()=>{say('powerHit');say('goreCrush');screenShake=18;pause(s,.12);spray(s.x,FLOOR-s.H*.5,90,s.dir>0?-.5:Math.PI+.5,1.2,680,1.15);cloud(s.x,FLOOR-s.H*.5,6,34);});
      once(GLASS,()=>{say('glassSmash');say('superCrush');say('goreCrush');screenShake=36;pause(s,.20);splash(20,1.5);spray(screen(s),FLOOR-250,170,0,TAU,760,1.4);});
      once(3.55,()=>say('gorePeel'));once(4.30,()=>{say('goreBones');say('goreSplat');screenShake=9;const x=screen(s);remains(x,FLOOR-10,.55,5);toss('acta',x,FLOOR-60,-s.dir*80,-200,1.3,{bounce:.1});toss('helmet',x,FLOOR-60,s.dir*120,-420,1.1,{bounce:.5});pool(x,150);spray(x,FLOOR-14,80,-Math.PI/2,2.6,460,1.1);});
    },
    draw(s,t){
      if(t>GLASS)return;
      const reel=follow(s,'reel',0,170,9);
      if(t<BOOT){
        shadow(s.x,52);const n=track(t,[.95,0],[2.0,9,'line']),spin=n>0&&t<2.12?Math.cos((t-.95)*24):1;
        if(t<PASTE)nervous(s,t);else body(s,s.x+reel*2*s.dir,FLOOR,{pose:n>0?15:3,turn:s.dir*reel*.03+(t>2.12?Math.sin(t*9)*.12:0),sx:Math.abs(spin)<.12?.12*Math.sign(spin||1):spin,wave:.04,phase:t*9});
        const at=edition.hand(s.owner);
        if(t<PASTE&&at&&t>.06)workshop.draw('acta',at.x+s.dir*8,at.y,46,{angle:s.dir*.12});else if(t>=PASTE&&t<1.5&&spin>0)workshop.draw('acta',s.x+s.dir*(reel*2-6),FLOOR-s.H*.60,46,{angle:s.dir*.10});
        if(n>0){coils(s.x,FLOOR,s.H,n,.10,.74,TAPE,.172);if(at&&t<2.0){const u=.10+.64*clamp(n/9);cable([[at.x,at.y],[(at.x+s.x)/2,at.y+10+Math.sin(t*34)*9],[s.x-s.dir*20,FLOOR-s.H*u]],TAPE);edition.grip(s.owner,at,9);}}
      }else{const q=(t-BOOT)/(GLASS-BOOT),k=1+q*q*1.6,x=lerp(s.x,screen(s),q),y=lerp(FLOOR-s.H*.5,FLOOR-215,q)-Math.sin(q*Math.PI)*60;ctx.save();ctx.translate(x,y);ctx.rotate(s.dir*q*TAU*1.0);ctx.scale(k,k);body(s,0,s.H*.5,{pose:15});coils(0,s.H*.5,s.H,9,.10,.74,TAPE,.172);ctx.restore();}
    },
    top(s,t){ // stuck to the glass, then sliding down it
      if(t<GLASS)return;const x=screen(s),slide=ease(t,3.42,.95)**1.4,y=FLOOR-215+slide*430,k=2.6,q=clamp((t-GLASS)/.07),fade=clamp((5.4-t)*1.6);
      ctx.save();ctx.globalAlpha=.9*fade;ctx.lineCap='round';
      for(const [w,c] of [[3.2,'rgba(20,28,44,.5)'],[1.5,'rgba(236,246,255,.92)']]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();for(let i=0;i<13;i++){const a=i/13*TAU+.2,l=(130+hash(i,4)*190)*q;let px=x,py=FLOOR-215;ctx.moveTo(px,py);for(let j=1;j<=4;j++){const b=a+(hash(i,j)-.5)*.34;px+=Math.cos(b)*l/4;py+=Math.sin(b)*l/4;ctx.lineTo(px,py);}}for(const r of [60,118]){for(let i=0;i<13;i++){const a=i/13*TAU+.2,b=(i+1)/13*TAU+.2;ctx.moveTo(x+Math.cos(a)*r*q,FLOOR-215+Math.sin(a)*r*q);ctx.lineTo(x+Math.cos(b)*r*q*.94,FLOOR-215+Math.sin(b)*r*q*.94);}}ctx.stroke();}
      if(gore.blood){const g=ctx.createLinearGradient(0,FLOOR-300,0,y+40);g.addColorStop(0,'rgba(120,0,10,.30)');g.addColorStop(1,'rgba(140,2,12,.80)');ctx.fillStyle=g;if(slide>0)for(let i=0;i<7;i++){const w=8+hash(i,3)*20,ox=(i-3)*22+hash(i,5)*8;ctx.beginPath();ctx.roundRect(x+ox-w/2,FLOOR-250+hash(i,6)*70,w,Math.max(0,y-(FLOOR-250)-hash(i,7)*50),w/2);ctx.fill();}
        ctx.fillStyle='rgba(140,2,12,.86)';for(let i=0;i<30;i++){const a=hash(i,8)*TAU,r=(84+hash(i,9)*150)*q,z=3+hash(i,2)**2*15;ctx.beginPath();ctx.ellipse(x+Math.cos(a)*r,FLOOR-215+Math.sin(a)*r*.8,z*1.4,z,a,0,TAU);ctx.fill();}}
      ctx.restore();
      if(y<FLOOR+170){const flatten=1+.12*Math.sin(clamp((t-GLASS)/.2)*Math.PI),sway=Math.sin(slide*9)*.05;ctx.save();ctx.translate(x,y);ctx.rotate(sway);ctx.scale(k*flatten,k/flatten);body(s,0,s.H*.5,{pose:3,turn:0});coils(0,s.H*.5,s.H,6,.16,.62,TAPE,.20);ctx.restore();}
    }};
  const screen=s=>s.x+s.dir*20;

  // Matías ---------------------------------------------------------------------
  const NIP=.74,CARRY=1.20,TOSS=1.72,SHUT=2.30,GRIND=[2.58,2.92,3.26,3.60],OUT=4.10;
  const tub=s=>s.x+s.dir*140;
  const matias={name:'RECICLADO',cues:['beastBurp','bell','binSlam','goreBones','goreCrunch','goreSlice','heavyStep','lizardBite'],length:6.3,
    owner:t=>t<.6?1:t<TOSS?4:t<SHUT?12:t<OUT?0:t<4.6?0:15,
    cam:(s,t)=>({zoom:track(t,[0,1.40],[1.2,1.44],[1.9,1.24],[SHUT,1.46],[3.6,1.6],[OUT,1.34],[5.2,1.26]),x:s.x+s.dir*track(t,[0,-80],[1.3,0],[2.4,86],[3.6,96],[4.4,40],[5.4,-10])}),
    update(s,t,{once,flow}){
      const b=tub(s);once(.36,()=>{say('binSlam');screenShake=8;smoke(b,FLOOR-4,7,22,'#cdb894',28,50);});once(.06,()=>say('lizardBite'));
      once(NIP,()=>{say('lizardBite');say('goreCrunch');screenShake=8;pause(s,.06);for(const d of [-1,1])spray(s.x+d*18,FLOOR-24,26,-Math.PI/2+d*.5,1.2,360);pool(s.x,48);});
      once(.94,()=>{say('lizardBite');spray(s.x,FLOOR-s.H*.5,30,-Math.PI/2,3,320);});
      if(within(t,CARRY,TOSS))flow(40,()=>spray(s.x+s.dir*lerp(0,50,(t-CARRY)/(TOSS-CARRY))+rnd(-60,60),FLOOR-46,1,Math.PI/2,1,80,1));
      once(TOSS,()=>{say('meleeSwing');});once(SHUT-.12,()=>{say('goreSplat');spray(b,FLOOR-150,60,-Math.PI/2,.9,460);});
      once(SHUT,()=>{say('binSlam');say('powerHit');screenShake=13;pause(s,.06);kick(s,'shake',28);});
      GRIND.forEach((v,i)=>once(v,()=>{say('goreCrunch');say(i%2?'goreSlice':'goreCrush');screenShake=11+i*2;kick(s,'shake',(i%2?-1:1)*(42+i*8));pool(b,60+i*30);for(const d of [-1,1])spray(b+d*52,FLOOR-140,44+i*8,-Math.PI/2+d*.75,.6,560+i*50,1.1);toss(['bone','boot','meat1','boot'][i],b,FLOOR-150,(i%2?-1:1)*rnd(120,260),-520,1);if(i>1)splash(4);}));
      if(within(t,GRIND[0],OUT-.1)){screenShake=Math.max(screenShake,4);flow(60,()=>spray(b+rnd(-50,50),FLOOR-142,1,-Math.PI/2,1.4,300,1));}
      once(3.88,()=>say('bell'));
      once(OUT,()=>{say('beastBurp');say('goreSplat');screenShake=12;kick(s,'shake',-40);spray(b,FLOOR-150,70,-Math.PI/2-s.dir*.5,.7,520,1.1);toss('bale',b-s.dir*10,FLOOR-160,-s.dir*150,-430,1.05,{bounce:.16,lift:26,spin:-s.dir*3.2,goal:0});});
      once(OUT+.42,()=>{say('goreBones');['bone','bone','skull','bone','ribs','bone'].forEach((k,i)=>toss(k,b-s.dir*14,FLOOR-150,-s.dir*rnd(210,400),rnd(-420,-260),1.05,{delay:i*.06}));});once(OUT+.72,()=>toss('helmet',b,FLOOR-160,-s.dir*60,-560,1.05,{bounce:.5}));once(OUT+.78,()=>{say('heavyStep');screenShake=6;});
    },
    back(s,t){
      const b=tub(s),y=track(t,[.04,-420],[.36,0,'in'],[.45,-9,'out'],[.52,0,'in']);shadow(b,66,.5);
      if(t<TOSS+.5){ctx.save();ctx.translate(b,FLOOR+8+y);const w=116,h=w*230/197;ctx.fillStyle='#0b2414';ctx.beginPath();ctx.ellipse(0,-h+6,w*.42,9,0,0,TAU);ctx.fill();ctx.restore();}
    },
    draw(s,t){
      const b=tub(s),w=116,h=w*230/197,shake=follow(s,'shake',0,360,8),drop=track(t,[.04,-420],[.36,0,'in'],[.45,-9,'out'],[.52,0,'in']);
      const carry=ease(t,CARRY,TOSS-CARRY),cx=s.x+s.dir*46*carry;
      if(t<SHUT-.10){ // bitten at the ankles, carried on three backs, thrown over the edge
        const q=clamp((t-TOSS)/(SHUT-.10-TOSS));
        ctx.save();if(q>.55){ctx.beginPath();ctx.rect(b-600,-600,1200,600+FLOOR+8-h+8);ctx.clip();}
        if(t<NIP){shadow(s.x,52);nervous(s,t);}
        else if(t<TOSS){const fall=ease(t,NIP+.1,.34);shadow(cx,84,.5);body(s,cx+Math.sin(t*44)*1.6,lerp(FLOOR-s.H*.5,FLOOR-50-Math.abs(Math.sin(t*22))*5,fall),{pivot:.5,turn:s.dir*fall*Math.PI/2,bend:Math.sin(t*19)*.30,wave:.12,phase:t*18});}
        else body(s,lerp(cx,b,q),lerp(FLOOR-50,FLOOR-h+q*60,q)-Math.sin(q*Math.PI)*170,{pivot:.5,turn:s.dir*(Math.PI/2+q*Math.PI*1.5),bend:Math.sin(t*22)*.4,wave:.15,phase:t*20,sx:lerp(1,.8,q),sy:lerp(1,.8,q)});ctx.restore();
      }
      for(let i=0;i<3;i++){ // the three lizards
        const back=ease(t,TOSS+.25,1.0),slot=[-64,0,62][i],x=t<CARRY?lerp(s.home-s.dir*(170+i*70),s.x+s.dir*slot*(t>NIP?1:.5),clamp((t-.05)/(NIP-.05))):lerp(cx+s.dir*slot,s.x-s.dir*(48-i*46),back),moving=t<NIP||within(t,CARRY,TOSS)||within(t,TOSS+.25,TOSS+1.25),face=t<TOSS+.25?s.dir:back<1?-s.dir:s.dir;
        craft.lizard(x,FLOOR+10+i*3,122,face,moving?t*27+i*2:t*2+i,{bite:within(t,NIP,CARRY)?.5+.5*Math.sin(t*30+i):0,angle:t>OUT&&t<OUT+.5?-face*.18*Math.sin((t-OUT)*2*Math.PI):0});}
      if(t>.04){
        const fat=t>GRIND[0]?Math.max(0,...GRIND.map(v=>Math.sin(clamp((t-v)/.24)*Math.PI)))*.16:0;
        ctx.save();ctx.translate(b,FLOOR+8+drop);ctx.rotate(shake*.045);ctx.scale(1+fat,1-fat*.35);workshop.draw('bin',0,0,w,{v:1});
        if(gore.blood&&t>SHUT-.1){ctx.strokeStyle=RED[1];ctx.lineCap='round';for(let i=0;i<14;i++){const u=(hash(i,2)-.5)*w*.76,l=Math.min(h*.72,(t-SHUT+.1)*(12+hash(i,5)*52));ctx.lineWidth=2.5+hash(i,6)*3.6;ctx.beginPath();ctx.moveTo(u,-h+13);ctx.lineTo(u*.96,-h+13+l);ctx.stroke();}}
        const open=t<SHUT?track(t,[.4,0],[.62,1],[SHUT-.10,1],[SHUT,0,'in']):t<OUT-.04?Math.max(0,...GRIND.map(v=>Math.sin(clamp((t-v)/.20)*Math.PI)))*.16:track(t,[OUT-.04,0],[OUT+.05,1,'out'],[OUT+1.25,1],[OUT+1.42,0,'in']);
        ctx.translate(s.dir*w*.48,-h+3);ctx.rotate(s.dir*open*1.9);workshop.draw('lid',-s.dir*w*.48,-8,w*1.02,{v:.6});ctx.restore();
      }
    }};

  // Darío ----------------------------------------------------------------------
  const RUN=[.82,1.92,3.02],BUS=400;
  const coach=(s,t)=>s.x+s.dir*track(t,[.05,-1050],[RUN[0],-110,'in'],[1.22,330,'out'],[1.46,330],[RUN[1],110],[2.34,-330,'out'],[2.58,-330],[RUN[2],-110,'in'],[3.95,1250,'line']);
  const dario={name:'VIAJE DE VUELTA',cues:['breaker','goreBones','gorePeel','personnelBus','personnelBusImpact','radioCall'],length:6,
    owner:t=>t<.7?12:t<1.3?4:t<2.5?0:t<3.2?12:t<4.1?0:15,
    move(s,t){owner(s,s.home-s.dir*70*ease(t,.05,.35));},
    cam:(s,t)=>({zoom:track(t,[0,1.38],[.7,1.22],[1.3,1.1],[2.9,1.16],[3.6,1.24],[4.4,1.42],[5.4,1.36]),x:s.x+s.dir*track(t,[0,-90],[1.1,20],[2.3,-40],[3.1,0],[4.4,-24])}),
    update(s,t,{once,flow}){
      const x=coach(s,t);once(.02,()=>say('radioCall'));once(.20,()=>say('personnelBus'));once(1.46,()=>say('breaker'));once(2.55,()=>say('personnelBus'));
      RUN.forEach((v,i)=>once(v,()=>{hit(s,s.x,FLOOR-(i?12:s.H*.5),1.6+i*.5,.12);say('personnelBusImpact');say(i?'goreBones':'goreCrush');screenShake=18+i*4;const d=(i===1?-1:1)*s.dir;spray(s.x,FLOOR-(i?8:70),110,d>0?-.35:Math.PI+.35,1.1,760,1.2);if(i){spray(s.x,FLOOR-8,60,-Math.PI/2,2.6,520,1.1);splash(6,1.1);}pool(s.x,90+i*46);toss(i?'bone':'boot',s.x,FLOOR-30,d*rnd(160,340),-rnd(300,480),1.1);if(i)for(let k=0;k<6;k++)toss(k%2?'meat'+k%3:'bone',s.x+rnd(-50,50),FLOOR-10,rnd(-260,260),rnd(-460,-160));}));
      for(const v of [.98,2.12,3.18])once(v,()=>{say('goreSplat');screenShake=9;kick(s,'hop',-260);});
      if(within(t,.3,3.9))flow(30,()=>smoke(x-s.dir*(within(t,1.46,2.4)?-190:190),FLOOR-6,1,16,'#cdb894',24,20,.5));
      for(const v of [1.14,2.28])once(v,()=>{for(let i=0;i<8;i++)smoke(x+rnd(-150,150),FLOOR-3,1,18,'#8d8a88',30,30,.6);say('meleeSwing');});
      once(3.70,()=>{toss('ticket',s.x+s.dir*30,-20,-s.dir*20,40,1.2,{bounce:.05});say('gorePeel');});once(4.25,()=>{toss('helmet',s.x+s.dir*150,-40,-s.dir*70,60,1.05,{bounce:.55});});
    },
    back(s,t){ // tyre tracks printed in blood, one more pass each time
      if(!gore.blood||t<RUN[0]+.1)return;
      [[RUN[0],1,1],[RUN[1],-1,.8],[RUN[2],1,1.6]].forEach(([v,d,k],n)=>{const l=clamp((t-v-.05)/.34)*250*k;if(l<=0)return;for(const y of [FLOOR+3+n*4,FLOOR+19+n*4]){ctx.save();ctx.fillStyle='rgba(116,0,10,.72)';for(let i=0;i<l/12;i++){const x=s.x+s.dir*d*(24+i*12);ctx.globalAlpha=clamp(1.1-i*12/(250*k+40));ctx.beginPath();ctx.moveTo(x,y-3.4);ctx.lineTo(x+7*s.dir*d,y-3.4);ctx.lineTo(x+4*s.dir*d,y+3.4);ctx.lineTo(x-3*s.dir*d,y+3.4);ctx.fill();}ctx.restore();}});
    },
    draw(s,t){
      const x=coach(s,t),n=count(RUN,t);
      if(!n){shadow(s.x,52);nervous(s,t);}
      else{ // thinner after every pass, with the tread stamped on the clothes
        const since=t-last(RUN,t),rise=n===1&&since<.18?Math.sin(clamp(since/.18)*Math.PI)*26:0,pop=n>1&&since<.4?Math.sin(clamp(since/.4)*Math.PI)*16:0;if(n===1&&since<.10)body(s,s.x+s.dir*since*300,FLOOR-s.H*.4-rise,{pivot:.5,turn:s.dir*(.4+since*11),bend:-s.dir*1.6});
        else{ctx.save();ctx.translate(0,-pop);flat(s,s.x,{thick:[0,.46,.38,.32][n],sx:[0,1.7,2,2.3][n]});ctx.save();ctx.globalAlpha=.55;for(let k=0;k<n;k++)for(let i=0;i<13;i++){const u=s.x-s.H*.5+i*s.H/13,y=FLOOR-4+k*8;ctx.fillStyle=k%2?'#120d0c':'#5a0006';ctx.beginPath();ctx.moveTo(u,y-3);ctx.lineTo(u+6,y-3);ctx.lineTo(u+3,y+3);ctx.lineTo(u-3,y+3);ctx.fill();}ctx.restore();ctx.restore();}
      }
      if(Math.abs(x-s.x)<1100){const hop=follow(s,'hop',0,420,13),brake=within(t,1.02,1.4)?.02*Math.sin((t-1.02)*22)*Math.exp(-(t-1.02)*5):within(t,2.2,2.6)?-.02*Math.sin((t-2.2)*22)*Math.exp(-(t-2.2)*5):0;shadow(x,210,.5);edition.prop('personnelBus',x,FLOOR+14+Math.sin(t*46)*1.4+hop*.5,BUS,brake+hop*.0012,s.dir);
        if(gore.blood&&n){ctx.save();ctx.fillStyle='rgba(140,2,12,.8)';for(let i=0;i<n*9;i++){const r=3+hash(i,3)*10;ctx.beginPath();ctx.ellipse(x+s.dir*(BUS*.47-hash(i,4)**2*120),FLOOR-14-hash(i,5)*74+hop*.5,r*1.2,r,0,0,TAU);ctx.fill();}ctx.restore();}}
    }};

  return {angel,primitivo,peluche,tren,linares,gabriel,fernando,german,matias,dario};
})();

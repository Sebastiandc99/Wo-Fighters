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
  const PRESS=[.55,.92,1.42,1.98];
  const lid0=(s,t)=>FLOOR-track(t,[.18,s.H+420],[.55,s.H*.62,'in'],[.72,s.H*.80,'out'],[.92,s.H*.34,'in'],[1.02,s.H*.38,'out'],[1.14,s.H*.32],[1.42,s.H*.14,'hit'],[1.98,3,'hit']);
  const spool=(s,t)=>{const q=ease(t,3.45,1.0);return {q,r:9+19*Math.sqrt(q),x:s.x+s.dir*s.H*(q-.5)};};
  function rug(s,rolled){ // the flattened body in perspective, unrolled part only
    const H=s.H*1.12,x0=s.x-s.dir*H/2,cut=x0+s.dir*H*rolled;ctx.save();ctx.beginPath();ctx.rect(Math.min(cut,x0+s.dir*H*1.2),FLOOR-70,Math.abs(x0+s.dir*H*1.2-cut),140);ctx.clip();
    if(gore.blood){ctx.fillStyle='rgba(74,0,6,.8)';ctx.beginPath();ctx.ellipse(s.x,FLOOR+8,H*.56,17,0,0,TAU);ctx.fill();}
    ctx.translate(x0,FLOOR+6);ctx.scale(1,.36);ctx.rotate(s.dir*Math.PI/2);body(s,0,0,{pose:15,sx:2,sy:1.12});ctx.restore();
  }
  function wrap(s,x,y,r,w,h){ // cloth of the victim's own clothes, shaded as a cylinder
    const c=skin(s.target.kind,3,null);ctx.save();ctx.beginPath();ctx.rect(x-w/2,y-h,w,h);ctx.clip();if(c)ctx.drawImage(c.canvas,c.canvas.width*.36,c.canvas.height*.28,c.canvas.width*.30,c.canvas.height*.36,x-w/2,y-h,w,h);else{ctx.fillStyle='#c9b51d';ctx.fillRect(x-w/2,y-h,w,h);}
    const g=ctx.createLinearGradient(x-w/2,0,x+w/2,0);g.addColorStop(0,'rgba(0,0,0,.62)');g.addColorStop(.3,'rgba(255,255,255,.14)');g.addColorStop(.62,'rgba(0,0,0,.10)');g.addColorStop(1,'rgba(0,0,0,.70)');ctx.fillStyle=g;ctx.fillRect(x-w/2,y-h,w,h);
    ctx.strokeStyle='rgba(20,14,8,.55)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+w*.18,y-h);ctx.quadraticCurveTo(x+w*.26,y-h/2,x+w*.16,y);ctx.stroke();ctx.restore();
  }
  function spiral(x,y,r,turn){
    ctx.save();ctx.translate(x,y);ctx.fillStyle='#161a24';ctx.beginPath();ctx.ellipse(9,-6,r,r,0,0,TAU);ctx.fill();ctx.rotate(turn);
    const g=ctx.createRadialGradient(-r*.3,-r*.3,1,0,0,r);g.addColorStop(0,'#e6cf2a');g.addColorStop(1,'#8f7d10');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();
    ctx.lineCap='round';for(const [w,color,k] of [[r*.13,'#1b2740',0],[r*.05,gore.blood?'#a00a14':'#d8dde0',2.2]]){ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();for(let a=0;a<17;a+=.3)ctx.lineTo(Math.cos(a+k)*r*.95*a/17,Math.sin(a+k)*r*.95*a/17);ctx.stroke();}ctx.restore();
  }
  const primitivo={name:'HECHO ALFOMBRA',cues:['containerSuper','forkliftImpact','gorePeel'],length:7,
    owner:t=>t<.5?12:t<2.1?(PRESS.some(v=>t>v-.12&&t<v+.12)?4:12):t<2.7?0:t<3.3?walk(t):t<4.5?(t%.34<.17?8:4):t<5.0?4:15,
    move(s,t){owner(s,t<2.7?s.home:t<3.4?lerp(s.home,s.x-s.dir*(s.H*.5+82),ease(t,2.7,.6)):spool(s,t).x-s.dir*(82+14*ease(t,4.45,.4)));},
    cam:(s,t)=>({zoom:track(t,[0,1.45],[.55,1.28],[1.98,1.42,'hit'],[2.7,1.24],[3.5,1.6],[4.6,1.6],[5.3,1.36]),x:s.x-s.dir*track(t,[0,60],[3.4,10],[5.2,20])}),
    update(s,t,{once,flow}){
      PRESS.forEach((v,i)=>once(v,()=>{hit(s,s.x,FLOOR-18,.7+i*.55,.06+i*.03);say('superCrush');say('forkliftImpact');for(const d of [-1,1])spray(s.x+d*60,FLOOR-10-s.H*.1,34+i*22,d>0?-.18:Math.PI+.18,.42,640+i*110,1.15);smoke(s.x,FLOOR-8,8+i*3,34,'#cdb894',40,110);kick(s,'shake',i%2?2.4:-2.4);if(i===3){splash(12,1.2);pool(s.x,185);toss('boot',s.x-60,FLOOR-20,-260,-520);toss('boot',s.x+60,FLOOR-20,250,-560);}}));
      once(2.35,()=>say('containerSuper'));once(3.45,()=>say('gorePeel'));once(4.05,()=>say('gorePeel'));
      if(within(t,3.45,4.5))flow(34,()=>spray(spool(s,t).x,FLOOR-6,2,s.dir>0?-.5:Math.PI+.5,.7,190,1));
      once(4.98,()=>{const x=s.x+s.dir*s.H*.5;screenShake=11;say('goreSplat');say('bodyFall');spray(x,FLOOR-6,60,-Math.PI/2,2.9,360,1.1);smoke(x,FLOOR-6,8,24,'#cdb894',30,40);kick(s,'nod',140);});
      once(5.45,()=>{const x=s.x+s.dir*s.H*.5;say('goreCrush');screenShake=10;kick(s,'nod',-190);for(const d of [-1,1])spray(x+d*16,FLOOR-10,36,d>0?-.4:Math.PI+.4,.5,480,1.1);pool(x,90);});
    },
    draw(s,t){
      const y0=lid0(s,t),press=clamp((FLOOR-y0)/s.H,.03,1),H=s.H;
      if(t<2.55){shadow(s.x,66);if(t<.5)nervous(s,t);else body(s,s.x+Math.sin(t*80)*2*(t<1.98?1:0),FLOOR,{sy:press,sx:1+(1-press)*.9});}
      else if(t<4.5)rug(s,spool(s,t).q);
      // Three loaded containers, one on top of the other, and the crane that takes them back.
      const tops=[y0,t<1.42?FLOOR-track(t,[1.05,H+520],[1.42,H*.14+96,'in']):y0-96,t<1.98?FLOOR-track(t,[1.62,H+620],[1.98,195,'in']):y0-192];
      tops.forEach((y,i)=>{const go=ease(t,2.35+(2-i)*.10,.85)**1.4*(700+i*60),yy=y-go,seen=t>[.18,1.05,1.62][i];if(!seen||yy<-120)return;if(go>4)for(const d of [-1,1])rope(s.x,yy-260,s.x+d*96,yy-92,3);edition.prop('container',s.x+(i-1)*7+Math.sin(t*3+i)*(go>4?4:0),yy+4,252,(spring(s,'shake')+(t<last(PRESS,t)+.2&&t>.5?Math.sin(t*70)*.012:0))*(i+1)*.35,s.dir);});
      if(t>3.45&&t<4.6){const p=spool(s,t);shadow(p.x,p.r*1.5,.5);spiral(p.x,FLOOR+5-p.r,p.r,s.dir*p.q*13);}
      if(t>=4.6){ // stood on end: the head, untouched, sees stars
        const q=ease(t,4.6,.38),x=s.x+s.dir*s.H*.5,hop=Math.sin(q*Math.PI)*70,squash=spring(s,'nod')*.012,w=54,h=H*.60,y=FLOOR+3-hop;shadow(x,40,.5);
        ctx.save();ctx.translate(x,y);ctx.rotate(-s.dir*(1-q)*1.5+squash);ctx.scale(1+Math.abs(squash)*.6,1-Math.abs(squash)*.6);
        body(s,0,-h+H*.80,{pose:15,from:.79,raw:false,wave:.10,phase:t*8});
        wrap(s,0,0,w/2,w,h);ctx.fillStyle='#8d1218';ctx.fillRect(-w/2-1,-h*.62,w+2,7);ctx.fillRect(-w/2-1,-h*.28,w+2,7);ctx.beginPath();ctx.ellipse(-10,-h*.60,11,6,.5,0,TAU);ctx.ellipse(10,-h*.60,11,6,-.5,0,TAU);ctx.fill();ctx.restore();
      }
    }};

  // Peluche --------------------------------------------------------------------
  const CRUSH=[2.75,3.2,3.65],BURST=4.32;
  const peluche={name:'CIMIENTO',cues:['concreteImpact','concreteSuper','forkliftImpact'],length:6.6,
    owner:t=>t<.3?9:t<2.0?4:t<2.55?0:t<3.75?(CRUSH.some(v=>t>v-.1&&t<v+.18)?4:0):t<4.14?walk(t,13):t<4.26?8:t<4.62?12:t<5.1?0:15,
    move(s,t){const near=s.x-s.dir*(s.H*.30+40);owner(s,t<2.0?s.home-s.dir*24:t<3.75?lerp(s.home-s.dir*24,s.home-s.dir*70,ease(t,2.1,.4)):lerp(s.home-s.dir*70,near,track(t,[3.75,0],[4.16,1,'in'])),FLOOR-(t>4.26&&t<4.75?Math.sin((t-4.26)/.49*Math.PI)*46:0));},
    cam:(s,t)=>({zoom:track(t,[0,1.42],[2.2,1.42],[3.65,1.6],[4.1,1.45],[BURST,1.6,'hit'],[5.2,1.28]),x:s.x-s.dir*track(t,[0,70],[2.2,50],[3.6,16],[5,50])}),
    update(s,t,{once,flow}){
      once(.12,()=>say('meleeSwing'));for(const v of [.50,.68])once(v,()=>{screenShake=8;say('forkliftImpact');smoke(s.x,FLOOR-6,7,28,'#cdb894',34,70);});
      once(.95,()=>{screenShake=11;pause(s,.05);say('forkliftImpact');smoke(s.x,FLOOR-6,9,30,'#cdb894',34,80);});once(.72,()=>say('concreteSuper'));
      once(2.42,()=>{say('superCrush');screenShake=8;smoke(s.x,FLOOR-8,12,34,'#cfcabf',36,100);});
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
      once(3.62,()=>sfx('confirm'));once(FALL,()=>{say('goreBones');say('goreBones');collapse(s,s.x,.8);});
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
  const CABLE=[[10,'#1c1408'],[7.5,'#e4a51c'],[2.4,'#ffe58a']],LIGHT=1.62,LIFT=2.62,BOOM=3.55;
  const WO=(()=>{const out=[],line=(x1,y1,x2,y2,n)=>{for(let i=0;i<n;i++){const q=i/(n-1);out.push([x1+(x2-x1)*q,y1+(y2-y1)*q]);}};
    line(-172,-62,-135,62,20);line(-135,62,-98,-18,14);line(-98,-18,-61,62,14);line(-61,62,-24,-62,20);
    for(let i=0;i<42;i++){const a=i/42*TAU;out.push([100+Math.cos(a)*64,Math.sin(a)*65]);}return out;})();
  const height=t=>t<LIFT?0:Math.min(300,(t-LIFT)**2*347);
  const fuse=(s,q)=>{const x0=s.home+s.dir*46,x1=s.x-s.dir*14;return [lerp(x0,x1,q),FLOOR+3+Math.sin(q*19)*5*(1-q)];};
  const linares={name:'FUEGO ARTIFICIAL',cues:['arcShot','arcStorm','cable','fireSuper','goreBones','superFire'],length:6.8,
    owner:t=>t<.34?1:t<1.35?(t%.3<.15?4:0):t<1.75?8:t<2.5?0:t<4.4?12:15,
    cam:(s,t)=>({zoom:track(t,[0,1.45],[1.3,1.5],[2.4,1.5],[LIFT,1.42],[BOOM,1,'in'],[5.2,1],[6.2,1.12]),x:s.x-s.dir*track(t,[0,90],[1.6,100],[2.5,40],[3.5,40],[6,60])}),
    update(s,t,{once,flow}){
      once(.05,()=>say('meleeSwing'));once(.30,()=>say('cable'));for(let i=0;i<6;i++)once(.42+i*.15,()=>{say('meleeSwing');dustBurst(s.x,FLOOR,3);if(i>2)spray(s.x,FLOOR-s.H*.5,8,-Math.PI/2,3,240);});
      once(LIGHT,()=>{say('arcShot');say('arcStorm');});
      if(within(t,LIGHT,2.4)){const [x,y]=fuse(s,clamp((t-LIGHT)/.78));flow(70,()=>burst(x,y-3,Math.random()<.5?'#ffd75c':'#fff',1));}
      once(2.40,()=>{say('fireSuper');screenShake=9;});
      if(within(t,2.4,BOOM)){screenShake=Math.max(screenShake,5);const h=height(t);flow(80,()=>smoke(s.x+rnd(-14,14),FLOOR-h+4,1,h>4?16:22,'#c9c2bb',-50,14,.7));if(h<30)flow(30,()=>dustBurst(s.x+rnd(-50,50),FLOOR,1));}
      once(LIFT,()=>{say('superFire');screenShake=16;pause(s,.05);smoke(s.x,FLOOR-6,14,34,'#c9c2bb',26,80);});
      once(BOOM,()=>{const y=FLOOR-300-s.H*.4;screenShake=30;pause(s,.12);say('superCrush');say('superFire');say('goreCrush');spray(s.x,y,320,0,TAU,980,1.2);cloud(s.x,y,34,80);splash(16,1.2);pool(s.x,150);
        for(let i=0;i<16;i++)toss('meat'+i%3,s.x,y,rnd(-520,520),rnd(-420,120),rnd(.6,1.2));});
      if(within(t,BOOM,BOOM+.5))flow(60,()=>burst(s.x+rnd(-150,150),FLOOR-360+rnd(-90,90),['#ffd75c','#ff7a2c','#fff'][Math.floor(rnd(0,3))],3));
      for(let i=0;i<13;i++)once(4.25+i*.075,()=>{const kind=['bone','boot','bone','ribs','bone','skull','bone','boot','jaw','bone','pelvis','bone','helmet'][i];toss(kind,s.x+rnd(-190,190),-40,rnd(-50,50),rnd(120,360),1.1,{bounce:.45});});
      for(const v of [4.75,5.05,5.35])once(v,()=>say('goreBones'));
      if(within(t,4.3,5.7))flow(46,()=>spray(s.x+rnd(-230,230),-30,1,Math.PI/2,.2,300,1.2));
    },
    back(s,t){
      if(within(t,2.40,3.3))edition.glow(s.x,FLOOR,130,40,'#ff8a2a');
      // The fuse: a length of the same orange cable along the floor.
      if(t>.3&&t<2.5){const burnt=clamp((t-LIGHT)/.78);ctx.lineCap='round';for(const [w,c] of [[7,'#1c1408'],[4.6,'#e4a51c'],[1.6,'#ffe58a']]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();for(let q=burnt;q<=1.001;q+=.04)ctx.lineTo(...fuse(s,q));ctx.stroke();}}
    },
    draw(s,t){
      const y=FLOOR-height(t),n=track(t,[.34,0],[1.30,8.4,'line']);
      if(t<BOOM){
        shadow(s.x,52*(1-height(t)/420),.45);
        const spin=t<.36?1:t<1.32?Math.cos((t-.36)*21):1,shiver=t>2.35?Math.sin(t*120)*2.4:0;
        if(t>2.4){for(let i=-1;i<2;i++)edition.flame(s.x+i*11,y+58,86+30*Math.random(),30,t,i+2);ctx.save();ctx.globalCompositeOperation='lighter';edition.glow(s.x,y+12,40,70,'#ff8a2a');ctx.restore();}
        if(t<.36)nervous(s,t);else{body(s,s.x+shiver,y,{pose:15,sx:Math.abs(spin)<.12?.12*Math.sign(spin||1):spin,sy:t>2.4&&t<LIFT?.95:t>=LIFT?1.05:1});coils(s.x+shiver,y,s.H,n,.10,.70,CABLE,.17);}
        if(t>=.06&&t<1.42){ // the cable still in his hands
          const at=edition.hand(s.owner);if(at){const q=clamp((t-.06)/.26),tx=lerp(at.x,s.x,q),ty=t<.36?lerp(at.y,FLOOR-s.H*.45,q):y-s.H*lerp(.10,.70,clamp(n/8.4));ctx.lineCap='round';for(const [w,c] of CABLE){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(at.x,at.y);ctx.quadraticCurveTo((at.x+tx)/2,(at.y+ty)/2+(t<.36?-40:16+Math.sin(t*40)*7),tx,ty);ctx.stroke();}edition.grip(s.owner,at,9);}}
        if(within(t,LIGHT-.12,2.42)){const [x,fy]=fuse(s,clamp((t-LIGHT)/.78));ctx.save();ctx.globalCompositeOperation='lighter';edition.glow(x,fy-2,26+8*Math.sin(t*70),24,'#ffb52e');edition.glow(x,fy-2,9,9,'#fff');ctx.restore();}
      }else{
        const q=ease(t,BOOM,.34),fall=Math.max(0,t-4.65),cx=s.x,cy=FLOOR-s.H*.4-300+20,flash=1-(t-BOOM)/.22;
        if(flash>0){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=flash;edition.glow(cx,cy,330,260,'#ffb04a');ctx.restore();}
        if(fall<1.5)WO.forEach(([px,py],i)=>{ // the initials of the company, written in the sky
          const drip=fall>0?Math.max(0,fall-hash(i)*.35):0,x=cx+px*1.35*q,y0=cy+py*1.2*q,yy=y0+drip*drip*900,l=gore.blood?1:0;if(yy>FLOOR)return;
          ctx.strokeStyle=l?RED[1]:'#ffb52e';ctx.lineCap='round';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(x,yy);ctx.lineTo(x-px*.10*(1-ease(t,BOOM+.2,.7)),yy-py*.10*(1-ease(t,BOOM+.2,.7))-drip*70);ctx.stroke();
          const r=6.4+3.2*hash(i,3);ctx.fillStyle=l?RED[2]:'#ffd75c';ctx.beginPath();ctx.arc(x,yy,r,0,TAU);ctx.fill();ctx.fillStyle='rgba(255,196,196,.55)';ctx.beginPath();ctx.arc(x-r*.3,yy-r*.35,r*.26,0,TAU);ctx.fill();
          if(drip===0){const l2=(t-BOOM)*(10+hash(i,6)*22);ctx.strokeStyle=l?RED[1]:'#ffb52e';ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(x,yy);ctx.lineTo(x,yy+r+l2);ctx.stroke();}
        });
      }
    }};

  // Gabriel --------------------------------------------------------------------
  const CUTS=[[.62,.74],[.94,.55],[1.26,.37],[1.58,.19]],SNAP=2.72,BARS=['#42caff','#ffb13d','#ff3263','#6ef29a'];
  const parts=[[.74,1],[.55,.74],[.37,.55],[.19,.37],[0,.19]];
  const gabriel={name:'RUTA CRÍTICA',cues:['goreSlice'],length:6.4,
    owner:t=>t<.3?9:t<1.95?(CUTS.some(([v])=>t>v-.14&&t<v+.12)?1:4):t<SNAP-.2?0:t<SNAP+.5?12:t<4.0?0:15,
    cam:(s,t)=>({zoom:track(t,[0,1.42],[1.6,1.5],[2.6,1.78],[SNAP+.2,1.7],[3.7,1.36],[5,1.28]),x:s.x-s.dir*track(t,[0,90],[1.6,60],[2.6,8],[3.6,50])}),
    update(s,t,{once,flow}){
      CUTS.forEach(([v,h],i)=>{once(v-.16,()=>say('meleeSwing'));once(v,()=>{const y=FLOOR-s.H*h;pause(s,.075);screenShake=9+i*2;say('goreSlice');for(const d of [-1,1])spray(s.x+d*16,y,26+i*6,d>0?-.12:Math.PI+.12,.35,620,1.05);cloud(s.x,y,3,26);s['cut'+i]=t;});});
      if(within(t,1.7,SNAP))flow(9,()=>{const h=CUTS[Math.floor(rnd(0,4))][1];spray(s.x+rnd(-16,16),FLOOR-s.H*h,2,Math.PI/2,1.6,60,.9);});
      once(1.7,()=>pool(s.x,48));
      once(SNAP,()=>{sfx('confirm');say('goreSlice');});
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
  const DRAGS=[2.35,3.15],FLICK=4.15,TOUCH=4.72,STOMP=5.38;
  function paper(x,y,w,h,q){ // rolling paper around the body, from the feet up
    const top=y-h*q;ctx.save();const g=ctx.createLinearGradient(x-w/2,0,x+w/2,0);g.addColorStop(0,'#a59f94');g.addColorStop(.22,'#f3efe6');g.addColorStop(.55,'#ffffff');g.addColorStop(.85,'#cfc9bd');g.addColorStop(1,'#8f897e');
    ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x-w/2,y);ctx.lineTo(x-w/2,top);ctx.ellipse(x,top,w/2,w*.10,0,Math.PI,0,true);ctx.lineTo(x+w/2,y);ctx.ellipse(x,y,w/2,w*.10,0,0,Math.PI);ctx.fill();
    ctx.strokeStyle='rgba(90,80,66,.35)';ctx.lineWidth=1.4;for(let i=0;i<7;i++){const yy=y-h*q*(i+.6)/7;ctx.beginPath();ctx.moveTo(x-w/2,yy+5);ctx.quadraticCurveTo(x,yy+13,x+w/2,yy-4);ctx.stroke();}
    if(gore.blood){ctx.fillStyle='rgba(150,8,16,.72)';for(let i=0;i<9;i++){const u=hash(i,8)*q,r=2+hash(i,9)*6;ctx.beginPath();ctx.ellipse(x+(hash(i,7)-.5)*w*.7,y-h*u,r*(1+hash(i)),r,0,0,TAU);ctx.fill();}}ctx.restore();
  }
  const mouth=s=>{const o=s.owner,H=bodyHeight(o);return {x:o.x+s.dir*H*.115,y:o.y-H*.845};};
  const left=t=>lerp(1,.34,ease(t,DRAGS[0],.5)*.5+ease(t,DRAGS[1],.55)*.5);
  function butt(s,x,y,angle,width,long,lit){ // filter to the left, ember to the right
    const f=workshop.frames.cigarette;if(!f||!workshop.ready())return;const h=width*f[3]/f[2],cut=.22,n=cut+(1-cut)*long;ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(s.dir,1);
    ctx.drawImage(workshop.sheet,f[0],f[1],f[2]*n,f[3],0,-h/2,width*n,h);
    if(lit){const ex=width*n,g=ctx.createLinearGradient(ex-h*.9,0,ex+h*.2,0);g.addColorStop(0,'rgba(30,20,16,0)');g.addColorStop(.35,'#2c1c16');g.addColorStop(.6,'#ff6a1a');g.addColorStop(1,'#8d8a88');ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(ex-h*.9,-h*.48,h*1.2,h*.96,h*.3);ctx.fill();ctx.globalCompositeOperation='lighter';edition.glow(ex-h*.1,0,h*(1+lit),h*(1+lit),'#ff6a1a');}
    ctx.restore();
  }
  const fernando={name:'ÚLTIMA PITADA',cues:['altFernando','fireSuper','forkliftImpact','gorePeel'],length:7.4,
    owner:t=>t<.25?1:t<1.2?4:t<1.72?12:t<FLICK-.1?0:t<FLICK+.25?1:t<4.95?0:t<STOMP-.04?10:t<STOMP+.32?8:15,
    move(s,t){const q=clamp((t-4.92)/(STOMP-4.92));owner(s,lerp(s.home,s.x-s.dir*6,q),FLOOR-(Math.sin(q*Math.PI)*150+(q>0?27*ease(t,4.92,.3):0))*(t<9e9?1:0));},
    cam:(s,t)=>({zoom:track(t,[0,1.42],[1.1,1.46],[1.9,1.95],[3.9,2],[FLICK+.2,1.4],[5.1,1.34],[STOMP,1.6,'hit'],[6.2,1.3]),x:track(t,[0,s.x-s.dir*90],[1.1,s.x-s.dir*70],[1.9,s.home+s.dir*56],[3.9,s.home+s.dir*56],[TOUCH,s.x-s.dir*50],[6,s.x-s.dir*30]),lift:track(t,[1.2,0],[1.9,26],[3.9,26],[4.4,0])}),
    update(s,t,{once,flow}){
      once(.12,()=>say('gorePeel'));once(.62,()=>say('gorePeel'));if(within(t,.35,1.1))flow(26,()=>spray(s.x+rnd(-22,22),FLOOR-rnd(20,s.H*.7),2,-Math.PI/2,3,210));
      once(1.16,()=>{say('goreCrush');screenShake=9;pause(s,.05);spray(s.x,FLOOR-s.H*.5,46,-Math.PI/2,5,430,1);pool(s.x,60);toss('boot',s.x,FLOOR-30,-180,-330);toss('boot',s.x,FLOOR-30,170,-360);});
      once(1.20,()=>say('meleeSwing'));once(1.98,()=>sfx('confirm'));once(2.06,()=>say('altFernando'));
      DRAGS.forEach(v=>{once(v,()=>say('fireSuper'));once(v+.30,()=>say('goreSplat'));});
      const m=mouth(s);
      if(within(t,2.2,FLICK)){const long=left(t),tip=m.x+s.dir*150*(.22+.78*long);flow(9,()=>spray(tip,m.y+3,1,Math.PI/2,.5,30,1));for(const v of DRAGS)if(within(t,v,v+.5)){flow(30,()=>burst(tip,m.y,'#ff7a2c',1));flow(16,()=>smoke(tip,m.y-8,1,8,'#a59fa3',46,4,.55));}}
      for(const v of DRAGS)if(within(t,v+.50,v+.74))flow(42,()=>{smoke(m.x+s.dir*rnd(16,30),m.y+2,1,9,'#d7d3da',8,3,.62,s.dir*170);});
      once(FLICK,()=>say('meleeSwing'));once(TOUCH-.32,()=>{say('forkliftImpact');screenShake=9;smoke(s.x,FLOOR-4,6,18,'#cdb894',24,60);});
      once(TOUCH,()=>{say('goreSplat');burst(s.x,FLOOR-18,'#ff7a2c',16);smoke(s.x,FLOOR-24,6,14,'#8d8a88',60,16);});
      once(STOMP,()=>{hit(s,s.x,FLOOR-20,3.2,.16);say('superCrush');spray(s.x,FLOOR-14,190,-Math.PI/2,2.6,900,1.3);for(const d of [-1,1])spray(s.x+d*60,FLOOR-10,50,d>0?-.12:Math.PI+.12,.35,900,1.1);remains(s.x,FLOOR-24,1,8);smoke(s.x,FLOOR-10,14,34,'#8d8a88',60,70);splash(14,1.2);pool(s.x,180);toss('helmet',s.x,FLOOR-40,s.dir*130,-1050,1,{bounce:.5});});
      once(5.95,()=>{const q=mouth(s);for(let i=0;i<8;i++)smoke(q.x+s.dir*(14+i*3),q.y,1,8+i,'#d7d3da',10,3,.6,s.dir*180);});
    },
    back(s,t){
      if(t>TOUCH-.62){const y=track(t,[TOUCH-.62,-260],[TOUCH-.32,0,'in']),q=t>=STOMP?.62:1;shadow(s.x,96,.5);workshop.draw('ashtray',s.x,FLOOR+16+y,196,{v:.94,sy:q});}
    },
    draw(s,t){
      const H=s.H,q=ease(t,.14,.86),w=58;
      if(t<1.20){
        shadow(s.x,52);const spin=t<.14?1:Math.cos((t-.14)*20*(1-q*.6)),hard=Math.abs(spin)<.14?.14:Math.abs(spin);
        if(t<.14)nervous(s,t);else{body(s,s.x,FLOOR,{pose:15,sx:q<1?hard*Math.sign(spin||1):1,from:q*.76,raw:false,wave:.05,phase:t*20});paper(s.x,FLOOR+2,w,H*.80,q);}
        const at=edition.hand(s.owner);if(at&&t<1.05){ctx.save();ctx.globalAlpha=clamp((1.05-t)*8);const yy=FLOOR-H*.8*q;ctx.fillStyle='rgba(250,248,240,.93)';ctx.strokeStyle='rgba(110,100,86,.6)';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(at.x,at.y-16);ctx.quadraticCurveTo((at.x+s.x)/2,at.y-46+Math.sin(t*22)*12,s.x-s.dir*20,yy-16);ctx.lineTo(s.x-s.dir*20,yy+22);ctx.quadraticCurveTo((at.x+s.x)/2,at.y+22+Math.sin(t*22)*12,at.x,at.y+18);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}
      }else if(t<1.92){ // shrinks on its way to his mouth, the head ducking inside at the last moment
        const f=(t-1.20)/.72,e=f*f*(3-2*f),m=mouth(s),k=lerp(1,.17,e),x=lerp(s.x,m.x+s.dir*74,e),y=lerp(FLOOR-H*.4,m.y,e)-Math.sin(f*Math.PI)*120,a=s.dir*(e*(TAU+Math.PI/2));
        ctx.save();ctx.translate(x,y);ctx.rotate(a);if(f<.88){ctx.scale(k,k);body(s,0,H*.4,{pose:15,from:.75,raw:false});paper(0,H*.4,w,H*.80,1);}ctx.restore();
        if(f>=.88)butt(s,m.x,m.y,0,150*ease(t,1.80,.12),1,0);
      }else if(t<FLICK){
        const m=mouth(s),glow=DRAGS.reduce((a,v)=>Math.max(a,Math.sin(clamp((t-v)/.5)*Math.PI)),0);butt(s,m.x,m.y,s.dir*(.05+.03*Math.sin(t*3)),150,left(t),t>2.12?.6+glow*1.4+.2*Math.sin(t*31):0);
        if(t<2.32){const up=ease(t,1.92,.14)*(1-ease(t,2.18,.12)),x=m.x+s.dir*150,y=m.y+34+70*(1-up);ctx.save();ctx.globalAlpha=clamp(up*3);workshop.draw('lighter',x,y,40,{flip:s.dir});if(t>1.98&&t<2.2)edition.flame(x-s.dir*5,y-20,44,15,t,1);ctx.restore();}
      }else if(t<STOMP){
        const f=clamp((t-FLICK)/(TOUCH-FLICK)),m=mouth(s),x=lerp(m.x+s.dir*20,s.x-s.dir*30,f),y=lerp(m.y,FLOOR-26,f*f)-Math.sin(f*Math.PI)*110;butt(s,x,y,s.dir*(f<1?f*15:-.35),150,left(t),1);if(f>=1){ctx.save();ctx.globalCompositeOperation='lighter';edition.glow(s.x,FLOOR-22,40,20,'#ff6a1a');ctx.restore();}
      }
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
  const matias={name:'BANQUETE',cues:['beastBurp','beastRoar','forkliftImpact','goreBones','goreCrunch','goreSlice','lizardBite'],length:7.2,
    owner:t=>t<.8?12:t<2.4?4:t<3.3?0:t<4.6?0:t<5.3?9:15,
    move(s,t){owner(s,s.home-s.dir*40*ease(t,.2,.5));},
    cam:(s,t)=>({zoom:track(t,[0,1.36],[.5,1.1],[1.3,1.24],[2.4,1.24],[3,1.02],[3.4,1.2],[4.6,1.24],[5.4,1.1],[6.6,1.1]),x:s.x+s.dir*track(t,[0,-90],[1,40],[4,60],[5.2,-20],[6.6,-20])}),
    update(s,t,{once,flow}){
      once(.08,()=>say('beastRoar'));for(const v of [.32,.50,.68,.86,1.02])once(v,()=>{screenShake=9;say('forkliftImpact');const p=beast(s,t);smoke(p.x-s.dir*40,FLOOR-4,3,24,'#cdb894',34,120);});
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

  return {angel,primitivo,peluche,tren,linares,gabriel,fernando,german,matias,dario,tools:{say,last,count,nervous,TAU}};
})();

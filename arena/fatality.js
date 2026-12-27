"use strict";
// Final stage of the 3D arena: the "¡TERMINALO!" moment and one fatality per
// fighter. Cartoon gore only: jets, bones and props. Faces are never altered.
const fatality = (() => {
  const RED=['#5c0006','#8f000b','#c20a14','#ef3038'];
  const LIST={
    angel:{name:'BOLA DE DEMOLICIÓN',length:5.4},primitivo:{name:'HECHO ALFOMBRA',length:5.7},peluche:{name:'CIMIENTO',length:5.2},
    tren:{name:'RADIOGRAFÍA',length:6.2},linares:{name:'FUEGO ARTIFICIAL',length:6},gabriel:{name:'RUTA CRÍTICA',length:5.8},
    fernando:{name:'ÚLTIMA PITADA',length:6.2},german:{name:'CLAUSURADO',length:5.2},matias:{name:'BANQUETE',length:6.4},dario:{name:'VUELO DIRECTO',length:6.4}
  };
  // The blow freezes, everything goes black, the order lands, and only then the
  // options open. LEAD is the blackout before the fatality itself.
  const FREEZE=.6,SLAM=1.45,OPEN=2.6,CHOICE=6.5,WAIT=OPEN+CHOICE,LEAD=.75;
  let blood=true;
  try{blood=localStorage.getItem('wo-blood')!=='no';}catch(_){}
  function setBlood(on){blood=on;try{localStorage.setItem('wo-blood',on?'yes':'no');}catch(_){}}
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=(t,from,length)=>smoothstep((t-from)/length);
  const rnd=(a,b)=>a+Math.random()*(b-a),hash=(i,k=1)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v);};
  const within=(t,a,b)=>t>=a&&t<b;

  // Blood, splashes and loose pieces ---------------------------------------------
  let drops=[],stains=[],pools=[],lens=[],pieces=[],mist=[];
  function reset(){drops=[];stains=[];pools=[];lens=[];pieces=[];mist=[];}
  function spray(x,y,count,angle=-Math.PI/2,spread=Math.PI,speed=420,size=1){
    if(!blood)return;
    if(mobileRendering)count*=.5;else count*=1.25;
    for(let i=0;i<count&&drops.length<620;i++){
      const a=angle+(Math.random()-.5)*spread,v=speed*(.25+Math.random()*.95);
      drops.push({x:x+rnd(-7,7),y:y+rnd(-7,7),vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:(1.1+Math.random()**2.4*4.6)*size,tone:Math.floor(Math.random()*3),floor:FLOOR+rnd(-3,24)});
    }
  }
  function cloud(x,y,count,size=40){if(blood)for(let i=0;i<count&&mist.length<70;i++)mist.push({x:x+rnd(-26,26),y:y+rnd(-34,34),vx:rnd(-150,150),vy:rnd(-130,50),r:size*rnd(.5,1.2),life:rnd(.5,1.1),max:1.1});}
  function pool(x,width,y=FLOOR+8){if(!blood)return;const old=pools.find(p=>Math.abs(p.x-x)<60);if(old)old.goal=Math.max(old.goal,width);else pools.push({x,y,w:8,goal:width});}
  function splash(count,size=1){
    if(!blood)return;
    for(let i=0;i<count&&lens.length<44;i++){
      const spots=[],edge=[],lean=Math.random()*6.28; // a splat: ragged edge, a few long spikes, loose drops
      for(let k=0;k<30;k++){const a=k/30*6.283,spike=Math.random()<.2?rnd(.45,1.15)*(.5+.5*Math.cos(a-lean)):0;edge.push(rnd(.78,1.02)+spike);}
      for(let k=0;k<9;k++){const a=lean+rnd(-1.5,1.5),d=rnd(1.2,2.9);spots.push([Math.cos(a)*d,Math.sin(a)*d,rnd(.05,.2)]);}
      lens.push({x:rnd(20,940),y:rnd(20,470),r:(8+Math.random()**2*30)*size,age:0,run:rnd(.1,1)>.45?rnd(30,130):0,spots,edge});
    }
  }
  function toss(kind,x,y,vx,vy,size=1){pieces.push({kind,x,y,vx,vy,size,turn:rnd(0,6),spin:rnd(-13,13),rest:0});}
  function remains(x,y,force=1,bones=9){
    for(let i=0;i<bones;i++)toss(blood?'bone':'rubble',x,y,rnd(-330,330)*force,rnd(-760,-260)*force,rnd(.7,1.2));
    toss('boot',x,y,rnd(-260,-90)*force,rnd(-620,-380)*force);toss('boot',x,y,rnd(90,260)*force,rnd(-620,-380)*force);
  }
  function step(dt){
    for(let i=drops.length-1;i>=0;i--){
      const p=drops[i];p.vy+=1250*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-dt*.7;
      const floor=p.floor;
      if(p.y>=floor&&p.vy>0){drops.splice(i,1);if(stains.length<190&&p.r>1.7)stains.push({x:p.x,y:floor,w:p.r*rnd(1.4,3.4),tone:p.tone});}
    }
    for(const p of pools)p.w+=(p.goal-p.w)*(1-Math.exp(-2.1*dt));
    for(let i=mist.length-1;i>=0;i--){const m=mist[i];m.life-=dt;if(m.life<=0){mist.splice(i,1);continue;}m.x+=m.vx*dt;m.y+=m.vy*dt;m.vx*=1-dt*2;m.vy*=1-dt*2;m.r+=dt*30;}
    for(const l of lens)l.age+=dt;
    for(const p of pieces){
      if(p.rest>2)continue;
      p.vy+=1300*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.turn+=p.spin*dt;
      if(p.y>=FLOOR-3&&p.vy>0){p.y=FLOOR-3;p.rest++;p.vy*=-.32;p.vx*=.5;p.spin*=.4;if(p.rest>2){p.vx=p.vy=0;}if(blood&&p.kind==='bone')spray(p.x,FLOOR-4,3,-Math.PI/2,2.4,150,.6);}
    }
  }
  function drop(x,y,r,vx,vy,tone){
    const v=Math.hypot(vx,vy),l=Math.min(3,1+v/330);
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(vy,vx));
    ctx.fillStyle=RED[tone];ctx.beginPath();ctx.ellipse(-r*(l-1)*.5,0,r*l,r*.86,0,0,6.29);ctx.fill();
    if(r>3.4){ctx.fillStyle='rgba(255,180,180,.5)';ctx.beginPath();ctx.ellipse(r*.25,-r*.32,r*.38,r*.17,0,0,6.29);ctx.fill();}
    ctx.restore();
  }
  function drawFloor(){
    for(const p of pools){
      const w=p.w,h=w*.17;ctx.fillStyle='#3d0004';ctx.beginPath();ctx.ellipse(p.x,p.y+2,w+3,h+3,0,0,6.29);ctx.fill();
      const g=ctx.createLinearGradient(0,p.y-h,0,p.y+h);g.addColorStop(0,'#c20a14');g.addColorStop(.5,'#8a000a');g.addColorStop(1,'#5a0005');ctx.fillStyle=g;
      ctx.beginPath();for(let i=0;i<=22;i++){const a=i/22*6.2832,k=1+.09*Math.sin(a*3+p.x)+.05*Math.sin(a*7+p.x*2);ctx.lineTo(p.x+Math.cos(a)*w*k,p.y+Math.sin(a)*h*k);}ctx.fill();
      ctx.fillStyle='rgba(255,190,190,.42)';ctx.beginPath();ctx.ellipse(p.x-w*.28,p.y-h*.42,w*.36,h*.13,-.05,0,6.29);ctx.fill();
    }
    for(const s of stains){ctx.fillStyle=RED[s.tone];ctx.beginPath();ctx.ellipse(s.x,s.y,s.w,s.w*.28,0,0,6.29);ctx.fill();}
  }
  function drawDrops(){
    for(const m of mist){ctx.globalAlpha=clamp(m.life/m.max)*.62;edition.glow(m.x,m.y,m.r,m.r,'#b0060f');}
    ctx.globalAlpha=1;for(const p of drops)drop(p.x,p.y,p.r,p.vx,p.vy,p.tone);
  }

  // Loose props ------------------------------------------------------------------
  function bone(l=30,w=5){
    ctx.fillStyle='#efe4cc';ctx.strokeStyle='#5d4a3a';ctx.lineWidth=1.6;
    ctx.beginPath();for(const s of [-1,1]){ctx.moveTo(s*l/2+w*.8,-w*.5);ctx.arc(s*l/2,-w*.55,w*.85,0,6.29);ctx.moveTo(s*l/2+w*.8,w*.5);ctx.arc(s*l/2,w*.55,w*.85,0,6.29);}ctx.fill();ctx.stroke();
    ctx.fillRect(-l/2,-w/2,l,w);ctx.beginPath();ctx.moveTo(-l/2+w,-w/2);ctx.lineTo(l/2-w,-w/2);ctx.moveTo(-l/2+w,w/2);ctx.lineTo(l/2-w,w/2);ctx.stroke();
  }
  function skull(r=17,jaw=0){
    ctx.fillStyle='#f3e9d2';ctx.strokeStyle='#4f3e30';ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(0,-r*.25,r,2.6,.55);ctx.lineTo(r*.62,r*.72);ctx.lineTo(-r*.62,r*.72);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillRect(-r*.5,r*(.78+jaw),r,r*.34);ctx.strokeRect(-r*.5,r*(.78+jaw),r,r*.34);
    ctx.fillStyle='#1d1112';for(const s of [-1,1]){ctx.beginPath();ctx.ellipse(s*r*.4,-r*.12,r*.27,r*.31,0,0,6.29);ctx.fill();}
    ctx.beginPath();ctx.moveTo(0,r*.12);ctx.lineTo(-r*.13,r*.4);ctx.lineTo(r*.13,r*.4);ctx.fill();
    ctx.lineWidth=1.2;ctx.beginPath();for(let i=-2;i<=2;i++){ctx.moveTo(i*r*.2,r*.55);ctx.lineTo(i*r*.2,r*(1.05+jaw));}ctx.stroke();
  }
  // The victim's own headgear is not redrawn: a site helmet stands for them.
  const helmet=(x,y,w=46,turn=0,d=1)=>edition.prop('helmet',x,y,w,turn,d,1,.5);
  function drawPiece(p){
    ctx.save();ctx.translate(p.x,p.y-5*p.size);ctx.rotate(p.turn);ctx.scale(p.size,p.size);
    if(p.kind==='bone')bone(30,5);
    else if(p.kind==='skull')skull(17);
    else if(p.kind==='helmet')edition.prop('helmet',0,-8,48,0,1,1,.5);
    else if(p.kind==='boot'){ctx.fillStyle='#6b4a2c';ctx.strokeStyle='#21150c';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-9,-17);ctx.lineTo(5,-17);ctx.lineTo(6,-4);ctx.quadraticCurveTo(20,-3,20,6);ctx.lineTo(-10,6);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#21150c';ctx.fillRect(-11,5,32,4);if(blood){ctx.fillStyle=RED[2];ctx.beginPath();ctx.ellipse(-2,-17,7,3,0,0,6.29);ctx.fill();}}
    else{ctx.fillStyle=p.kind==='ash'?'#77716d':'#a1a7a2';ctx.strokeStyle='#3e4340';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-14,-8);ctx.lineTo(4,-15);ctx.lineTo(16,-2);ctx.lineTo(8,12);ctx.lineTo(-11,9);ctx.closePath();ctx.fill();ctx.stroke();if(blood&&p.kind!=='ash'){ctx.fillStyle=RED[1];ctx.beginPath();ctx.ellipse(1,0,7,4,.5,0,6.29);ctx.fill();}}
    ctx.restore();
  }

  // The victim's sprite, placed by the feet. `from` and `to` cut it by height.
  function body(s,x,y,{turn=0,sx=1,sy=1,from=0,to=1,shade=null,alpha=1,centre=false,flash=0}={}){
    const t=s.target,H=s.H;ctx.save();ctx.translate(x,y);ctx.rotate(turn);ctx.scale(sx,sy);if(centre)ctx.translate(0,H*(from+to)/2);
    if(from>0||to<1){ctx.beginPath();ctx.rect(-H,-H*to-(to>=1?40:0),H*2,H*(to-from)+(to>=1?40:0)+(from<=0?20:0));ctx.clip();}
    drawSpriteFrame({kind:t.kind,x:0,y:0,facing:t.facing,pose:3,fromPose:3,mix:1,shade,flash,motion:{dx:0,dy:0,rotation:0,scaleX:1,scaleY:1}},alpha,false,t);
    if(blood)for(const cut of [from,to])if(cut>0&&cut<1){ctx.fillStyle=RED[2];ctx.beginPath();ctx.ellipse(0,-H*cut,H*.13,H*.028,0,0,6.29);ctx.fill();ctx.fillStyle='#f0dcc0';ctx.beginPath();ctx.ellipse(0,-H*cut,H*.03,H*.014,0,0,6.29);ctx.fill();}
    ctx.restore();
  }
  const hit=(s,x,y,power)=>{screenShake=Math.max(screenShake,10+power*9);startCombatSound(power>1?'goreCrush':'goreSplat');dustBurst(x,FLOOR,14);spray(x,y,40+power*55,-Math.PI/2,2.7,330+power*170,.9+power*.25);cloud(x,y,4+power*4,30+power*10);pool(x,60+power*34);if(power>=1)splash(power*3);};
  const shadow=(x,w,a=.42)=>{ctx.fillStyle='rgba(0,0,0,'+a+')';ctx.beginPath();ctx.ellipse(x,FLOOR+4,w,w*.13,0,0,6.29);ctx.fill();};

  // Scenes: update runs on the simulation clock, draw is a function of it ----------
  const SLAMS=[1.15,1.75,2.4],FALLS=[.62,1.02,1.42],SQUEEZE=[1.35,1.75,2.15],CUTS=[[.62,.76],[.95,.56],[1.28,.38],[1.61,.19]],HAMMER=[.85,1.28,1.71,2.14,2.65];
  const swing=t=>{ // position of the body hanging from the crane
    const k=SLAMS.findIndex(v=>t<v);if(k<0)return {x:0,h:0,a:0};
    const start=k?SLAMS[k-1]:.52,q=clamp((t-start)/(SLAMS[k]-start));
    return {x:Math.sin(q*Math.PI)*(k%2?-1:1)*120,h:Math.sin(Math.PI*q**.72)*(150+k*42),a:Math.sin(q*Math.PI)*(k%2?1:-1)*.9};
  };
  const WO=(()=>{const out=[],line=(x1,y1,x2,y2,n)=>{for(let i=0;i<n;i++){const q=i/(n-1);out.push([x1+(x2-x1)*q,y1+(y2-y1)*q]);}};
    line(-165,-62,-128,62,15);line(-128,62,-92,-18,11);line(-92,-18,-56,62,11);line(-56,62,-19,-62,15);
    for(let i=0;i<34;i++){const a=i/34*6.2832;out.push([98+Math.cos(a)*62,Math.sin(a)*64]);}return out;})();
  const JOINTS=[ // skeleton pieces: centre x, height, length, angle (fractions of H)
    [-.10,.14,.27,1.42],[.10,.14,.27,1.72],[-.085,.37,.24,1.50],[.085,.37,.24,1.64],[-.19,.62,.20,1.85],[.19,.62,.20,1.29],[-.24,.44,.19,1.65],[.24,.44,.19,1.49]];
  function skeleton(s,x,y,t,wave=0,glow=false){
    const H=s.H;ctx.save();ctx.translate(x,y);
    if(glow){ctx.globalCompositeOperation='lighter';edition.glow(0,-H*.5,H*.42,H*.62,'#56b6ff');ctx.globalCompositeOperation='source-over';}
    JOINTS.forEach(([bx,by,l,a],i)=>{
      ctx.save();
      if(wave&&(i===5||i===7)){const lift=wave,sway=Math.sin(t*13)*.35;if(i===5){ctx.translate(.19*H,-.74*H);ctx.rotate(-lift*.7);ctx.translate(l*H/2*lift,0);ctx.rotate(a*(1-lift));}else{ctx.translate((.24+.13*lift)*H,-lerp(.44,.98,lift)*H);ctx.rotate(lerp(a,-1.45+sway,lift));}}
      else{ctx.translate(bx*H,-by*H);ctx.rotate(a);}
      bone(l*H,H*.030);ctx.restore();
    });
    ctx.strokeStyle='#efe4cc';ctx.lineCap='round';ctx.lineWidth=H*.034;ctx.beginPath();ctx.moveTo(0,-.49*H);ctx.lineTo(0,-.82*H);ctx.stroke();
    ctx.lineWidth=H*.021;for(let i=0;i<5;i++){const ry=-(.60+i*.042)*H,w=(.10+.022*Math.sin(i+1))*H;ctx.beginPath();ctx.ellipse(0,ry,w,H*.022,0,.3,2.84);ctx.stroke();}
    ctx.lineWidth=H*.04;ctx.beginPath();ctx.moveTo(-.09*H,-.50*H);ctx.quadraticCurveTo(0,-.45*H,.09*H,-.50*H);ctx.stroke();
    ctx.lineWidth=H*.024;ctx.beginPath();ctx.moveTo(-.19*H,-.73*H);ctx.lineTo(.19*H,-.73*H);ctx.stroke();
    ctx.translate(0,-.89*H);ctx.rotate(Math.sin(t*9)*.08*(wave?1:.3));skull(H*.085,wave?.12+.1*Math.sin(t*19):0);helmet(0,-H*.085,H*.25);ctx.restore();
  }
  function rope(x,y1,y2){ctx.strokeStyle='#26303c';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(x,y1);ctx.lineTo(x,y2);ctx.stroke();ctx.strokeStyle='#dce8f3';ctx.lineWidth=2;ctx.stroke();}
  const SCENES={
    angel:{
      owner:t=>t<.5?12:t<2.5?(SLAMS.some(v=>t>v-.2&&t<v+.12)?1:12):t<4?4:15,
      update(s,t,once){
        once(.35,()=>startCombatSound('hookSuper'));
        SLAMS.forEach((at,i)=>once(at,()=>{hit(s,s.x,FLOOR-24,i+.6);debrisBurst(s.x,FLOOR,12+i*8);addScar(s.x);if(i===2){splash(9,1.2);superShow.blast(s.x,FLOOR-20,'concrete',.7);remains(s.x,FLOOR-20,.8,5);}}));
        if(within(t,2.6,4.5)&&blood&&Math.random()<.9)spray(s.x,FLOOR,7,-Math.PI/2,.34,820*(1-(t-2.6)/2.6),1.25);
        once(3.1,()=>toss('helmet',s.x,FLOOR-10,s.dir*70,-880));
      },
      back(s,t){if(t>2.4){ctx.save();ctx.translate(s.x,FLOOR+7);ctx.fillStyle='#5a4c42';ctx.beginPath();ctx.ellipse(0,0,s.H*.62,s.H*.12,0,0,6.29);ctx.fill();ctx.restore();ctx.save();ctx.translate(s.x-s.H*.42,FLOOR+9);ctx.scale(1,.24);ctx.rotate(Math.PI/2);body(s,0,0,{shade:'#070304'});body(s,0,0,{shade:'#070304'});ctx.restore();}},
      draw(s,t){
        const p=swing(t),y=t<.52?FLOOR:FLOOR-p.h,x=s.x+p.x;
        if(t<2.4){shadow(x,52);body(s,x,y,{turn:p.a});}
        const top=t<2.4?y-s.H*Math.cos(p.a)*.9+8:lerp(FLOOR-s.H,-260,ease(t,2.5,.6)),hx=t<2.4?x+Math.sin(p.a)*s.H*.86:s.x,hy=t<.52?lerp(-80,FLOOR-s.H*.88,ease(t,.05,.42)):top;
        if(hy>-200){rope(hx,-500,hy-50);edition.prop('hook',hx,hy+4,60,p.a*.4);}
      }},
    primitivo:{
      owner:t=>t<.55?12:t<1.9?4:t<2.8?12:t<4.1?8:15,
      update(s,t,once){
        FALLS.forEach((at,i)=>once(at,()=>{hit(s,s.x,FLOOR-20,.8+i*.6);startCombatSound('superCrush');for(const d of [-1,1])spray(s.x+d*120,FLOOR-14,50+i*25,d>0?-.32:Math.PI+.32,.5,760,1.2);if(i===2){splash(14,1.3);pool(s.x,170);}}));
        if(within(t,2.0,2.9)&&Math.random()<.6)spray(s.x+rnd(-110,110),FLOOR-70-(t-2)*260,3,Math.PI/2,.3,90,1.1);
        once(2.05,()=>startCombatSound('containerSuper'));once(3.0,()=>startCombatSound('gorePeel'));
        if(t>3&&Math.random()<.4)spray(rollAt(s,t).x,rollAt(s,t).y+16,1,Math.PI/2,.4,60,1);
      },
      draw(s,t){
        const flat=FALLS.filter(v=>t>=v).length,H=s.H;
        if(t<.62){shadow(s.x,60+60*t);body(s,s.x,FLOOR,{turn:Math.sin(t*20)*.05});}
        else if(t<3)sheet(s,s.x-H*.5,H,0);
        else{
          const q=ease(t,3.0,.85),r=9+15*Math.sqrt(q),p=rollAt(s,t);
          if(q<1)sheet(s,s.x-H*.5,H,q);
          roll(p.x,p.y-r,r,H*.62,t);
        }
        FALLS.forEach((at,i)=>{const drop=t<at?lerp(-420,FLOOR+3-i*92,clamp((t-at+.34)/.34)**2):FLOOR+3-i*92,up=t>2.05?ease(t,2.05+(2-i)*.06,.75)*760:0,y=drop-up;if(t>at-.34&&y>-330)edition.prop('container',s.x+(i-1)*7,y,250,t>at&&t<at+.12?Math.sin(t*90)*.02:0,s.dir);});
      }},
    peluche:{
      owner:t=>t<.5?9:t<2.45?4:t<2.95?6+Math.floor(t*14)%2:t<3.15?1:t<3.7?0:15,
      move(s,t){s.owner.x=lerp(s.home,s.x-s.dir*(s.H*.32+34),clamp((t-2.45)/.5)**1.5);},
      update(s,t,once){
        once(.25,()=>startCombatSound('concreteSuper'));once(.72,()=>{screenShake=9;startCombatSound('concreteImpact');dustBurst(s.x,FLOOR,18);});
        SQUEEZE.forEach((at,i)=>once(at,()=>{screenShake=8+i*4;startCombatSound(i>1?'goreCrush':'goreSplat');pool(s.x,60+i*32);splash(i*2);}));
        SQUEEZE.forEach((at,i)=>{if(within(t,at,at+.34))for(let k=0;k<=i+1;k++){const side=k%2?-1:1;spray(s.x+side*44,FLOOR-s.H*(.22+k*.21),6,side>0?-.15:Math.PI+.15,.22,620,1);}});
        once(2.97,()=>{hit(s,s.x,FLOOR-s.H*.5,3);superShow.blast(s.x,FLOOR-s.H*.45,'concrete',1);startCombatSound('superCrush');for(let i=0;i<16;i++)toss('rubble',s.x+rnd(-30,30),FLOOR-rnd(10,s.H),s.dir*rnd(-120,520),rnd(-720,-120),rnd(.7,1.7));remains(s.x,FLOOR-s.H*.5,1.1);toss('skull',s.x,FLOOR-s.H*.8,s.dir*120,-640);toss('helmet',s.x,FLOOR-s.H,s.dir*230,-820);splash(14,1.3);pool(s.x,150);});
      },
      draw(s,t){
        if(t>=2.97)return;
        const n=SQUEEZE.filter(v=>t>=v).length,last=SQUEEZE[n-1]??-9,pulse=Math.sin(clamp((t-last)/.22)*Math.PI),k=1-n*.10-pulse*.05,q=ease(t,.38,.42),H=s.H,w=H*.68*k,h=(H*.92)*q*(1-n*.05);
        shadow(s.x,w*.7);if(q<1)body(s,s.x,FLOOR,{turn:Math.sin(t*30)*.04});
        if(t<.8)edition.prop('concreteHose',s.x-62,lerp(-90,120,ease(t,0,.3))-ease(t,.62,.2)*300,190);
        if(q<=0)return;
        ctx.save();ctx.translate(s.x+(t<last+.2?Math.sin(t*95)*3:0),FLOOR+4);
        const g=ctx.createLinearGradient(-w/2,0,w/2,0);g.addColorStop(0,'#c8cdc7');g.addColorStop(.55,'#a2a9a3');g.addColorStop(1,'#7c8480');ctx.fillStyle=g;ctx.strokeStyle='#474d4a';ctx.lineWidth=3;ctx.fillRect(-w/2,-h,w,h);ctx.strokeRect(-w/2,-h,w,h);
        ctx.fillStyle='#dde1db';ctx.beginPath();ctx.moveTo(-w/2,-h);ctx.lineTo(-w/2+18,-h-14);ctx.lineTo(w/2+18,-h-14);ctx.lineTo(w/2,-h);ctx.fill();ctx.stroke();
        ctx.fillStyle='#666e6a';ctx.beginPath();ctx.moveTo(w/2,-h);ctx.lineTo(w/2+18,-h-14);ctx.lineTo(w/2+18,-14);ctx.lineTo(w/2,0);ctx.fill();ctx.stroke();
        ctx.fillStyle='rgba(60,66,63,.35)';for(let i=0;i<26;i++)ctx.fillRect(-w/2+hash(i)*w*.95,-h*hash(i,2),3+i%4,2+i%3);
        for(let i=0;i<n*3;i++){ctx.strokeStyle=blood?RED[i%2+1]:'#3b413e';ctx.lineWidth=2+n;let cx=(hash(i,4)-.5)*w*.3,cy=-h*(.15+hash(i,5)*.75);ctx.beginPath();ctx.moveTo(cx,cy);for(let j=0;j<5;j++){cx+=(i%2?1:-1)*w*.11;cy+=(hash(i*7+j)-.4)*24;ctx.lineTo(clamp(cx,-w/2,w/2),cy);}ctx.stroke();if(blood){ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(cx*.6,cy);ctx.lineTo(cx*.6,Math.min(0,cy+(t-last)*70));ctx.stroke();}}
        ctx.restore();helmet(s.x,FLOOR-h-14,54,Math.sin(t*22)*.08*(n?1:0));
      }},
    tren:{
      owner:t=>t<.35?9:t<2.2?12:t<2.9?4:15,
      update(s,t,once){
        for(let i=0;i<10;i++)once(.40+i*.17,()=>{screenShake=8+i;startCombatSound(i%3?'arcShot':'superThunder');s.strike=t;if(i>4){spray(s.x,FLOOR-s.H*.6,14,-Math.PI/2,5,320);pool(s.x,40+i*6);}});
        once(2.25,()=>{hit(s,s.x,FLOOR-s.H*.55,3);cloud(s.x,FLOOR-s.H*.5,34,62);spray(s.x,FLOOR-s.H*.55,190,0,6.3,660,1.25);superShow.blast(s.x,FLOOR-s.H*.5,'thunder',.75);startCombatSound('superThunder');splash(18,1.3);pool(s.x,150);});
        once(3.0,()=>sfx('confirm'));
        once(4.35,()=>{startCombatSound('goreBones');JOINTS.forEach(([x,y])=>toss('bone',s.x+x*s.H,FLOOR-y*s.H,rnd(-70,70),rnd(-160,40),s.H/190));for(let i=0;i<6;i++)toss('bone',s.x+rnd(-14,14),FLOOR-s.H*(.5+i*.05),rnd(-90,90),rnd(-120,60),.7);toss('skull',s.x,FLOOR-s.H*.88,s.dir*24,-190,1);toss('helmet',s.x,FLOOR-s.H,-s.dir*60,-300,1);});
      },
      back(s,t){if(t<2.3)electricity.floor(s.x,.8,220);},
      draw(s,t){
        const x=s.x+(within(t,.4,2.25)?Math.sin(t*110)*5:0),since=t-(s.strike??-9);
        if(t<2.25){shadow(x,50);const ray=since<.075||within(since,.10,.13);if(ray&&t>.4){body(s,x,FLOOR,{shade:'#071126'});skeleton(s,x,FLOOR,t,0,true);}else body(s,x,FLOOR,{turn:Math.sin(t*50)*.05});if(t>.4)electricity.coat(x,FLOOR,s.H,s.H*.2,t);if(since<.13)for(let i=0;i<2;i++)drawElectricArc(x+(hash(Math.round(t*6)+i)-.5)*420,-160,x,FLOOR-s.H*.8,t,14,i);}
        else if(t<4.35){shadow(s.x,46);const wave=ease(t,2.95,.25)*(1-ease(t,3.85,.2));skeleton(s,s.x,FLOOR,t,wave);if(within(t,3.05,3.9)){ctx.save();ctx.font='400 25px "KP Display", Impact, sans-serif';ctx.textAlign='center';ctx.lineWidth=6;ctx.strokeStyle='#0a0d18';ctx.fillStyle='#fff';ctx.strokeText('¡CHAU!',s.x+s.dir*92,FLOOR-s.H-8);ctx.fillText('¡CHAU!',s.x+s.dir*92,FLOOR-s.H-8);ctx.restore();}}
      }},
    linares:{
      owner:t=>t<1.1?4:t<1.45?8:t<2.1?12:15,
      update(s,t,once){
        once(.2,()=>startCombatSound('cable'));once(1.2,()=>{startCombatSound('arcStorm');screenShake=6;});once(1.62,()=>{startCombatSound('altFernando');startCombatSound('superFire');screenShake=15;dustBurst(s.x,FLOOR,26);superShow.blast(s.x,FLOOR-12,'fire',.5);});
        once(2.55,()=>{s.boom=true;screenShake=22;startCombatSound('superFire');startCombatSound('goreCrush');superShow.blast(s.x,200,'alarm',.95);cloud(s.x,200,26,56);if(!blood)return;});
        [2.9,3.2].forEach((at,i)=>once(at,()=>{superShow.blast(s.x+(i?210:-210),170,i?'tech':'thunder',.45);startCombatSound('powerHit');}));
        once(3.75,()=>{startCombatSound('goreSplat');if(blood)for(const [px,py] of WO)spray(s.x+px,200+py,5,Math.PI/2,4,90,1.2);splash(12,1.2);pool(s.x,150);remains(s.x,200,.55,11);toss('helmet',s.x,180,30,-220);toss('skull',s.x,190,-60,-260);});
      },
      draw(s,t){
        const rise=t>1.62?920*(t-1.62)**2:0,y=FLOOR-rise,H=s.H;
        if(t<2.5&&y>-H-200){
          if(!rise)shadow(s.x,48);body(s,s.x,y,{turn:(t>1.2?Math.sin(t*70)*.03:0)+rise*.0002});
          const turns=clamp((t-.25)/.85)*9;ctx.lineCap='round';
          for(const [w,c] of [[11,'#0b1119'],[7,'#37475c'],[2,'#b7cadc']]){ctx.strokeStyle=c;ctx.lineWidth=w;for(let i=0;i<turns;i++){const cy=y-H*(.10+i*.085);ctx.beginPath();ctx.ellipse(s.x,cy,H*.23,H*.045,-.12,-.2,3.34);ctx.stroke();}}
          if(t<1.62){const hx=s.owner.x+s.dir*52;ctx.strokeStyle='#26323f';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(hx,FLOOR-112);ctx.quadraticCurveTo((hx+s.x)/2,FLOOR-40+Math.sin(t*16)*20,s.x-s.dir*H*.2,FLOOR-H*.12);ctx.stroke();}
          if(t>1.2)electricity.coat(s.x,y,H,H*.24,t);
          if(rise)for(let i=0;i<4;i++)edition.flame(s.x+(i-1.5)*13,y+110,150,40,t,i);
        }
        if(s.boom&&blood){ // drops hold the letters for a moment, then rain
          const q=clamp((t-2.55)/.35),out=1-(1-q)**3;if(t<3.8)for(let i=0;i<WO.length;i++){const [px,py]=WO[i],x=s.x+px*out,py2=200+py*out+Math.sin(t*9+i)*1.5;ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.55;edition.glow(x,py2,19,19,'#ff2a30');ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;drop(x,py2,7+hash(i)*3,0,40,2);}
        }
      }},
    gabriel:{
      owner:t=>t<.4?9:t<1.9?(CUTS.some(([v])=>t>v-.1&&t<v+.12)?1:4):t<3.7?4:t<4.05?12:15,
      update(s,t,once){
        CUTS.forEach(([at,h],i)=>once(at,()=>{s.flash=t;screenShake=9;startCombatSound('goreSlice');const y=FLOOR-s.H*h;for(const d of [-1,1])spray(s.x+d*18,y,34,d>0?-.12:Math.PI+.12,.34,680,1);pool(s.x,50+i*22);splash(i);}));
        [2.3,2.62,2.94,3.26].forEach((at,i)=>once(at,()=>{startCombatSound('goreSplat');spray(s.x,FLOOR-s.H*CUTS[i][1],46,-Math.PI/2,1.1,520,1.1);}));
        if(within(t,2.3,3.9)&&Math.random()<.7)spray(s.x,FLOOR-s.H*.19,3,-Math.PI/2,.5,430,1);
        once(4.05,()=>{screenShake=20;startCombatSound('superCrush');splash(8,1.2);pool(s.x,150);});
      },
      draw(s,t){
        const marks=[1,...CUTS.map(c=>c[1]),0],done=CUTS.filter(c=>t>=c[0]).length;shadow(s.x,54);
        for(let i=marks.length-2;i>=0;i--){
          // Uncut slices stay joined until their beam has gone through.
          const to=marks[i],from=marks[i+1],fall=2.3+i*.32,side=i%2?-1:1,slip=done>i&&i<4?side*2.5:0;
          if(i===4||t<fall){body(s,s.x+(i<4?slip:0),FLOOR,{from,to});continue;}
          const q=t-fall,len=Math.min(1,q/.55),gx=s.x+side*(52+i*17)*len,gy=lerp(FLOOR-s.H*(from+to)/2,FLOOR-12,clamp(q/.55)**2)-Math.sin(len*Math.PI)*14;
          body(s,gx,gy,{from,to,centre:true,turn:side*len*(1.1+i*.16)});
        }
        CUTS.forEach(([at,h],i)=>{const q=(t-at+.16)/.38;if(q<0||q>1)return;const y=FLOOR-s.H*h,x=s.x+s.dir*lerp(-760,860,q);ctx.save();ctx.translate(x,y);const w=300;ctx.globalAlpha=.3;ctx.fillStyle=GANTT_HITS[i].color;ctx.fillRect(-w*1.6,-5,w*3.2,10);ctx.globalAlpha=1;ctx.fillStyle='#0b1226';ctx.fillRect(-w/2-3,-13,w+6,26);ctx.fillStyle=GANTT_HITS[i].color;ctx.fillRect(-w/2,-10,w,20);ctx.fillStyle='#fff';ctx.fillRect(-w/2,-10,w,5);ctx.beginPath();ctx.moveTo(s.dir*w/2,-13);ctx.lineTo(s.dir*(w/2+36),0);ctx.lineTo(s.dir*w/2,13);ctx.fill();ctx.restore();});
        if(t>3.85){const q=clamp((t-3.85)/.2),k=lerp(3.4,1,q);ctx.save();ctx.translate(s.x,FLOOR-s.H*.62);ctx.rotate(-.16);ctx.scale(k,k);ctx.globalAlpha=q;ctx.strokeStyle='#e01525';ctx.fillStyle='rgba(255,246,236,.93)';ctx.lineWidth=8;ctx.fillRect(-172,-40,344,80);ctx.strokeRect(-166,-34,332,68);ctx.fillStyle='#e01525';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='400 41px "KP Display", Impact, sans-serif';ctx.fillText('TAREA ELIMINADA',0,3);ctx.restore();}
      }},
    fernando:{
      owner:t=>t<1.2?4:t<1.9?12:t<3.5?9:t<4.15?1:15,
      update(s,t,once){
        once(.35,()=>startCombatSound('gorePeel'));once(1.0,()=>{startCombatSound('goreCrush');spray(s.x,FLOOR-s.H*.5,60,0,6.3,420);pool(s.x,70);screenShake=10;});
        once(2.0,()=>startCombatSound('altFernando'));once(2.3,()=>startCombatSound('fireSuper'));
        const m=mouth(s);
        if(within(t,2.1,3.45)){if(Math.random()<.75)spray(m.x+s.dir*cigar(t),m.y+8,2,Math.PI/2,.8,70,1);if(Math.random()<.5)cloud(m.x+s.dir*(cigar(t)+8),m.y-16,1,20);}
        if(within(t,3.4,4.4)&&Math.random()<.6)smokeBurst(m.x+s.dir*30,m.y,1);
        once(3.95,()=>{hit(s,s.x,FLOOR-34,2.4);spray(s.x,FLOOR-30,120,-Math.PI/2,1.5,680,1.25);for(let i=0;i<9;i++)toss('ash',s.x,FLOOR-30,rnd(-260,260),rnd(-520,-200),rnd(.3,.6));remains(s.x,FLOOR-30,.8,6);toss('helmet',s.x,FLOOR-40,s.dir*90,-700);splash(13,1.2);});
        [4.25,4.5].forEach(at=>once(at,()=>{startCombatSound('goreSplat');screenShake=9;spray(s.x,FLOOR-30,40,-Math.PI/2,1.6,430);pool(s.x,175);}));
      },
      draw(s,t){
        const m=mouth(s);
        if(t<1.05){ // paper closes around the body while it spins
          const q=ease(t,.25,.7),spin=Math.cos(t*26*q);shadow(s.x,50);body(s,s.x,FLOOR,{sx:(q>.05?spin*(1-q*.55):1)||.05});
          ctx.save();ctx.translate(s.x,FLOOR);const w=lerp(150,46,q),h=s.H*q;ctx.fillStyle='rgba(248,242,226,'+.95*q+')';ctx.strokeStyle='#8e8066';ctx.lineWidth=2;ctx.fillRect(-w/2,-h,w,h);ctx.strokeRect(-w/2,-h,w,h);ctx.fillStyle='rgba(120,100,70,.3)';for(let i=0;i<5;i++)ctx.fillRect(-w/2+((i*31+t*420)%w),-h,2,h);ctx.restore();
        }else if(t<3.95){
          const l=t<2.05?190:cigar(t),go=ease(t,1.15,.6),down=clamp((t-3.5)/.42);
          let x=lerp(s.x,m.x,go),y=lerp(FLOOR-s.H*.5,m.y,go)-Math.sin(go*Math.PI)*70,a=lerp(-Math.PI/2,-.06*s.dir,go);
          if(down){x=lerp(m.x,s.x,down);y=lerp(m.y,FLOOR-36,down**1.6)-Math.sin(down*Math.PI)*110;a=s.dir*down*8;}
          ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(s.dir,1);const from=go<1||down?-l/2:0,h=lerp(46,34,go);
          ctx.strokeStyle='#54412c';ctx.lineWidth=2.5;ctx.fillStyle='#d38d3f';ctx.fillRect(from,-h/2,46,h);ctx.strokeRect(from,-h/2,46,h);ctx.fillStyle='#f7f1e2';ctx.fillRect(from+46,-h/2,Math.max(4,l-46),h);ctx.strokeRect(from+46,-h/2,Math.max(4,l-46),h);
          ctx.fillStyle='rgba(110,90,60,.24)';ctx.fillRect(from,h*.18,l,h*.32);if(blood){ctx.fillStyle=RED[2];for(let i=0;i<5;i++)if(46+i*27<l){ctx.beginPath();ctx.ellipse(from+58+i*27,(hash(i)-.5)*h*.5,8+hash(i,2)*9,5,0,0,6.29);ctx.fill();}}
          if(t<2.05)edition.prop('helmet',from+l+8,-3,44,Math.PI/2,1,1,.5);
          else{ctx.fillStyle='#6e6a68';ctx.fillRect(from+l,-h/2+2,13,h-4);ctx.fillStyle='#ff6a1c';ctx.fillRect(from+l-4,-h/2+1,7,h-2);ctx.globalCompositeOperation='lighter';edition.glow(from+l+4,0,44+Math.sin(t*22)*8,40,'#ff5a12');}
          ctx.restore();
        }
        if(t>2.6)tray(s,ease(t,2.6,.4),t);
        if(t>3.95){ctx.save();ctx.translate(s.x+6,FLOOR-40);ctx.rotate(.5);ctx.fillStyle='#d38d3f';ctx.strokeStyle='#54412c';ctx.lineWidth=2.5;ctx.fillRect(-13,-24,30,32);ctx.strokeRect(-13,-24,30,32);ctx.fillStyle='#403b3a';ctx.fillRect(-13,6,30,9);ctx.restore();}
      }},
    german:{
      owner:t=>t<2.8?(HAMMER.some(v=>t>v-.09&&t<v+.14)?1:12):t<3.4?4:15,
      update(s,t,once){HAMMER.forEach((at,i)=>once(at,()=>{hit(s,s.x,FLOOR-s.H*(1-(i+.6)/5)*.9,.5+i*.5);startCombatSound('altGermanBack');debrisBurst(s.x,FLOOR,10);if(i===4){splash(12,1.25);spray(s.x,FLOOR-10,150,-Math.PI/2,2.2,720,1.2);pool(s.x,165);remains(s.x,FLOOR-10,.8,4);}}));once(3.35,()=>startCombatSound('altGerman'));},
      draw(s,t){
        const n=HAMMER.filter(v=>t>=v).length,last=HAMMER[n-1]??-9,sunk=n/5*.90*s.H-(n?s.H*.18*(1-clamp((t-last)/.05)):0);
        ctx.save();ctx.beginPath();ctx.rect(s.x-400,-600,800,FLOOR+606);ctx.clip();
        if(n<5)body(s,s.x+(t<last+.2?Math.sin(t*90)*3:0),FLOOR+sunk);ctx.restore();
        if(n){ctx.fillStyle='#322b27';ctx.beginPath();for(let i=0;i<18;i++){const a=i/18*6.283,r=1+.22*(hash(i)-.5);ctx.lineTo(s.x+Math.cos(a)*(46+n*6)*r,FLOOR+7+Math.sin(a)*9*r);}ctx.fill();if(n===5&&blood){ctx.fillStyle=RED[1];ctx.beginPath();ctx.ellipse(s.x,FLOOR+7,58,7,0,0,6.29);ctx.fill();}}
        if(n===5)helmet(s.x,FLOOR-14+Math.sin(clamp((t-2.65)*5)*Math.PI)*-34,62);
        // The sign swings from the owner's side and lands flat on the helmet.
        const next=HAMMER[n],prev=n?last:.1,q=next?clamp((t-prev)/(next-prev)):0,lift=next?Math.sin(Math.PI*Math.min(1,q**.55*1.02))*190+(n?0:(1-clamp(t/.3))*200):ease(t,2.95,.5)*520;
        const y=FLOOR+sunk-s.H-34-lift;if(lift<500){ctx.save();ctx.translate(s.x,Math.min(y,FLOOR-58));ctx.rotate(-s.dir*lift*.0016);ctx.fillStyle='#8a949c';ctx.strokeStyle='#29323a';ctx.lineWidth=3;ctx.fillRect(-7,-250,14,200);ctx.strokeRect(-7,-250,14,200);ctx.save();ctx.scale(1,.86);drawStopSign(72);ctx.restore();if(blood&&n){ctx.fillStyle=RED[2];for(let i=0;i<n*3;i++){ctx.beginPath();ctx.ellipse((hash(i)-.5)*96,20+hash(i,2)*34,4+hash(i,3)*8,7+hash(i,4)*9,0,0,6.29);ctx.fill();}}ctx.restore();}
        if(t>3.2){const q2=ease(t,3.2,.45);for(const d of [-1,1])edition.prop('cone',s.x+d*122,FLOOR+6-(1-q2)*380,46);
          if(q2>.95){for(const [y1,y2] of [[-34,-46],[-46,-30]]){ctx.save();ctx.beginPath();ctx.moveTo(s.x-122,FLOOR+y1);ctx.quadraticCurveTo(s.x,FLOOR+(y1+y2)/2+16,s.x+122,FLOOR+y2);ctx.lineWidth=15;ctx.strokeStyle='#f6d02c';ctx.stroke();ctx.setLineDash([12,12]);ctx.lineWidth=13;ctx.strokeStyle='#17181c';ctx.stroke();ctx.restore();}
            ctx.save();ctx.translate(s.x,FLOOR-88);ctx.rotate(-.05);ctx.fillStyle='#fff4e0';ctx.strokeStyle='#d3202a';ctx.lineWidth=5;ctx.fillRect(-88,-22,176,44);ctx.strokeRect(-85,-19,170,38);ctx.fillStyle='#d3202a';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='400 30px "KP Display", Impact, sans-serif';ctx.fillText('CLAUSURADO',0,2);ctx.restore();}}
      }},
    matias:{
      owner:t=>t<.7?12:t<2.9?4:t<4.3?0:15,
      update(s,t,once){
        once(.15,()=>{startCombatSound('beastRoar');});for(const at of [.45,.65,.85])once(at,()=>{screenShake=9;sfx('slam');});
        once(1.12,()=>{hit(s,s.x,FLOOR-s.H*.5,1.4);startCombatSound('lizardBite');});
        if(within(t,1.15,2.45)){const p=beast(s,t);if(Math.random()<.95)spray(p.mx,p.my,7,Math.random()<.5?0:Math.PI,2.2,560,1.05);screenShake=Math.max(screenShake,6);}
        for(const at of [1.45,1.8,2.15])once(at,()=>{startCombatSound('goreSplat');splash(3);pool(s.x,60+at*35);});
        once(2.5,()=>{const p=beast(s,t);hit(s,p.mx,p.my,3);spray(p.mx,p.my,150,0,6.3,620,1.3);startCombatSound('goreSlice');splash(10,1.2);});
        [2.95,3.5].forEach(at=>once(at,()=>startCombatSound('goreCrunch')));
        once(4.1,()=>{const p=beast(s,t);startCombatSound('beastBurp');cloud(p.mx+p.face*30,p.my-10,26,48);screenShake=9;});
        once(4.45,()=>{const p=beast(s,t);startCombatSound('goreBones');for(let i=0;i<9;i++)toss('bone',p.mx,p.my,p.face*rnd(40,330),rnd(-420,-60),rnd(.8,1.2));toss('skull',p.mx,p.my,p.face*150,-360);toss('helmet',p.mx,p.my,p.face*250,-460);toss('boot',p.mx,p.my,p.face*200,-260);});
      },
      draw(s,t){
        const p=beast(s,t),shake=within(t,1.12,2.5)?Math.sin(t*30):0;
        shadow(p.x,300,.5);
        if(t<1.12){shadow(s.x,50);body(s,s.x,FLOOR,{turn:Math.sin(t*28)*.06});}
        else if(t<2.5)body(s,p.mx,p.my,{centre:true,turn:Math.PI/2*p.face+shake*.55});
        else{
          // Two bites: the upper half goes first, the legs wait on the floor.
          if(t<2.95)body(s,p.mx,p.my,{from:.5,to:1,centre:true,turn:-p.face*(t-2.5)*2});
          const q=clamp((t-2.5)/.4),up=ease(t,3.25,.22);
          if(t<3.5)body(s,lerp(lerp(p.mx,s.x+p.face*40,q),p.mx,up),lerp(lerp(p.my,FLOOR-s.H*.10,q*q),p.my,up),{from:0,to:.5,centre:true,turn:p.face*(1.5+q)});
        }
        edition.prop('lizard',p.x,p.y,640,p.a,p.face,1,1);
        if(blood&&t>1.3){ctx.fillStyle=RED[2];for(let i=0;i<7;i++){ctx.beginPath();ctx.ellipse(p.mx-p.face*(4+i*9),p.my+6+hash(i)*7,3+hash(i,2)*5,6+hash(i,3)*13,0,0,6.29);ctx.fill();}}
      }},
    dario:{
      owner:t=>t<1?12:t<3?4:t<4.4?0:15,
      update(s,t,once){
        once(.1,()=>startCombatSound('propeller'));
        if(within(t,1.2,2.75)){const p=aircraft(s,t);for(let i=0;i<2;i++){const a=Math.random()*6.28;spray(p.px+Math.cos(a)*50,p.py+Math.sin(a)*60,8,a,.5,780,1.15);}screenShake=Math.max(screenShake,12);if(Math.random()<.24)splash(1,1.25);if(Math.random()<.12)toss(Math.random()<.6?'bone':'boot',p.px,p.py,rnd(-420,420),rnd(-740,-200),.9);if(Math.random()<.4)cloud(p.px,p.py,2,44);pool(s.x,170);}
        [1.2,1.55,1.9,2.25,2.6].forEach(at=>once(at,()=>startCombatSound(at%.7<.4?'goreCrush':'goreSlice')));
        once(2.75,()=>{splash(16,1.4);remains(s.x,FLOOR-90,1);});
        once(3.55,()=>{const x=s.x+s.dir*330;superShow.blast(x,FLOOR-90,'fire',1.15);superShow.blast(x+s.dir*120,FLOOR-60,'fire',.9,.16);superShow.blast(x-s.dir*70,FLOOR-140,'fire',.8,.34);startCombatSound('superFire');screenShake=26;});
      },
      draw(s,t){
        const p=aircraft(s,t),gone=clamp((t-1.2)/1.45);
        if(t<1.2){shadow(s.x,50);body(s,s.x+(t>.7?s.dir*-18*ease(t,.7,.5):0),FLOOR,{turn:t>.7?-s.dir*.35*ease(t,.7,.5):0});}
        else if(gone<1)body(s,p.px+s.dir*8,FLOOR-(1-gone)*18+Math.sin(t*88)*4,{to:1-gone*.97,turn:-s.dir*.12+Math.sin(t*70)*.06,sx:1-gone*.25});
        if(t<3.6){ctx.save();shadow(p.x,190,.5);edition.prop('regionalPlane',p.x,p.y,600,p.a,s.dir,1,.5);
          ctx.translate(p.px,p.py);ctx.scale(.24,1);ctx.globalAlpha=.42;ctx.fillStyle=blood&&t>1.3?'#a80813':'#cfdbe6';ctx.beginPath();ctx.arc(0,0,92,0,6.29);ctx.fill();ctx.globalAlpha=.95;ctx.strokeStyle='#20262e';ctx.lineWidth=15;for(let i=0;i<4;i++){const a=t*47+i*Math.PI/2;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*90,Math.sin(a)*90);ctx.stroke();}ctx.restore();}
        if(t>4.0){const q=clamp((t-4)/1.7),x=s.x+Math.sin(t*2.6)*26*(1-q),y=lerp(-90,FLOOR-14,q);
          if(q<1){ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(t*2.6+1)*.12);ctx.strokeStyle='#e8e8e8';ctx.lineWidth=1.6;for(const k of [-52,-18,18,52]){ctx.beginPath();ctx.moveTo(0,-10);ctx.lineTo(k,-104);ctx.stroke();}for(let i=0;i<5;i++){ctx.fillStyle=i%2?'#f3f3ee':'#e2521c';ctx.beginPath();ctx.moveTo(0,-162);ctx.quadraticCurveTo(-78+i*31,-160,-62+i*25,-102);ctx.lineTo(-62+(i+1)*25,-102);ctx.quadraticCurveTo(-78+(i+1)*31,-160,0,-162);ctx.fill();}ctx.restore();}
          else{ctx.fillStyle='#e2521c';ctx.beginPath();ctx.ellipse(s.x-34,FLOOR+3,66,11,0,0,6.29);ctx.fill();ctx.fillStyle='#f3f3ee';ctx.beginPath();ctx.ellipse(s.x-44,FLOOR+1,34,7,0,0,6.29);ctx.fill();}
          helmet(x,y,56,q<1?Math.sin(t*2.6+1)*.12:0);}
      }}
  };
  const rollAt=(s,t)=>{const q=ease(t,3.0,.85),lift=ease(t,4.0,.45);const x=s.x+s.dir*s.H*(.5-q);return {x:lerp(x,s.owner.x+s.dir*6,lift),y:lerp(FLOOR+4,FLOOR-bodyHeight(s.owner)*.70,lift)-Math.sin(lift*Math.PI)*46};};
  function sheet(s,left,H,rolled){ // the flattened body, seen on the floor
    const from=s.dir>0?left:left+H*rolled,w=H*(1-rolled);ctx.save();ctx.beginPath();ctx.rect(from,FLOOR-60,w,120);ctx.clip();
    if(blood){ctx.fillStyle=RED[1];ctx.fillRect(left-4,FLOOR-3,H+8,15);}
    ctx.translate(left+(s.dir>0?0:H),FLOOR+5);ctx.scale(1,.30);ctx.rotate(s.dir*Math.PI/2);body(s,0,0,{sx:1.25});ctx.restore();
  }
  function roll(x,y,r,w,t){
    ctx.save();ctx.translate(x,y);ctx.strokeStyle='#17140f';ctx.lineWidth=2.5;
    ['#d9c21d','#23304a','#d9c21d','#cfd6da','#23304a'].forEach((c,i)=>{ctx.fillStyle=c;ctx.fillRect(-w/2+i*w/5,-r,w/5+1,r*2);});ctx.fillStyle='rgba(0,0,0,.28)';ctx.fillRect(-w/2,r*.25,w,r*.75);ctx.fillStyle='rgba(255,255,255,.25)';ctx.fillRect(-w/2,-r,w,r*.35);ctx.strokeRect(-w/2,-r,w,r*2);
    ctx.fillStyle=blood?RED[2]:'#cfc29c';ctx.beginPath();ctx.ellipse(w/2,0,r*.42,r,0,0,6.29);ctx.fill();ctx.stroke();ctx.beginPath();for(let a=0;a<14;a+=.4)ctx.lineTo(w/2+Math.cos(a)*r*.4*a/14,Math.sin(a)*r*.95*a/14);ctx.lineWidth=1.5;ctx.stroke();
    if(blood){ctx.fillStyle=RED[2];for(let i=0;i<6;i++)ctx.fillRect(-w/2+hash(i)*w,r-2,4,6+((t*40+i*13)%24));}ctx.restore();
  }
  const mouth=s=>({x:s.owner.x+s.dir*20,y:FLOOR-bodyHeight(s.owner)*.845});
  const cigar=t=>lerp(190,64,clamp((t-2.15)/1.25));
  function tray(s,q,t){
    const x=s.x,y=FLOOR+8+(1-q)*120,w=118;ctx.save();ctx.globalAlpha=q;ctx.fillStyle='#4b525b';ctx.strokeStyle='#14181d';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x-w,y-34);ctx.lineTo(x-w*.8,y);ctx.lineTo(x+w*.8,y);ctx.lineTo(x+w,y-34);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#7d8791';ctx.beginPath();ctx.ellipse(x,y-34,w,15,0,0,6.29);ctx.fill();ctx.stroke();ctx.fillStyle=t>3.95&&blood?RED[1]:'#3a3634';ctx.beginPath();ctx.ellipse(x,y-33,w*.86,10,0,0,6.29);ctx.fill();
    if(t>3.95&&blood){ctx.fillStyle=RED[2];for(let i=0;i<9;i++){const px=x-w*.86+i*w*.215;ctx.fillRect(px,y-30,8+i%3*4,Math.min(36,(t-3.95)*(38+hash(i)*60)));}}ctx.restore();
  }
  const beast=(s,t)=>{ // it comes from behind the victim, facing the winner
    const face=-s.dir,enter=clamp((t-.2)/.9)**.8,leave=ease(t,5.05,1.1),shake=within(t,1.12,2.5)?Math.sin(t*30):0,mx=s.x+shake*46,swallow=within(t,2.55,3.9)?Math.sin(t*11)*.05:0;
    const x=mx-face*262+s.dir*((1-enter)*900+leave*1000),y=FLOOR+14-Math.abs(Math.sin(t*15))*(enter<1||leave?9:2),a=-face*(within(t,1.0,3.9)?.05:0)+shake*.03+swallow;
    return {x,y,a,face,mx:x+face*262,my:y-226+shake*8};
  };
  const aircraft=(s,t)=>{const q=clamp((t-.15)/1.05),go=t>2.75?(t-2.75)**2*1250:0,px=s.x+s.dir*(-900*(1-q)**1.6-26+Math.min(30,Math.max(0,t-1.2)*20)+go),x=px-s.dir*112,y=FLOOR-74-(t>2.75?(t-2.75)*42:0);return {x,y,a:-s.dir*(t>2.75?(t-2.75)*.12:0),px,py:FLOOR-92-(t>2.75?(t-2.75)*42:0)};};

  // Flow -------------------------------------------------------------------------
  function begin(s){reset();s.downAt=-9;s.H=bodyHeight(s.target);startCombatSound('finishHush');}
  function start(s){
    const o=s.owner,t=s.target;s.fatal=true;s.phase='act';s.age=-LEAD;s.length=LIST[o.kind].length;s.H=bodyHeight(t);ui.announcement.classList.remove('show');
    const d=s.dir=Math.sign(t.x-o.x)||o.facing;
    // Centre the scene: enough floor on both sides for blood and props.
    const middle=(STAGE_LEFT+STAGE_RIGHT)/2;t.x=Math.max(FIGHTER_LEFT+190,Math.min(FIGHTER_RIGHT-190,t.x));o.x=Math.max(FIGHTER_LEFT,Math.min(FIGHTER_RIGHT,t.x-d*200));
    if(!Number.isFinite(middle))return;
    o.facing=d;s.x=t.x;s.home=o.x;t.y=o.y=FLOOR;t.vy=o.vy=0;t.grounded=o.grounded=true;startCombatSound('fatalStart');
  }
  function update(s,dt){
    const scene=SCENES[s.owner.kind],t=s.age;scene.move?.(s,t);
    scene.update(s,t,(at,fn)=>{if(t>=at&&t-dt<at)fn();});
    if(t>=s.length-1.75&&t-dt<s.length-1.75)startCombatSound('fatalTitle');
    step(dt);if(t>=s.length)s.phase='done';
  }
  const clock=s=>s.phase==='done'?s.length+resultElapsed:s.age;
  function ownerPose(f){
    if(!finisher||finisher.owner!==f||finisher.phase==='wait')return -1;
    return finisher.fatal?finisher.phase==='done'?15:SCENES[f.kind].owner(finisher.age):-1;
  }
  // Behind the fighters: the arena goes dark so only the two of them count.
  function drawBack(s){
    const wait=s.phase==='wait',act=!s.fatal&&!wait;
    // Night falls in two steps: at once with the blow, then completely.
    const q=wait?1:s.fatal?1:s.phase==='act'?1-ease(s.age,2,.5):0,dark=wait?Math.min(1,s.age/.12)*.74+.22*ease(s.age,.25,.6):s.fatal?.95:.86*q;
    if(dark<=0)return;
    ctx.save();ctx.fillStyle=s.fatal?'rgba(9,0,4,'+dark+')':'rgba(2,1,8,'+dark+')';ctx.fillRect(-400,-500,STAGE_RIGHT+900,1300);
    if(act){ctx.restore();return;}
    const x=wait?s.target.x:s.x;ctx.globalCompositeOperation='lighter';if(wait)for(const f of [s.owner,s.target]){ctx.globalAlpha=.34*ease(s.age,FREEZE,.7);edition.glow(f.x,FLOOR-s.H*.5,150,190,f===s.target?'#a3121c':'#3a3f86');}
    const lit=wait?ease(s.age,FREEZE,.7):1;ctx.globalAlpha=.5*lit;edition.glow(x,FLOOR+4,250,34,s.fatal?'#8a0f1c':'#6a5bd8');for(let i=1;i<=7;i++){const w=i/7;ctx.globalAlpha=.04*lit;ctx.fillStyle=wait?'#ff8f8f':'#b6adff';ctx.beginPath();ctx.moveTo(x-46*w,-300);ctx.lineTo(x+46*w,-300);ctx.lineTo(x+190*w,FLOOR+14);ctx.ellipse(x,FLOOR+14,190*w,18*w,0,0,Math.PI);ctx.fill();}
    ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
    if(s.fatal){drawFloor();SCENES[s.owner.kind].back?.(s,clock(s));}
    ctx.restore();
  }
  function drawFront(s){
    if(s.phase==='wait'){if(s.age<FREEZE+.15)return; // stars around the head: beaten, standing, defenceless
      const t=stageTime,x=s.target.x-s.target.facing*s.H*.30+Math.sin(t*3.4)*14,y=FLOOR-s.H+4;ctx.save();
      for(let i=0;i<5;i++){const a=t*4.2+i*1.257,z=Math.sin(a),r=(7+3*z);ctx.globalAlpha=.6+.4*z;ctx.fillStyle='#ffe15a';ctx.strokeStyle='#6d4b00';ctx.lineWidth=1.5;ctx.save();ctx.translate(x+Math.cos(a)*42,y+z*11);ctx.rotate(t*3+i);ctx.beginPath();for(let k=0;k<10;k++){const b=k*Math.PI/5,l=k%2?r*.45:r;ctx.lineTo(Math.cos(b)*l,Math.sin(b)*l);}ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}
      ctx.restore();return;
    }
    if(!s.fatal)return;
    ctx.save();SCENES[s.owner.kind].draw(s,clock(s));pieces.forEach(drawPiece);drawDrops();ctx.restore();
  }
  function key(x,y,label,wide=0){
    const w=Math.max(42,wide),h=38;ctx.fillStyle='#04050c';ctx.beginPath();ctx.roundRect(x-w/2,y-h/2+5,w,h,9);ctx.fill();ctx.fillStyle='#f5f1e4';ctx.beginPath();ctx.roundRect(x-w/2,y-h/2,w,h,9);ctx.fill();ctx.fillStyle='#d5cfbb';ctx.fillRect(x-w/2+5,y+h/2-9,w-10,4);
    ctx.fillStyle='#12131d';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 '+(label.length>2?17:25)+'px Arial, sans-serif';ctx.fillText(label,x,y-1);ctx.textBaseline='alphabetic';return w;
  }
  // Text layer, in screen space.
  function drawOverlay(s){
    ctx.save();ctx.lineJoin='round';
    if(s.phase==='wait'){
      const t=s.age,touch=document.body.classList.contains('touch-device'),slot=s.owner===player;
      const flash=1-t/.16;if(flash>0){ctx.globalAlpha=flash*.85;ctx.fillStyle='#fff';ctx.fillRect(0,0,VIEW_WIDTH,VIEW_HEIGHT);}
      ctx.globalAlpha=1;const bar=38*ease(t,.3,.5);ctx.fillStyle='#000';ctx.fillRect(0,0,VIEW_WIDTH,bar);ctx.fillRect(0,VIEW_HEIGHT-bar,VIEW_WIDTH,bar);
      if(t>SLAM){
        // It lands huge, stays, and then makes room for the options.
        const hitQ=clamp((t-SLAM)/.13),up=ease(t,OPEN-.32,.32),beat=1+.03*Math.sin((t-SLAM)*8),size=lerp(3.4,1,hitQ)*lerp(1.78,1.02,up)*beat;
        const red=1-(t-SLAM-.1)/.35;if(hitQ>=1&&red>0){ctx.globalAlpha=red*.55;ctx.fillStyle='#d1000f';ctx.fillRect(0,0,VIEW_WIDTH,VIEW_HEIGHT);}
        ctx.save();ctx.translate(480,lerp(232,122,up));ctx.scale(size,size);ctx.globalAlpha=hitQ;ctx.textAlign='center';ctx.font='400 92px "KP Display", Impact, sans-serif';
        const hot=.5+.5*Math.sin((t-SLAM)*11),g=ctx.createLinearGradient(0,-66,0,8);g.addColorStop(0,hot>.5?'#fff3b8':'#ffd75c');g.addColorStop(.45,hot>.5?'#ff5a1c':'#ff2a18');g.addColorStop(1,'#a5000c');
        ctx.lineWidth=18;ctx.strokeStyle='#000';ctx.strokeText('¡TERMINALO!',0,0);ctx.lineWidth=6;ctx.strokeStyle='#5c0007';ctx.strokeText('¡TERMINALO!',0,0);ctx.fillStyle=g;ctx.fillText('¡TERMINALO!',0,0);ctx.restore();
      }
      if(humanFighter(s.owner)&&t>OPEN){
        const p=ease(t,OPEN,.22),down=touch?'↓':slot?'S':'↓',power=touch?'★':slot?'L':'9',on=.5+.5*Math.sin((t-OPEN)*9),top=540-74*p;
        // The fatality gets the large, lit half; the short finisher, the other one.
        ctx.save();if(touch){ctx.translate(204,540);ctx.scale(.84,.84);ctx.translate(-196,-540);} // clear of the round buttons
        ctx.globalAlpha=p;ctx.fillStyle='rgba(8,3,8,.96)';ctx.strokeStyle='rgb('+Math.round(lerp(150,255,on))+',34,30)';ctx.lineWidth=4;ctx.beginPath();ctx.roundRect(196,top,358,60,12);ctx.fill();ctx.stroke();
        ctx.strokeStyle='#7d6326';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(566,top,198,60,12);ctx.fill();ctx.stroke();
        const y=top+28;key(230,y,down);ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='900 26px Arial, sans-serif';ctx.fillText('+',267,y+9);key(304,y,power);
        ctx.textAlign='left';ctx.lineWidth=7;ctx.strokeStyle='#1a0003';ctx.font='400 47px "KP Display", Impact, sans-serif';ctx.fillStyle=on>.5?'#ff4a3c':'#e01020';ctx.strokeText('FATALITY',338,y+17);ctx.fillText('FATALITY',338,y+17);
        key(598,y,power);ctx.font='400 28px "KP Display", Impact, sans-serif';ctx.fillStyle='#ffd45c';ctx.textAlign='left';ctx.fillText('REMATE',630,y+11);
        const left=clamp(1-(t-OPEN)/CHOICE);ctx.fillStyle='#2b0a0d';ctx.fillRect(196,top-13,568,7);ctx.fillStyle=left<.3?'#ff2a1c':'#ffb52e';ctx.fillRect(196,top-13,568*left,7);ctx.restore();
        const text=touch?'PALANCA ABAJO Y TOCÁ PODER':slot?'MANTENÉ S Y APRETÁ L':'MANTENÉ ↓ Y APRETÁ 9';
        ctx.textAlign='center';ctx.font='900 21px Arial, sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#000';ctx.fillStyle='#fff';ctx.strokeText(text,480,160);ctx.fillText(text,480,160);
      }
    }else if(s.fatal){
      for(const l of lens){ // blood on the glass, sliding down
        const a=clamp(l.age/.06),run=l.run*(1-Math.exp(-l.age*.8)),R=l.r*a;ctx.globalAlpha=.92-.5*ease(l.age,1.6,1.6);
        const g=ctx.createRadialGradient(l.x-R*.2,l.y-R*.25,R*.1,l.x,l.y,R*1.6+.1);g.addColorStop(0,'#c00d17');g.addColorStop(.6,'#8d000b');g.addColorStop(1,'#560006');ctx.fillStyle=g;
        ctx.beginPath();const n=l.edge.length,at=k=>{const e=l.edge[k%n],b=k%n/n*6.283;return [l.x+Math.cos(b)*R*e,l.y+Math.sin(b)*R*e];};
        for(let k=0;k<=n;k++){const [x,y]=at(k),[u,v]=at(k+1);if(k)ctx.quadraticCurveTo(x,y,(x+u)/2,(y+v)/2);else ctx.moveTo((x+u)/2,(y+v)/2);}
        for(const [x,y,q] of l.spots){ctx.moveTo(l.x+x*R+q*R,l.y+y*R);ctx.arc(l.x+x*R,l.y+y*R,q*R,0,6.29);}
        if(run>3){const w=Math.max(1.6,l.r*.10),end=l.y+R*.7+run;ctx.moveTo(l.x-w,l.y);ctx.lineTo(l.x+w,l.y);ctx.lineTo(l.x+w*1.25,end);ctx.arc(l.x,end,w*1.25,0,Math.PI);ctx.closePath();}
        ctx.fill();ctx.fillStyle='rgba(255,200,200,.30)';ctx.beginPath();ctx.ellipse(l.x-R*.3,l.y-R*.36,R*.26,R*.10,-.5,0,6.29);ctx.fill();
      }
      ctx.globalAlpha=1;
      if(s.age<0&&s.phase==='act'){ // blackout: one red flash, then the scene opens
        const q=(s.age+LEAD)/LEAD;ctx.globalAlpha=q<.14?1:1-ease(q,.55,.45);ctx.fillStyle=q<.14?'#c4000e':'#000';ctx.fillRect(0,0,VIEW_WIDTH,VIEW_HEIGHT);ctx.globalAlpha=1;
      }
      const h=34*ease(s.phase==='done'?9:s.age,0,.3);ctx.fillStyle='#050208';ctx.fillRect(0,VIEW_HEIGHT-h,VIEW_WIDTH,h);
      const t=s.phase==='done'?9:s.age-s.length+1.75;
      if(t>0&&!(s.phase==='done'&&resultElapsed>1.4)){
        const q=clamp(t/.16),k=lerp(3,1,q);ctx.save();ctx.translate(480,150);ctx.scale(k,k);ctx.globalAlpha=q;ctx.textAlign='center';ctx.font='400 112px "KP Display", Impact, sans-serif';ctx.lineWidth=20;ctx.strokeStyle='#120103';ctx.strokeText('FATALITY',0,0);
        const g=ctx.createLinearGradient(0,-84,0,6);g.addColorStop(0,'#ff5a52');g.addColorStop(.5,'#d20d18');g.addColorStop(1,'#77000a');ctx.fillStyle=g;ctx.fillText('FATALITY',0,0);
        if(blood)for(let i=0;i<13;i++){const x=-228+i*38+hash(i)*12,l=(8+hash(i,2)*46)*clamp(t/1.3);ctx.fillStyle='#9c0510';ctx.fillRect(x-3,-4,6,l);ctx.beginPath();ctx.arc(x,-4+l,4.4,0,6.29);ctx.fill();}
        ctx.restore();ctx.globalAlpha=ease(t,.3,.25);ctx.textAlign='center';ctx.font='400 33px "KP Display", Impact, sans-serif';ctx.lineWidth=9;ctx.strokeStyle='#120103';ctx.fillStyle='#fff';ctx.strokeText(LIST[s.owner.kind].name,480,226);ctx.fillText(LIST[s.owner.kind].name,480,226);
      }
    }
    ctx.restore();
  }
  const cues=k=>['finishHush','finishHim','fatalStart','fatalTitle','goreSplat','goreCrush','superCrush','powerHit',...({primitivo:['gorePeel'],tren:['goreBones'],linares:['superFire','altFernando'],gabriel:['goreSlice'],fernando:['gorePeel'],matias:['beastRoar','beastBurp','goreCrunch','goreSlice','goreBones'],dario:['propeller','goreSlice'],german:[]}[k]||[])];
  return {LIST,FREEZE,SLAM,OPEN,WAIT,begin,start,update,settle:step,ownerPose,drawBack,drawFront,drawOverlay,cues,reset,setBlood,get blood(){return blood;}};
})();

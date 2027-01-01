"use strict";
// Final stage of the 3D arena: the "¡TERMINALO!" moment and the two finishers
// of each fighter, the fatality (down + power) and the short one (power alone).
// Scenes: arena/scenes-fatal.js and arena/scenes-short.js. Engine: arena/gore.js.
const fatality = (() => {
  const {clamp,ease,hash,reset,step,settle,drawFloor,drawDrops,drawPieces,setBlood}=gore;
  // The blow freezes, the arena dims, the order is shouted, and only then the
  // options open. LEAD is the breath before the finisher itself.
  const FREEZE=.6,SLAM=1.45,OPEN=2.6,CHOICE=6.5,WAIT=OPEN+CHOICE,LEAD=.5;
  const sceneOf=s=>(s.fatal?fatalScenes:shortScenes)[s.owner.kind];

  // Flow -------------------------------------------------------------------------
  function begin(s){reset();s.downAt=-9;s.H=bodyHeight(s.target);startCombatSound('finishHush');s.music=startCombatSound('fatalBed');warm(s);}
  // The music runs from the deciding blow and closes with this chord: at the title,
  // or softer, under the voice of the K.O., when nobody finishes the rival.
  function chord(s,level=1){
    stopCombatSound(s.music);s.music=null;const v=startCombatSound('fatalEnd');
    if(level<1){v.duck=level;if(v.gain)v.gain.gain.value*=level;}
  }
  // Pictures are prepared during the frozen blow, so no scene starts with a hitch.
  function warm(s){
    ctx.save();ctx.globalAlpha=.004;for(const pose of [3,15])gore.body(s,480,FLOOR,{pose});
    workshop.draw('ball',480,300,8);if(s.owner.kind==='matias')craft.lizard(480,FLOOR,60,1,0);ctx.restore();
  }
  function start(s,fatal=true){
    const o=s.owner,t=s.target;s.fatal=fatal;s.phase='act';s.age=-LEAD;s.length=sceneOf(s).length;s.H=bodyHeight(t);s.hold=0;s.springs={};ui.announcement.classList.remove('show');
    const d=s.dir=Math.sign(t.x-o.x)||o.facing;
    // Centre the scene: enough floor on both sides for blood and props.
    // `room` asks for more of it behind the rival, and `yard` behind the winner: both slide
    // there while the scene opens.
    const {room=190,yard=190}=sceneOf(s),was=t.x;t.x=Math.max(FIGHTER_LEFT+(d<0?room:yard),Math.min(FIGHTER_RIGHT-(d>0?room:yard),t.x));o.x=Math.max(FIGHTER_LEFT,Math.min(FIGHTER_RIGHT,t.x-d*200));
    o.facing=d;s.x=t.x;s.home=o.x;s.slide=room>190||yard>190?{x:s.x,home:s.home,by:was-t.x}:null;t.y=o.y=FLOOR;t.vy=o.vy=0;t.grounded=o.grounded=true;startCombatSound('fatalStart');
  }
  function update(s,dt){
    // A heavy blow stops the scene's clock for an instant; the blood creeps on.
    if(s.hold>0){s.hold-=dt;s.age-=dt;step(dt*.10);return;}
    const scene=sceneOf(s),t=s.age;
    if(s.slide){const by=s.slide.by*(1-ease(t,-LEAD,LEAD));s.x=s.slide.x+by;s.home=s.slide.home+by;if(t>=0)s.slide=null;}
    scene.move?.(s,t);
    scene.update(s,t,{dt,once:(at,fn)=>{if(t>=at&&t-dt<at)fn();},flow:(rate,fn)=>{for(let n=rate*dt;n>0;n--)if(Math.random()<n)fn();}});
    if(t>=s.length-1.75&&t-dt<s.length-1.75){startCombatSound('fatalTitle');chord(s);}
    settle(s,dt);step(dt);if(t>=s.length)s.phase='done';
  }
  const clock=s=>s.phase==='done'?s.length+resultElapsed:s.age,acting=s=>s.phase==='act'||s.phase==='done';
  function ownerPose(f){
    if(!finisher||finisher.owner!==f||finisher.phase==='wait')return -1;
    return finisher.phase==='done'?15:finisher.phase==='act'?sceneOf(finisher).owner(finisher.age):-1;
  }
  // A winner at the wheel is painted by the scene itself, inside his machine.
  const riding=f=>!!finisher&&finisher.owner===f&&acting(finisher)&&!!sceneOf(finisher).rides?.(clock(finisher));
  const camera=s=>acting(s)?sceneOf(s).cam(s,clock(s)):null;
  // Behind the fighters: the arena stays in sight, only somewhat darker, so the
  // two of them stand out without any stage lighting.
  function drawBack(s){
    const dark=s.phase==='wait'?.36*ease(s.age,0,.3):acting(s)?.36:0;
    if(dark<=0)return;
    ctx.save();ctx.fillStyle='rgba(6,5,18,'+dark+')';ctx.fillRect(-400,-500,STAGE_RIGHT+900,1300);
    if(acting(s)){drawFloor();sceneOf(s).back?.(s,clock(s));}
    ctx.restore();
  }
  function drawFront(s){
    if(s.phase==='wait'){if(s.age<FREEZE+.15)return; // stars around the head: beaten, standing, defenceless
      const t=stageTime,x=s.target.x-s.target.facing*s.H*.30+Math.sin(t*3.4)*14,y=FLOOR-s.H+4;ctx.save();
      for(let i=0;i<5;i++){const a=t*4.2+i*1.257,z=Math.sin(a),r=(7+3*z);ctx.globalAlpha=.6+.4*z;ctx.fillStyle='#ffe15a';ctx.strokeStyle='#6d4b00';ctx.lineWidth=1.5;ctx.save();ctx.translate(x+Math.cos(a)*42,y+z*11);ctx.rotate(t*3+i);ctx.beginPath();for(let k=0;k<10;k++){const b=k*Math.PI/5,l=k%2?r*.45:r;ctx.lineTo(Math.cos(b)*l,Math.sin(b)*l);}ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}
      ctx.restore();return;
    }
    if(!acting(s))return;
    ctx.save();sceneOf(s).draw(s,clock(s));drawPieces();drawDrops();sceneOf(s).top?.(s,clock(s));ctx.restore();
  }
  function key(x,y,label){
    ctx.fillStyle='#04050c';ctx.beginPath();ctx.roundRect(x-11,y-9,22,21,5);ctx.fill();ctx.fillStyle='#f5f1e4';ctx.beginPath();ctx.roundRect(x-11,y-11,22,20,5);ctx.fill();
    ctx.fillStyle='#12131d';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 14px Arial, sans-serif';ctx.fillText(label,x,y);ctx.textBaseline='alphabetic';
  }
  // Text layer, in screen space.
  function drawOverlay(s){
    ctx.save();ctx.lineJoin='round';
    if(s.phase==='wait'){
      const t=s.age,touch=document.body.classList.contains('touch-device'),slot=s.owner===player;
      const flash=1-t/.12;if(flash>0){ctx.globalAlpha=flash*.6;ctx.fillStyle='#fff';ctx.fillRect(0,0,VIEW_WIDTH,VIEW_HEIGHT);ctx.globalAlpha=1;}
      if(t>SLAM){
        // It lands huge, stays, and then makes room for the options.
        const hitQ=clamp((t-SLAM)/.13),up=ease(t,OPEN-.32,.32),beat=1+.03*Math.sin((t-SLAM)*8),size=lerp(3.4,1,hitQ)*lerp(1.6,.86,up)*beat;
        ctx.save();ctx.translate(480,lerp(248,172,up));ctx.scale(size,size);ctx.globalAlpha=hitQ;ctx.textAlign='center';ctx.font='400 92px "KP Display", Impact, sans-serif';
        const hot=.5+.5*Math.sin((t-SLAM)*11),g=ctx.createLinearGradient(0,-66,0,8);g.addColorStop(0,hot>.5?'#fff3b8':'#ffd75c');g.addColorStop(.45,hot>.5?'#ff5a1c':'#ff2a18');g.addColorStop(1,'#a5000c');
        ctx.lineWidth=18;ctx.strokeStyle='#000';ctx.strokeText('¡TERMINALO!',0,0);ctx.lineWidth=6;ctx.strokeStyle='#5c0007';ctx.strokeText('¡TERMINALO!',0,0);ctx.fillStyle=g;ctx.fillText('¡TERMINALO!',0,0);ctx.restore();
      }
      if(humanFighter(s.owner)&&t>OPEN){
        // One compact row: the fatality first, lit; the short finisher beside it.
        const p=ease(t,OPEN,.2),down=touch?'↓':slot?'S':'↓',power=touch?'★':slot?'L':'9',on=.5+.5*Math.sin((t-OPEN)*9),top=544-44*p,y=top+15;
        ctx.globalAlpha=p;ctx.textBaseline='alphabetic';
        for(const [x,w,edge] of [[314,196,'rgb('+Math.round(lerp(150,255,on))+',34,30)'],[518,128,'#7d6326']]){ctx.fillStyle='rgba(8,5,12,.82)';ctx.strokeStyle=edge;ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(x,top,w,30,7);ctx.fill();ctx.stroke();}
        key(333,y,down);ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='900 15px Arial, sans-serif';ctx.fillText('+',352,y+5);key(371,y,power);key(537,y,power);
        ctx.textAlign='left';ctx.lineWidth=4;ctx.strokeStyle='#1a0003';ctx.font='400 25px "KP Display", Impact, sans-serif';ctx.fillStyle=on>.5?'#ff5a4c':'#ec1c28';ctx.strokeText('FATALITY',391,y+9);ctx.fillText('FATALITY',391,y+9);
        ctx.font='400 19px "KP Display", Impact, sans-serif';ctx.fillStyle='#ffd45c';ctx.strokeText('REMATE',557,y+7);ctx.fillText('REMATE',557,y+7);
        const left=clamp(1-(t-OPEN)/CHOICE);ctx.fillStyle='rgba(8,5,12,.7)';ctx.fillRect(314,top-7,332,3);ctx.fillStyle=left<.3?'#ff2a1c':'#ffb52e';ctx.fillRect(314,top-7,332*left,3);
      }
    }else if(acting(s)){
      // A few fine specks on the glass, gone in a moment.
      for(const l of gore.lens){
        const run=l.run*(1-Math.exp(-l.age*2)),r=l.r*clamp(l.age/.05);ctx.globalAlpha=.7*(1-ease(l.age,.4,.7));ctx.fillStyle='#8d000b';
        ctx.beginPath();ctx.arc(l.x,l.y,r,0,6.29);ctx.fill();if(run>2){ctx.beginPath();ctx.ellipse(l.x,l.y+run/2,Math.max(.8,r*.22),run/2,0,0,6.29);ctx.fill();}
      }
      ctx.globalAlpha=1;
      const t=s.phase==='done'?9:s.age-s.length+1.75;
      if(t>0&&!(s.phase==='done'&&resultElapsed>1.4)){
        const word=s.fatal?'FATALITY':'REMATE',red=s.fatal,q=clamp(t/.16),k=lerp(3,1,q);ctx.save();ctx.translate(480,150);ctx.scale(k,k);ctx.globalAlpha=q;ctx.textAlign='center';ctx.font='400 '+(red?112:92)+'px "KP Display", Impact, sans-serif';ctx.lineWidth=red?20:17;ctx.strokeStyle='#120103';ctx.strokeText(word,0,0);
        const g=ctx.createLinearGradient(0,-84,0,6);g.addColorStop(0,red?'#ff5a52':'#fff0a0');g.addColorStop(.5,red?'#d20d18':'#ffb52e');g.addColorStop(1,red?'#77000a':'#a84c00');ctx.fillStyle=g;ctx.fillText(word,0,0);
        if(gore.blood)for(let i=0,n=red?13:8,w=(ctx.measureText(word)?.width||440)*.92/(n-1);i<n;i++){const x=-(n-1)*w/2+i*w+hash(i)*10-5,l=(8+hash(i,2)*46)*clamp(t/1.3);ctx.fillStyle='#9c0510';ctx.fillRect(x-3,-4,6,l);ctx.beginPath();ctx.arc(x,-4+l,4.4,0,6.29);ctx.fill();}
        const name=sceneOf(s).name;ctx.restore();ctx.globalAlpha=ease(t,.3,.25);ctx.textAlign='center';ctx.font='400 33px "KP Display", Impact, sans-serif';ctx.lineWidth=9;ctx.strokeStyle='#120103';ctx.fillStyle='#fff';ctx.strokeText(name,480,226);ctx.fillText(name,480,226);
      }
    }
    ctx.restore();
  }
  const cues=k=>['finishHush','finishHim','terminalo','fatalStart','fatalTitle','fatalBed','fatalEnd','goreSplat','goreCrush','superCrush','powerHit',...fatalScenes[k].cues,...shortScenes[k].cues];
  return {FREEZE,SLAM,OPEN,WAIT,begin,start,chord,update,settle:step,ownerPose,riding,camera,drawBack,drawFront,drawOverlay,cues,reset,setBlood,get blood(){return gore.blood;}};
})();

"use strict";
// Staging of the 100% powers in the 3D arena: portrait cut-in, camera, layered
// explosions and the longer choreographies. Damage and timing live in game.js.
const superShow = (() => {
  const PRELUDE=.5, BLAST_LIFE=1.55;
  // Seconds in which a rival can still cover: the power itself keeps its full
  // length, but a guard that is not up by then no longer goes up.
  const GUARD_WINDOW=.45;
  // Hot to cold, then smoke.
  const THEMES={
    fire:['#fffbe0','#ffd95e','#ff861c','#c22f0b','#2a2220'],
    alarm:['#ffffff','#ffcf5a','#ff5a2a','#a81820','#2b2024'],
    thunder:['#ffffff','#c4f3ff','#4dbcff','#3a4fe0','#222a48'],
    metal:['#fffdf0','#ffe59a','#f0a63c','#a4642a','#57504a'],
    concrete:['#ffffff','#f1f2e8','#c2c7bf','#939a95','#71777a'],
    tech:['#ffffff','#ffb1cc','#ff3f70','#6a2be0','#271d3c'],
    toxic:['#fbffdc','#d0f774','#74c930','#2f7f2c','#23351f']
  };
  const SHOWS={
    angel:['metal','superCrush'],primitivo:['fire','superCrush'],peluche:['concrete','superCrush'],
    tren:['thunder','superThunder'],linares:['thunder','superThunder'],gabriel:['tech','superTech'],
    fernando:['fire','superFire'],german:['alarm','superCrush'],matias:['toxic','superToxic'],dario:['fire','superFire']
  };
  const rand=(i,k=1)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v);};
  const easeOut=q=>1-(1-Math.min(1,Math.max(0,q)))**3;
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));

  // Lumpy cloud painted once per colour; every explosion is made of these.
  const puffs=new Map();
  function puff(color){
    let c=puffs.get(color);
    if(c)return c;
    c=document.createElement('canvas');c.width=c.height=128;
    const g=c.getContext('2d');
    for(let i=0;i<15;i++){
      const a=i*2.4,r=i?16+rand(i)*20:0,x=64+Math.cos(a)*r,y=64+Math.sin(a)*r,s=i?17+rand(i,2)*13:40;
      const v=g.createRadialGradient(x-s*.2,y-s*.3,1,x,y,s);
      v.addColorStop(0,color);v.addColorStop(.55,color+'c8');v.addColorStop(1,color+'00');
      g.fillStyle=v;g.fillRect(0,0,128,128);
    }
    // Lit from above: the lower half of each cloud falls into shade.
    g.globalCompositeOperation='source-atop';
    const shade=g.createLinearGradient(0,20,0,112);shade.addColorStop(0,'rgba(255,255,255,.16)');shade.addColorStop(.5,'rgba(0,0,0,0)');shade.addColorStop(1,'rgba(20,0,10,.34)');
    g.fillStyle=shade;g.fillRect(0,0,128,128);
    puffs.set(color,c);return c;
  }
  const cloud=(color,x,y,r,turn=0)=>{ctx.save();ctx.translate(x,y);ctx.rotate(turn);ctx.drawImage(puff(color),-r,-r,r*2,r*2);ctx.restore();};

  // One explosion is a pure function of its age, so a paused fight holds it still.
  function drawBlast(e){
    const t=e.maxLife-e.life;if(t<0)return;
    const colors=THEMES[e.color],R=150*e.radius,x=e.x,y=e.y,seed=Math.round(e.x)%50;
    ctx.save();ctx.imageSmoothingEnabled=true;
    ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=.75*clamp(1-t/.95);edition.glow(x,FLOOR+4,R*2.9*easeOut(t/.2),R*.42,colors[2]);
    ctx.globalCompositeOperation='source-over';
    // Smoke column behind the fire.
    for(let i=0;i<15;i++){
      const u=(t-.05-i*.018)/1.35;if(u<=0||u>=1)continue;
      const a=(rand(i,seed)-.5)*2,rise=easeOut(u);
      ctx.globalAlpha=.80*Math.min(1,u*9)*(1-u)**.8;
      cloud(colors[4],x+a*R*(.35+.75*rise),y-R*(.05+rand(i,3)*.35+rise*(.55+rand(i,4)*.95)),R*(.30+.46*u),a+u);
    }
    for(let i=0;i<27;i++){
      const life=.42+rand(i,5)*.40,u=(t-i*.007)/life;if(u<=0||u>=1)continue;
      const a=rand(i,seed+6)*Math.PI*2,d=easeOut(u)*R*(.25+rand(i,7)*.72);
      const tone=u<.16?0:u<.42?1:u<.72?2:3;
      ctx.globalAlpha=Math.min(1,(1-u)*2.1);
      cloud(colors[tone],x+Math.cos(a)*d*1.12,Math.min(FLOOR-4,y+Math.sin(a)*d*.72-u*u*R*.62),R*(.23+.30*easeOut(u*1.4))*(1-u*.25),a+u*1.4);
    }
    ctx.globalCompositeOperation='lighter';
    if(t<.42){ctx.globalAlpha=1-t/.42;edition.glow(x,y,R*(.8+t*3),R*(.8+t*3),colors[1]);}
    // Light spikes on the first frames.
    if(t<.20){
      ctx.fillStyle=colors[0];ctx.globalAlpha=.85*(1-t/.20);
      for(let i=0;i<14;i++){
        const a=i*.449+seed,l=R*(1.1+rand(i,8)*1.4)*easeOut(t/.09),w=.035+rand(i,9)*.03;
        ctx.beginPath();ctx.moveTo(x+Math.cos(a-w)*R*.2,y+Math.sin(a-w)*R*.2);ctx.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);ctx.lineTo(x+Math.cos(a+w)*R*.2,y+Math.sin(a+w)*R*.2);ctx.fill();
      }
    }
    // Shock wave: a round front in the air and a wide one on the floor.
    const w=t/.50;
    if(w<1){
      ctx.strokeStyle=colors[0];ctx.globalAlpha=.75*(1-w);ctx.lineWidth=2+16*(1-w);
      ctx.beginPath();ctx.arc(x,y,R*(.3+2.2*easeOut(w)),0,Math.PI*2);ctx.stroke();
      ctx.strokeStyle=colors[1];ctx.lineWidth=3+20*(1-w);
      ctx.beginPath();ctx.ellipse(x,FLOOR+2,R*(.4+3*easeOut(w)),R*(.05+.36*easeOut(w)),0,0,Math.PI*2);ctx.stroke();
    }
    for(let i=0;i<34;i++){
      const life=.5+rand(i,10)*.85,u=t/life;if(u>=1)continue;
      const a=-Math.PI*rand(i,seed+11),v=R*(1.6+rand(i,12)*3.4),px=x+Math.cos(a)*v*easeOut(u)*.8,py=y+Math.sin(a)*v*easeOut(u)*.72+190*u*u;
      ctx.globalAlpha=1-u;ctx.fillStyle=colors[1+i%2];const s=(2.6+rand(i,13)*3.4)*(1-u*.5);
      ctx.fillRect(px-s/2,Math.min(FLOOR,py)-s/2,s,s);
    }
    if(e.color==='thunder'&&t<.55)for(let i=0;i<7;i++){
      ctx.globalAlpha=1-t/.55;const a=-Math.PI*(i+.5)/7,l=R*(1+rand(i,14)*.9);
      drawElectricArc(x,y,x+Math.cos(a)*l,y+Math.sin(a)*l,t+i,5*(1-t/.6),i+3);
    }
    ctx.globalCompositeOperation='source-over';
    // Heavy pieces fly out trailing smoke, bounce once and stay for a moment.
    for(let i=0;i<13;i++){
      const vx=(rand(i,seed+15)-.5)*R*6.4,vy=-(250+rand(i,16)*390)*Math.sqrt(e.radius),g=1150;
      const at=s=>{const land=(-vy+Math.sqrt(vy*vy+2*g*Math.max(0,FLOOR-y)))/g;
        if(s<land)return [x+vx*s,y+vy*s+g*s*s/2];const k=s-land;return [x+vx*(land+k*.35),FLOOR-Math.max(0,120*k-g*k*k/2)];};
      const fade=clamp((1.45-t)*3);if(!fade)continue;
      for(let n=4;n>0;n--){const s=t-n*.028;if(s<=0||t>.7)continue;const [sx,sy]=at(s);ctx.globalAlpha=fade*.26*(1-n/6);cloud(colors[n<3?3:4],sx,sy,5+n*2.4);}
      const [px,py]=at(t),s=(4+rand(i,17)*8)*Math.sqrt(e.radius);
      ctx.globalAlpha=fade;ctx.save();ctx.translate(px,py-s*.4);ctx.rotate(t*(i%2?9:-11)*(t<.7?1:.7/t));
      ctx.fillStyle=e.color==='concrete'?'#9ba19c':'#2b2a30';ctx.beginPath();ctx.moveTo(-s,-s*.5);ctx.lineTo(s*.2,-s);ctx.lineTo(s,-s*.1);ctx.lineTo(s*.5,s*.8);ctx.lineTo(-s*.7,s*.6);ctx.fill();
      ctx.strokeStyle=colors[t<.45?1:3];ctx.lineWidth=1.6;ctx.stroke();ctx.restore();
    }
    ctx.restore();
  }
  function blast(x,y,theme,power=1,delay=0){
    addEffect('blast',x,y,theme,power,BLAST_LIFE);
    effects[effects.length-1].life+=delay;
  }
  // Called once, on the simulation step in which the power lands.
  function impact(c){
    const kind=c.owner.kind,[theme,sound]=SHOWS[kind],x=c.target.x,y=FLOOR-78,d=c.direction,power=c.blocked?.55:1;
    blast(x,y,theme,(kind==='matias'?.8:1.12)*power);
    if(!c.blocked&&kind==='dario'){blast(x-d*140,FLOOR-55,theme,.8,.13);blast(x+d*120,FLOOR-60,theme,.72,.27);blast(x-d*30,FLOOR-165,theme,.95,.40);}
    if(!c.blocked&&kind==='fernando'){blast(x-d*46,FLOOR-50,theme,.7,.12);blast(x+d*20,FLOOR-175,theme,.9,.24);}
    if(!c.blocked&&kind==='linares')blast(x+d*70,FLOOR-130,theme,.7,.16);
    if(!c.blocked&&kind==='primitivo')blast(x+d*90,FLOOR-50,theme,.65,.15);
    if(c.sound){c.sound.duck=.5;if(c.sound.gain)c.sound.gain.gain.value*=.5;}
    startCombatSound(sound);
    screenShake=c.blocked?12:26;addScar(x);debrisBurst(x,FLOOR,16);
  }

  // Portrait cut-in -----------------------------------------------------------
  function drawCutIn(c){
    const f=c.owner,q=1-c.prelude/PRELUDE,colors=THEMES[SHOWS[f.kind][0]],side=f===player?-1:1;
    const enter=easeOut(q/.26),leave=clamp((q-.86)/.14),top=lerp(270,150,enter),bottom=lerp(270,392,enter);
    ctx.save();ctx.fillStyle='rgba(3,5,16,'+.72*enter*(1-leave)+')';ctx.fillRect(0,0,VIEW_WIDTH,VIEW_HEIGHT);
    ctx.globalAlpha=1-leave;ctx.translate(-side*leave*260,0);
    ctx.save();ctx.beginPath();ctx.moveTo(-300,top+26);ctx.lineTo(1260,top-26);ctx.lineTo(1260,bottom-26);ctx.lineTo(-300,bottom+26);ctx.closePath();ctx.clip();
    const band=ctx.createLinearGradient(0,0,VIEW_WIDTH,0),near=side<0?0:1;
    band.addColorStop(near,colors[2]);band.addColorStop(.5,colors[3]);band.addColorStop(1-near,'#0a0b1c');
    ctx.fillStyle=band;ctx.fillRect(-300,0,1560,VIEW_HEIGHT);
    ctx.fillStyle=colors[1];
    for(let i=0;i<26;i++){
      const speed=1300+rand(i)*1500,w=120+rand(i,2)*260,x=((rand(i,3)*1500+q*PRELUDE*speed)%1500)-270;
      ctx.globalAlpha=(1-leave)*(.12+rand(i,4)*.30);ctx.fillRect(side<0?x:VIEW_WIDTH-x-w,140+rand(i,5)*262,w,1+rand(i,6)*4);
    }
    ctx.globalAlpha=1-leave;
    const img=towerPortraits[f.kind],iw=img?.naturalWidth||0,ih=img?.naturalHeight||iw;
    if(iw){
      const h=500,w=h*iw/ih,x=(side<0?245:715)+side*(1-enter)*520-side*q*26;
      ctx.imageSmoothingEnabled=true;ctx.beginPath();ctx.moveTo(x-215,540);ctx.lineTo(x-165,0);ctx.lineTo(x+215,0);ctx.lineTo(x+165,540);ctx.closePath();ctx.clip();
      ctx.drawImage(img,x-w/2,270-h*.40,w,h);
    }
    ctx.restore();
    ctx.lineWidth=6;ctx.strokeStyle=colors[1];
    for(const [y,k] of [[top,1],[bottom,1]]){ctx.beginPath();ctx.moveTo(-300,y+26*k);ctx.lineTo(1260,y-26*k);ctx.stroke();}
    const name=fighterPowers[f.kind].super.toUpperCase(),words=name.split(' '),lines=name.length>14?[words.slice(0,Math.ceil(words.length/2)).join(' '),words.slice(Math.ceil(words.length/2)).join(' ')]:[name];
    const slide=easeOut((q-.12)/.22),tx=(side<0?660:300)-side*(1-slide)*560;
    ctx.textAlign='center';ctx.lineJoin='round';ctx.strokeStyle='#080a16';
    ctx.save();ctx.translate(tx,285);ctx.rotate(-.045);
    ctx.font='400 25px "KP Display", Impact, sans-serif';ctx.lineWidth=7;ctx.fillStyle=colors[1];ctx.strokeText(stats[f.kind].name.toUpperCase(),0,-28-lines.length*24);ctx.fillText(stats[f.kind].name.toUpperCase(),0,-28-lines.length*24);
    ctx.font='400 '+(Math.max(...lines.map(l=>l.length))>12?52:64)+'px "KP Display", Impact, sans-serif';ctx.lineWidth=13;ctx.fillStyle='#fff';
    lines.forEach((line,i)=>{const y=18+(i-(lines.length-1)/2)*60;ctx.strokeText(line,0,y);ctx.fillText(line,0,y);});
    ctx.restore();ctx.restore();
    if(q>.86){ctx.save();ctx.globalAlpha=Math.sin(Math.PI*leave)*.75;ctx.fillStyle=colors[0];ctx.fillRect(0,0,VIEW_WIDTH,VIEW_HEIGHT);ctx.restore();}
  }
  // Letterbox with the power's name, outside the camera so it never shakes.
  function drawFrame(c){
    const q=Math.min(clamp(c.elapsed/.15),clamp((c.duration-c.elapsed)/.2)),h=46*q;
    ctx.save();ctx.fillStyle='#04060f';ctx.fillRect(0,VIEW_HEIGHT-h,VIEW_WIDTH,h);
    ctx.globalAlpha=q;ctx.textAlign='center';ctx.font='400 25px "KP Display", Impact, sans-serif';
    ctx.fillStyle=THEMES[SHOWS[c.owner.kind][0]][1];ctx.fillText(fighterPowers[c.owner.kind].super.toUpperCase(),480,VIEW_HEIGHT-14);ctx.restore();
  }
  // Close on the attacker, open to show both, then punch in on the hit.
  function camera(c){
    if(c.prelude>0)return {zoom:1.16,center:c.owner.x-cameraX};
    const t=c.elapsed,age=t-c.impactAt,mid=(c.owner.x+c.target.x)/2-cameraX,gap=Math.abs(c.owner.x-c.target.x);
    const wide=['dario','linares'].includes(c.owner.kind)?1.04:Math.max(1.04,Math.min(1.28,VIEW_WIDTH/(gap+440)));
    // Heraldo lights his cigarette in close-up.
    if(c.owner.kind==='fernando'&&t>2.26&&t<2.92)return {zoom:1.62,center:c.owner.x-cameraX+c.direction*18};
    if(age>=0)return {zoom:lerp(wide+.20,wide,smoothstep((age-.10)/.5)),center:lerp(c.impactX-cameraX,mid,smoothstep((age-.15)/.6))};
    return {zoom:lerp(1.34,wide,smoothstep((t-.18)/.35)),center:lerp(c.owner.x-cameraX,mid,smoothstep((t-.15)/.35))};
  }

  // Gabriel: the schedule becomes four steel beams --------------------------------
  const TASKS=['EXCAVACIÓN','FUNDACIÓN','MONTAJE','FECHA LÍMITE'];
  function beam(x,y,w,h,color,angle,label,alpha=1){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha=alpha;
    ctx.fillStyle='#0b1226';ctx.fillRect(-w/2-3,-h/2-3,w+6,h+12);
    ctx.fillStyle=color;ctx.fillRect(-w/2,-h/2,w,h);
    ctx.fillStyle='rgba(255,255,255,.42)';ctx.fillRect(-w/2,-h/2,w,h*.20);
    ctx.fillStyle='rgba(8,8,30,.36)';ctx.fillRect(-w/2,h*.24,w,h*.26);ctx.fillRect(-w/2,h/2,w,6);
    ctx.fillStyle='rgba(8,10,30,.55)';for(const s of [-1,1])for(const v of [-.28,.28]){ctx.beginPath();ctx.arc(s*(w/2-h*.22),v*h,h*.07,0,Math.PI*2);ctx.fill();}
    if(Math.cos(angle)<0)ctx.rotate(Math.PI);
    ctx.fillStyle='#fff';ctx.strokeStyle='#0b1226';ctx.lineWidth=h*.12;ctx.lineJoin='round';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='400 '+Math.round(h*.52)+'px "KP Display", Impact, sans-serif';ctx.strokeText(label,0,1,w*.86);ctx.fillText(label,0,1,w*.86);ctx.restore();
  }
  function drawGantt(c){
    const t=c.elapsed,d=c.direction,ox=c.originX-cameraX,x=c.target.x-cameraX,age=t-c.impactAt;
    ctx.save();ctx.fillStyle='rgba(4,6,26,.42)';ctx.fillRect(0,0,VIEW_WIDTH,VIEW_HEIGHT);
    drawSuperAtmosphere(c);
    // Hologram of the plan: it draws itself from the attacker towards the rival.
    const grow=smoothstep(t/.55),fade=clamp((c.impactAt+.25-t)*4);
    if(fade){
      const from=ox-d*150,to=lerp(from,x+d*170,grow),left=Math.min(from,to),right=Math.max(from,to);
      ctx.globalAlpha=.20*fade;ctx.fillStyle='#1d5cff';ctx.fillRect(left,92,right-left,216);
      ctx.globalAlpha=.55*fade;ctx.strokeStyle='#46caff';ctx.lineWidth=1.3;ctx.beginPath();
      for(let i=0;i<=6;i++){ctx.moveTo(left,92+i*36);ctx.lineTo(right,92+i*36);}
      for(let gx=left;gx<=right;gx+=44){ctx.moveTo(gx,92);ctx.lineTo(gx,308);}ctx.stroke();
      const scan=lerp(left,right,(t*.9)%1);ctx.globalAlpha=.9*fade;ctx.strokeStyle='#ff426b';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(scan,84);ctx.lineTo(scan,316);ctx.stroke();
    }
    ctx.globalAlpha=1;
    GANTT_HITS.forEach((bar,i)=>{
      const last=i===3,w=last?300:176,h=last?70:36,qx=ox+d*(i*46-20),qy=126+i*44,travel=last?.17:.24,go=bar.at-travel;
      const pop=easeOut((t-.22-i*.09)/.2);if(pop<=0)return;
      if(t<go){
        // The red one leaves the list early, grows and waits above the rival.
        const lift=last?smoothstep((t-1.30)/.34):smoothstep((t-go+.14)/.14)*.25;
        const px=last?lerp(qx,x,lift):qx-d*lift*160,py=last?lerp(qy,132+Math.sin(t*60)*2*lift,lift):qy+Math.sin(t*5+i)*3;
        beam(px,py,lerp(w*(last?.6:1),w,lift)*pop,lerp(last?36:h,h,lift)*pop,bar.color,0,TASKS[i]);return;
      }
      const aims=[
        {a:[qx-d*40,qy],b:[x-d*w*.45,FLOOR-118],turn:0},
        {a:[x-d*230,40],b:[x-d*56,FLOOR-190],turn:d*.86},
        {a:[x+d*10,FLOOR+130],b:[x+d*4,FLOOR-70],turn:-Math.PI/2},
        {a:[x,132],b:[x,FLOOR-36],turn:0}][i];
      const q=(t-go)/travel;
      if(q<1){
        const at=k=>[lerp(aims.a[0],aims.b[0],k**1.7),lerp(aims.a[1],aims.b[1],k**1.7)];
        for(let n=3;n>=0;n--){const k=clamp(q-n*.13);const [px,py]=at(k);beam(px,py,w,h,bar.color,aims.turn*Math.min(1,q*2),TASKS[i],n?.16*(4-n):1);}
        return;
      }
      // After the blow the beam snaps in two and its halves are thrown aside.
      const s=t-bar.at;if(s>.55)return;
      for(const half of [-1,1])beam(aims.b[0]+half*(w*.25+s*330),aims.b[1]-s*430+s*s*1050,w*.5,h,bar.color,aims.turn+half*s*8,'',clamp(1.6-s*3));
    });
    ctx.restore();
  }

  // Darío: fly-by, target on the floor, nose dive ----------------------------------
  function drawPlane(x,y,width,angle,d,alpha,t){
    edition.prop('regionalPlane',x,y,width,angle,d,alpha,.5);
    ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);ctx.rotate(angle);ctx.scale(d,1);ctx.strokeStyle='rgba(230,245,255,.65)';ctx.lineWidth=2;
    for(const o of [.11,.29]){ctx.beginPath();ctx.ellipse(width*o,width*.012,width*.015,width*(.096+.009*Math.sin(t*105)),0,0,Math.PI*2);ctx.stroke();}
    ctx.restore();
  }
  function drawFlight(c){
    const t=c.elapsed,d=c.direction,x=c.impactX-cameraX,ox=c.originX-cameraX,age=t-c.impactAt;
    ctx.save();ctx.fillStyle='rgba(6,10,28,.34)';ctx.fillRect(0,0,VIEW_WIDTH,VIEW_HEIGHT);
    drawSuperAtmosphere(c);
    if(t<1){ // radio call
      ctx.lineWidth=3;for(let i=0;i<4;i++){const u=(t*2.2+i*.25)%1;ctx.strokeStyle='rgba(153,213,255,'+(1-u)*.9+')';ctx.beginPath();ctx.arc(ox+d*30,FLOOR-165,10+u*46,d>0?-.9:Math.PI-.9,d>0?.9:Math.PI+.9);ctx.stroke();}
    }
    if(t>.45&&t<1.5){ // far away, crossing against the direction of the attack
      const q=(t-.45)/1.05;drawPlane(lerp(x+d*560,ox-d*420,q),128-Math.sin(q*Math.PI)*26,170,-d*.05,-d,1,t);
    }
    if(t>.85&&age<0){ // landing target
      const q=smoothstep((t-.85)/.25),beat=.72+.28*Math.sin(t*24);
      ctx.save();ctx.translate(x,FLOOR+3);ctx.scale(1,.24);ctx.rotate(t*2.4);ctx.globalAlpha=q*beat;ctx.strokeStyle='#ff3b30';ctx.lineWidth=7;
      ctx.setLineDash([46,22]);ctx.beginPath();ctx.arc(0,0,lerp(210,112,q),0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
      ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,48,0,Math.PI*2);for(let i=0;i<4;i++){const a=i*Math.PI/2;ctx.moveTo(Math.cos(a)*30,Math.sin(a)*30);ctx.lineTo(Math.cos(a)*150,Math.sin(a)*150);}ctx.stroke();ctx.restore();
    }
    const dive=.78,q=(t-c.impactAt+dive)/dive;
    if(q>0&&age<.34){
      const at=k=>{const e=k**1.9;return [lerp(x-d*760,x-d*150,e),lerp(-70,FLOOR-118,e)];};
      const [px,py]=at(Math.min(1,q)),width=lerp(330,560,clamp(q)),slide=Math.max(0,age)*430;
      ctx.fillStyle='rgba(0,0,0,'+.5*clamp(q)+')';ctx.beginPath();ctx.ellipse(lerp(x-d*330,x-d*60,clamp(q)),FLOOR+5,60+170*clamp(q),7+15*clamp(q),0,0,Math.PI*2);ctx.fill();
      for(let i=16;i>0;i--){const k=clamp(q)-i*.045;if(k<=0)continue;const [sx,sy]=at(k);ctx.globalAlpha=(1-i/18)*.8;cloud(i<5?THEMES.fire[2]:i<8?THEMES.fire[3]:THEMES.fire[4],sx-d*150,sy-70-i*2,18+i*4.2,i);}
      ctx.globalAlpha=1;ctx.save();ctx.beginPath();ctx.rect(-200,-300,1400,FLOOR+312);ctx.clip();
      drawPlane(px+d*slide*.6,py+slide*.35,width,d*lerp(.42,.56,clamp(q)),d,clamp((.34-age)*5),t);ctx.restore();
      if(age<0){ctx.strokeStyle='rgba(235,245,255,.5)';ctx.lineWidth=2.5;ctx.beginPath();for(let i=0;i<12;i++){const u=(t*5+i*.37)%1,lx=px+(rand(i)-.5)*520-d*u*300,ly=py+(rand(i,2)-.5)*260-u*150;ctx.moveTo(lx,ly);ctx.lineTo(lx-d*90,ly-46);}ctx.stroke();}
    }
    ctx.restore();
  }
  // Wheel, propeller and sheet metal thrown over the explosion.
  function drawWreck(c){
    const s=c.elapsed-c.impactAt;if(s<0||c.blocked)return;
    const x=c.impactX-cameraX;ctx.save();ctx.globalAlpha=clamp((c.duration-c.elapsed)*4);
    for(let i=0;i<5;i++){
      const vx=[-300,250,-120,380,90][i],vy=[-620,-690,-800,-520,-600][i],px=x+vx*s,py=Math.min(FLOOR-14,FLOOR-90+vy*s+760*s*s);
      ctx.save();ctx.translate(px,py);ctx.rotate(s*(i%2?13:-10));
      if(i===0){ctx.fillStyle='#17181d';ctx.beginPath();ctx.arc(0,0,17,0,Math.PI*2);ctx.fill();ctx.fillStyle='#a9b4bf';ctx.beginPath();ctx.arc(0,0,7,0,Math.PI*2);ctx.fill();}
      else if(i===1){ctx.fillStyle='#2a2f38';for(let b=0;b<4;b++){ctx.rotate(Math.PI/2);ctx.fillRect(-4,0,8,44);ctx.fillStyle='#ffce45';ctx.fillRect(-4,36,8,8);ctx.fillStyle='#2a2f38';}}
      else{ctx.fillStyle=i===3?'#1f5fa8':'#e8edf2';ctx.strokeStyle='#38414c';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-26,-7);ctx.lineTo(24,-12);ctx.lineTo(18,9);ctx.lineTo(-20,12);ctx.closePath();ctx.fill();ctx.stroke();}
      ctx.restore();
    }
    ctx.restore();
  }

  // Primitivo catches the container over his head and hurls it from there.
  function containerFrame(c,travel){
    const t=c.elapsed,d=c.direction,tall=bodyTop(c.owner)*1.05,at=edition.hand(c.owner);
    const top=t<.34&&at?at.y+5:FLOOR-tall,x0=(t<.34&&at?at.x:c.originX+d*36)-cameraX-d*16;
    const drop=clamp(t/.13),y0=top-(1-drop*drop)*330+7*Math.sin(clamp((t-.13)/.16)*Math.PI);
    return {x:lerp(x0,c.impactX-cameraX,travel),y:lerp(y0,FLOOR-6,travel**2.1)-Math.sin(travel*Math.PI)*38,angle:d*(-.05*(1-travel)*Math.sin(t*24)+(travel?-.16*Math.sin(travel*Math.PI)+.10*travel:0))};
  }
  // Germán's STOP paddle, painted once: a galvanised pole with the sign bolted on.
  let paddleArt=null;
  function paddle(x,y,angle,scale=1){
    if(!paddleArt){
      paddleArt=document.createElement('canvas');paddleArt.width=180;paddleArt.height=420;const g=paddleArt.getContext('2d');
      const steel=g.createLinearGradient(82,0,98,0);steel.addColorStop(0,'#5d6872');steel.addColorStop(.35,'#eef3f7');steel.addColorStop(1,'#59626b');g.fillStyle=steel;g.fillRect(82,120,16,292);
      g.fillStyle='#1b1d22';g.fillRect(80,300,20,96);g.fillStyle='rgba(255,255,255,.16)';for(let i=0;i<9;i++)g.fillRect(80,306+i*10,20,3);
      const eight=(r,fill)=>{g.beginPath();for(let i=0;i<8;i++){const a=Math.PI/8+i*Math.PI/4;g.lineTo(90+Math.cos(a)*r,90+Math.sin(a)*r);}g.closePath();g.fillStyle=fill;g.fill();};
      const red=g.createLinearGradient(30,20,140,165);red.addColorStop(0,'#ff4a4a');red.addColorStop(.5,'#d3141f');red.addColorStop(1,'#8d0a14');
      eight(88,'#30343b');eight(85,'#f7f7f2');eight(76,red);
      g.save();g.beginPath();g.rect(0,0,180,180);g.clip();g.globalAlpha=.16;g.fillStyle='#fff';g.beginPath();g.moveTo(10,60);g.lineTo(100,0);g.lineTo(150,0);g.lineTo(10,110);g.fill();g.restore();
      g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='900 54px Arial, sans-serif';g.fillText('STOP',90,94);
      for(const v of [34,146]){g.fillStyle='#4a5058';g.beginPath();g.arc(90,v,6,0,7);g.fill();g.fillStyle='#dfe5ea';g.beginPath();g.arc(88.5,v-1.5,3,0,7);g.fill();}
    }
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(scale*.36,scale*.36);ctx.imageSmoothingEnabled=true;ctx.drawImage(paddleArt,-90,-345);ctx.restore();
  }
  // Raised over the head while the area is being closed, then brought down on the rival.
  function drawPaddle(c){
    const t=c.elapsed,d=c.direction,at=edition.hand(c.owner);if(!at||t<.05||c.duration-t<.1)return;
    const fall=clamp((t-c.impactAt+.24)/.14),up=easeOut((t-.08)/.16);
    ctx.save();ctx.translate(-cameraX,0);
    paddle(at.x,at.y,d*(lerp(-1.3,.05+.09*Math.sin(t*9),up)+fall*fall*1.15),1);edition.grip(c.owner,at);ctx.restore();
  }

  // Heraldo: runs in with the can, empties it over the rival, throws it down,
  // steps back, lights up, flicks the cigarette and never looks back --------------
  const CAN=60; // width; the grip of its handle and the tip of its spout, as fractions
  const canPart=(u,v,x,y,angle,d)=>{const k=edition.still('fuel')?.tile,h=CAN*(k?k[3]/k[2]:1),px=d*(u-.31)*CAN,py=(v-.05)*h,s=Math.sin(angle),c=Math.cos(angle);return [x+px*c-py*s,y+px*s+py*c];};
  function moveFernando(c){
    const t=c.elapsed,o=c.owner,d=c.direction,away=Math.max(FIGHTER_LEFT,Math.min(FIGHTER_RIGHT,c.approachX-d*150));
    if(t>1.96)o.x=lerp(c.approachX,away,smoothstep((t-1.96)/.36));
    o.facing=t>3.12?-d:d;
  }
  const fernandoPose=t=>t<.20?16:t<1.02?6+Math.floor(t*11)%2:t<1.86?12:t<1.98?4:t<2.32?6+Math.floor(t*11)%2:t<2.64?19:t<2.90?17:t<3.12?1:15;
  function fernandoMotion(c,m){
    const t=c.elapsed,d=c.direction;
    if(t<1.02){m.rotation=d*.07*clamp((t-.2)*6);return;}
    m.dy=0;
    if(t<1.86){const pour=clamp((t-1.02)/.16);m.rotation=d*(-.10+.16*easeOut(pour)+.025*Math.sin(t*30));m.dx=d*8*easeOut(pour);return;}
    if(t<1.98){m.rotation=d*.10;m.dx=d*10;return;}
    if(t<2.32){m.rotation=-d*.05;m.dy=-Math.abs(Math.sin(t*32))*2.5;return;}
    if(t<2.90){m.dy=Math.sin(t*9)*.8;return;}
    if(t<3.12){const q=clamp((t-2.90)/.10);m.rotation=d*.09*easeOut(q);m.dx=d*9*easeOut(q);}
  }
  // Leans back under the splash; whoever covered in time stays covered.
  const fernandoVictimPose=t=>t>1.26&&t<2.05?3:t>=2.05&&t<2.5?9:0;
  function canState(c){
    const t=c.elapsed,d=c.direction,o=c.owner,floor=FLOOR-19;
    if(t<1.86){
      const at=edition.hand(o);if(!at)return null;
      const tilt=easeOut((t-1.04)/.20),swing=t<.2?.05*Math.sin(t*14):t<1.02?.16*Math.sin(t*34)-.10:0;
      return {x:at.x-cameraX,y:at.y,angle:d*(swing*(1-tilt)+tilt*(.80+.13*Math.sin(t*31))),at,held:true};
    }
    // Thrown down: it spins, bounces twice and stays by the rival's feet.
    const s=t-1.86,from=[c.approachX-cameraX+d*52,FLOOR-186],x=lerp(from[0],c.approachX-cameraX+d*78,Math.min(1,s/.62));
    const g=2600,fall=Math.sqrt(2*(floor-from[1])/g),b1=s-fall,y=b1<0?from[1]+g*s*s/2:floor-Math.max(0,290*b1-g*b1*b1/2)-(b1>.225?Math.max(0,120*(b1-.225)-g*(b1-.225)**2/2):0);
    const turn=d*(.8+Math.min(1,s/.56)*(Math.PI*1.5-.8));
    if(!c.impact)return {x,y,angle:turn,ghost:b1<0?1:0,centre:true};
    const age=c.elapsed-c.impactAt;if(age>1.1)return null;
    return {x:x-d*age*150,y:floor-920*age+950*age*age,angle:turn-d*age*15,centre:true,burnt:true};
  }
  function drawCan(c){
    const s=canState(c),k=edition.still('fuel');if(!s||!k)return;
    const h=CAN*k.tile[3]/k.tile[2],paint=(x,y,angle,alpha)=>{
      ctx.save();ctx.globalAlpha*=alpha;ctx.translate(x,y);ctx.rotate(angle);ctx.scale(c.direction,1);
      ctx.drawImage(k.image,...k.tile,s.centre?-CAN/2:-CAN*.31,s.centre?-h/2:-h*.05,CAN,h);ctx.restore();};
    ctx.save();ctx.imageSmoothingEnabled=true;
    if(s.ghost)for(let i=3;i>0;i--)paint(s.x-c.direction*i*2,s.y-i*15,s.angle-c.direction*i*.28,.16);
    if(!s.held&&!s.burnt){ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(s.x,FLOOR+3,30,5,0,0,Math.PI*2);ctx.fill();}
    if(s.burnt)edition.flame(s.x,s.y+14,70,46,c.elapsed,3);
    paint(s.x,s.y,s.angle,1);ctx.restore();
  }
  // Fuel in the air is one tapering ribbon that breaks into drops where it lands.
  function drawPour(c){
    const t=c.elapsed,d=c.direction,x=c.impactX-cameraX,head=FLOOR-bodyTop(c.target)*(c.target.guarding?.80:.70),start=1.20,end=1.86;
    const wet=clamp((t-start-.12)/.5),gone=c.impact?clamp(1-(t-c.impactAt)*2.5):1;
    if(wet>0&&gone>0){
      const w=22+76*easeOut(wet),shine=ctx.createLinearGradient(0,FLOOR-4,0,FLOOR+14);shine.addColorStop(0,'rgba(255,226,150,.62)');shine.addColorStop(.5,'rgba(160,104,30,.62)');shine.addColorStop(1,'rgba(70,40,14,.55)');
      ctx.save();ctx.globalAlpha=gone;ctx.fillStyle=shine;ctx.beginPath();
      for(let i=0;i<=26;i++){const a=i/26*Math.PI*2,r=1+.13*Math.sin(a*3+1)+.08*Math.sin(a*5+2);ctx.lineTo(x-d*14+Math.cos(a)*w*r,FLOOR+5+Math.sin(a)*w*.115*r);}
      ctx.fill();ctx.strokeStyle='rgba(255,246,214,.55)';ctx.lineWidth=1.4;ctx.beginPath();ctx.ellipse(x-d*24,FLOOR+3,w*.55,w*.045,0,Math.PI*1.05,Math.PI*1.8);ctx.stroke();ctx.restore();
    }
    const can=t<end?canState(c):null;
    if(can&&t>start){
      const [nx,ny]=canPart(.985,.11,can.x,can.y,can.angle,d),grow=clamp((t-start)/.12),last=clamp((t-end+.10)/.10),hx=x-d*12;
      const at=q=>[lerp(nx,hx,q),ny+(head-ny)*(q*.35+q*q*.65)-Math.sin(q*Math.PI)*(7+3*Math.sin(t*31))];
      const left=[],right=[];
      for(let i=0;i<=20;i++){const q=lerp(last,grow,i/20),[px,py]=at(q),r=(4.6-1.6*q)*(1+.30*Math.sin(q*13-t*46))*(q>.96?.6:1);left.push([px-r,py]);right.unshift([px+r,py+r*.4]);}
      ctx.save();const tint=ctx.createLinearGradient(nx,ny,hx,head);tint.addColorStop(0,'rgba(214,150,44,.90)');tint.addColorStop(1,'rgba(255,214,110,.86)');
      ctx.fillStyle=tint;ctx.beginPath();[...left,...right].forEach(([px,py])=>ctx.lineTo(px,py));ctx.fill();
      ctx.strokeStyle='rgba(255,250,224,.85)';ctx.lineWidth=1.3;ctx.beginPath();left.forEach(([px,py])=>ctx.lineTo(px+2,py));ctx.stroke();ctx.restore();
    }
    // Splash on the crown, then drops running off the shoulders.
    ctx.save();ctx.fillStyle='#ffd778';
    if(t>start+.10&&t<end+.12)for(let i=0;i<26;i++){
      const u=(t*3.6+rand(i))%1,a=-Math.PI*rand(i,Math.floor(t*3.6+rand(i))+2),v=60+90*rand(i,4),px=x-d*4+Math.cos(a)*v*u,py=head+Math.sin(a)*v*u*.8+150*u*u,s=1.2+2.4*rand(i,5)*(1-u);
      ctx.globalAlpha=(1-u)*.95;ctx.beginPath();ctx.ellipse(px,py,s,s*1.35,0,0,Math.PI*2);ctx.fill();
    }
    if(t>start+.2&&!c.impact)for(let i=0;i<13;i++){
      const u=(t*1.25+rand(i,6))%1,side=(rand(i,7)-.5)*2,top=head+20+rand(i,8)*54;
      ctx.globalAlpha=.85*Math.sin(Math.PI*u)*clamp((t-start)*3);ctx.beginPath();ctx.ellipse(x+side*28,lerp(top,FLOOR,u*u),1,2.2+u*2.2,0,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
  }
  const bodyTop=f=>edition.bodyHeight(f.kind)||stats[f.kind].height*FIGHTER_SCALE;
  // The cigarette is in the mouth, the lighter in the fist, the fingers over both.
  function drawSmoke(c){
    const t=c.elapsed,d=c.direction,at=edition.hand(c.owner);if(!at||t<2.32||t>=2.90)return;
    const x=at.x,y=at.y;
    ctx.save();
    const mouth=t<2.64?[x-d*20,y-10]:[x-d*9,y+2];
    drawLitCigarette(mouth[0]+d*9,mouth[1],d,d*.05,.62);
    if(t<2.64){
      // Lighter: flame first, held under the tip, then a quick glow on his face.
      const lit=clamp((t-2.38)/.05)*clamp((2.63-t)/.05);
      ctx.fillStyle='#c9ced6';ctx.fillRect(x-3.4,y-13,6.8,11);ctx.fillStyle='#7d8590';ctx.fillRect(x-3.4,y-14.5,6.8,3);
      if(lit>0){ctx.globalAlpha=lit;edition.flame(x,y-13,17,8,t,4);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.34*lit;edition.glow(x-d*10,y-12,46,46,'#ff9a2e');}
      else if(t<2.38){ctx.globalCompositeOperation='lighter';edition.glow(x,y-14,9,9,'#fff0b0');}
    }else{
      ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.8;edition.glow(mouth[0]+d*15,mouth[1],9,9,'#ff5a12');ctx.globalCompositeOperation='source-over';
      for(let i=0;i<9;i++){const u=(t-2.66-i*.018)/.5;if(u<=0||u>1)continue;ctx.globalAlpha=.34*(1-u);cloud('#d9d9de',mouth[0]+d*(22+90*easeOut(u)),mouth[1]+4-26*u+Math.sin(i*2.4)*7,6+22*u,i);}
    }
    ctx.restore();edition.grip(c.owner,at,8);
  }
  function drawFire(c){
    const t=c.elapsed,d=c.direction;
    ctx.save();ctx.fillStyle='rgba(20,6,4,.32)';ctx.fillRect(0,0,VIEW_WIDTH,VIEW_HEIGHT);drawSuperAtmosphere(c);
    const world=paint=>{ctx.save();ctx.translate(-cameraX,0);paint();ctx.restore();},raised=t>=1.02&&t<1.86;
    if(t>.20&&t<1.02)world(()=>{const frame=renderedFighter(c.owner);for(let i=3;i>=1;i--)drawSpriteFrame({...frame,x:frame.x-d*i*20},.06*(4-i),true);});
    world(()=>drawFighter(c.target));
    // Overhead the can passes behind his head, so the face is never hidden.
    if(raised||t>=1.86)drawCan(c);
    world(()=>drawFighter(c.owner));
    if(!raised&&t<1.86)drawCan(c);
    if(t<1.86)world(()=>edition.grip(c.owner));
    drawPour(c);world(()=>drawSmoke(c));
    if(c.impact){
      const age=t-c.impactAt;
      if(age<.12){ctx.fillStyle='rgba(255,209,112,'+(.42*(1-age/.12))+')';ctx.fillRect(0,0,VIEW_WIDTH,VIEW_HEIGHT);}
      drawSuperImpact(c);
    }
    drawFlick(c);drawInferno(c);ctx.restore();
  }
  function drawFlick(c){
    const t=c.elapsed,d=c.direction,q=(t-2.96)/(c.impactAt-2.96);if(q<0||q>1)return;
    const from=c.owner.x-cameraX+d*104,to=c.impactX-cameraX-d*10,at=k=>[lerp(from,to,k),lerp(FLOOR-153,FLOOR-6,k*k)-Math.sin(k*Math.PI)*58];
    ctx.save();ctx.globalCompositeOperation='lighter';
    for(let i=9;i>0;i--){const k=q-i*.03;if(k<0)continue;const [px,py]=at(k);ctx.globalAlpha=(1-i/10)*.7;edition.glow(px,py,8-i*.5,8-i*.5,'#ff6a12');}
    const [x,y]=at(q);ctx.globalAlpha=1;edition.glow(x,y,16,16,'#ffae3a');ctx.restore();
    drawLitCigarette(x,y,d,q*17,.95);
    // Fuel catches a moment before everything goes up.
    if(q>.86)for(let i=0;i<5;i++)drawSiteFlame(to+(i-2)*22,FLOOR,40*(q-.86)/.14+14,26,t,i);
  }
  function drawInferno(c){
    const age=c.elapsed-c.impactAt,x=c.impactX-cameraX;if(age<0)return;
    const strength=(c.blocked?.35:1)*clamp(1.35-age)*Math.min(1,age*9);
    for(let i=-3;i<=3;i++)drawSiteFlame(x+i*30,FLOOR,Math.max(12,(250-Math.abs(i)*52)*strength),62,c.elapsed,i+19);
  }
  // Matías: it really rains.
  function drawRain(c){
    const t=c.elapsed;ctx.save();
    ctx.globalAlpha=.20*clamp(t*3)*clamp((c.duration-t)*3);ctx.fillStyle='#4e8f2a';ctx.fillRect(0,0,VIEW_WIDTH,VIEW_HEIGHT);
    for(let i=0;i<30;i++){
      const s=t-.45-rand(i)*2.3;if(s<0||s>1.1)continue;
      const near=.55+rand(i,2)*.6,x=rand(i,3)*1000-20,floor=FLOOR-40*(1.15-near),y=-40+s*s*900*near;
      if(y<floor)edition.prop('lizard',x,y,52*near,1.2+s*5*(i%2?1:-1),i%2?1:-1,.92,.5);
      else edition.prop('lizard',x+(i%2?1:-1)*(s*150),floor,52*near,Math.sin(t*30+i)*.09,i%2?1:-1,.9*clamp((1.1-s)*4),.6);
    }
    ctx.restore();
  }
  const cues=kind=>['superCharge','powerHit',SHOWS[kind]?.[1],...(['tren','linares'].includes(kind)?['arcShot','arcWhip','arcBody','arcStorm']:[])].filter(Boolean);
  const drawBlasts=()=>{for(const e of effects)if(e.type==='blast')drawBlast(e);};
  const flash=()=>{ // one decaying flash per main explosion, outside the camera
    for(const e of effects)if(e.type==='blast'&&e.radius>=.8){const t=e.maxLife-e.life;if(t>=0&&t<.13){ctx.save();ctx.globalAlpha=.62*(1-t/.13)*Math.min(1,e.radius);ctx.fillStyle=THEMES[e.color][1];ctx.fillRect(0,0,VIEW_WIDTH,VIEW_HEIGHT);ctx.restore();}}
  };
  // Clouds of the explosions these two can set off, prepared before the bell.
  const preparations=kinds=>[...new Set(kinds.flatMap(kind=>THEMES[SHOWS[kind]?.[0]]||[]))].map(color=>()=>puff(color));
  return {PRELUDE,SHOWS,preparations,impact,blast,cues,camera,drawCutIn,drawFrame,drawBlasts,flash,drawGantt,drawFlight,drawWreck,GUARD_WINDOW,containerFrame,paddle,drawPaddle,moveFernando,fernandoPose,fernandoMotion,fernandoVictimPose,drawFire,drawRain};
})();

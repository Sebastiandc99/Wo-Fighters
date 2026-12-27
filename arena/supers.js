"use strict";
// Staging of the 100% powers in the 3D arena: portrait cut-in, camera, layered
// explosions and the longer choreographies. Damage and timing live in game.js.
const superShow = (() => {
  const PRELUDE=.66, BLAST_LIFE=1.55;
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

  // Heraldo: pour, walk away, flick and never look back -----------------------------
  function moveFernando(c){
    const t=c.elapsed,o=c.owner,d=c.direction,away=Math.max(FIGHTER_LEFT,Math.min(FIGHTER_RIGHT,c.approachX-d*165));
    if(t>2.20)o.x=lerp(c.approachX,away,smoothstep((t-2.24)/.52));
    o.facing=t>3.08?-d:d;
  }
  const fernandoPose=t=>t<.24?15:t<1.05?6+Math.floor(t*11)%2:t<2.20?4:t<2.76?6+Math.floor(t*9)%2:t<2.86?9:t<3.08?1:15;
  function drawFlick(c){
    const t=c.elapsed,d=c.direction,q=(t-2.86)/(c.impactAt-2.86);if(q<0||q>1)return;
    const from=c.owner.x-cameraX+d*62,to=c.impactX-cameraX,at=k=>[lerp(from,to,k),lerp(FLOOR-138,FLOOR-8,k*k)-Math.sin(k*Math.PI)*92];
    ctx.save();ctx.globalCompositeOperation='lighter';
    for(let i=9;i>0;i--){const k=q-i*.03;if(k<0)continue;const [px,py]=at(k);ctx.globalAlpha=(1-i/10)*.7;edition.glow(px,py,11-i*.6,11-i*.6,'#ff6a12');}
    const [x,y]=at(q);ctx.globalAlpha=1;edition.glow(x,y,24,24,'#ffae3a');ctx.restore();
    drawLitCigarette(x,y,d,q*17,1.7);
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
  return {PRELUDE,SHOWS,impact,blast,cues,camera,drawCutIn,drawFrame,drawBlasts,flash,drawGantt,drawFlight,drawWreck,moveFernando,fernandoPose,drawFlick,drawInferno,drawRain};
})();

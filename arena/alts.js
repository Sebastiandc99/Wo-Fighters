"use strict";
// Second common powers of the 3D arena, with the same finish as the first ones:
// objects rendered in 3D (arena/props.js), carried in the hand and with weight.
// Art and motion only; movement, reach and damage live in updateAlt, in game.js.
const craft = (() => {
  const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),out=q=>1-(1-clamp(q))**3;
  // Dust and stones of every other move, in place of flat squares.
  function grit(p,x,y){
    if(!workshop.ready())return false;
    if(p.puff===undefined){p.puff=Math.floor(Math.random()*90);p.born=p.life;}
    const age=1-p.life/p.born;ctx.globalAlpha=1;
    if(p.dust)puff(p.puff,x,y,p.size*(1.1+age*2.6),.62*(1-age)*Math.min(1,.3+age*5),p.puff+age);
    else workshop.draw('rock'+p.puff%6,x,y,p.size*2.1,{angle:p.puff+age*(p.puff%2?9:-9),alpha:Math.min(1,p.life*5)});
    return true;
  }
  // Shock wave of light, in place of a drawn circle.
  function wave(e){
    const q=1-e.life/e.maxLife,r=e.radius*(.2+.95*out(q)),flat=e.type==='ground'?.22:1;
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.translate(e.x,e.y);ctx.scale(1,flat);ctx.strokeStyle=e.color;
    for(const [w,a] of [[15,.14],[7,.26],[2.4,.75]]){ctx.globalAlpha=a*(1-q);ctx.lineWidth=w*(1-q*.6);ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.stroke();}
    ctx.restore();if(flat<1&&q<.8)dust(e.x,q*e.maxLife*1.3,e.radius*.7,Math.floor(e.x)%7+2,.3);
  }
  const rand=(i,k=1)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v);};
  const shade=(x,w,a=.40,y=FLOOR+3)=>{ctx.save();ctx.fillStyle='rgba(0,0,0,'+a+')';ctx.beginPath();ctx.ellipse(x,y,Math.max(1,w),Math.max(1,w*.13),0,0,TAU);ctx.fill();ctx.restore();};
  const glow=(x,y,w,h,color,alpha=1)=>{ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=alpha;edition.glow(x,y,w,h,color);ctx.restore();};
  // Volumetric puffs rendered once in white and dyed: dust, cement, smoke.
  const DUST='#cdb894',SMOKE='#a9a7b4',dyed=new Map();
  function dye(n,tone){
    const id=tone+n,t=workshop.frames['smoke'+n];let c=dyed.get(id);
    if(!c){
      if(dyed.size>140)dyed.clear();
      c=document.createElement('canvas');c.width=t[2];c.height=t[3];const g=c.getContext('2d');
      g.drawImage(workshop.sheet,...t,0,0,t[2],t[3]);g.globalCompositeOperation='multiply';g.fillStyle=tone;g.fillRect(0,0,t[2],t[3]);
      g.globalCompositeOperation='destination-in';g.drawImage(workshop.sheet,...t,0,0,t[2],t[3]);
      // Feathered rim: piled puffs melt into each other instead of showing discs.
      g.translate(t[2]/2,t[3]/2);g.scale(t[2]/2,t[3]/2);const soft=g.createRadialGradient(0,0,.12,0,0,1);soft.addColorStop(0,'rgba(0,0,0,1)');soft.addColorStop(.45,'rgba(0,0,0,.78)');soft.addColorStop(.78,'rgba(0,0,0,.22)');soft.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=soft;g.fillRect(-1,-1,2,2);dyed.set(id,c);
    }
    return c;
  }
  // What the first blow raises, prepared before the bell.
  const preparations=()=>[DUST,SMOKE].flatMap(tone=>[0,1,2,3,4,5].map(n=>()=>{if(workshop.ready())dye(n,tone);}));
  function puff(i,x,y,r,alpha,turn=0,tone=DUST){
    if(alpha<=.01||r<=0||!workshop.ready())return;
    const n=((Math.floor(i)%6)+6)%6,t=workshop.frames['smoke'+n],c=dye(n,tone);
    ctx.save();ctx.globalAlpha*=Math.min(1,alpha);ctx.translate(x,y);ctx.rotate(turn);ctx.imageSmoothingEnabled=true;const w=r*2.5,h=w*t[3]/t[2];ctx.drawImage(c,-w/2,-h/2,w,h);ctx.restore();
  }
  // Smoke of every other move: same particles, now with volume.
  function haze(p,x,y,age){
    if(!workshop.ready())return false;
    if(p.puff===undefined)p.puff=Math.floor(Math.random()*90);
    ctx.globalAlpha=1;puff(p.puff,x,y,p.size*(1.05+age*1.35),Math.min(1,p.life*4)*.72*(1-age*.35),p.puff+age*(p.puff%2?.7:-.7),p.color);return true;
  }
  // Stones thrown from a point: a pure function of the age, so a pause holds them.
  function chips(x,y,t,count,power,seed,d=0,life=.75){
    for(let i=0;i<count;i++){
      const u=t/(life*(.7+.3*rand(i,seed)));if(u<=0||u>=1)continue;
      const s=u*life,vx=(rand(i,seed+1)-.5)*power*1.5+d*power*.5,vy=-power*(.5+rand(i,seed+2)*.9),px=x+vx*s,py=Math.min(FLOOR+2,y+vy*s+950*s*s);
      workshop.draw('rock'+(i%6),px,py,(7+rand(i,seed+3)*13),{angle:s*(rand(i,seed+4)-.5)*26,alpha:Math.min(1,(1-u)*4)});
    }
  }
  // Dust kicked along the floor.
  function dust(x,t,size,seed,alpha=.55,d=0){
    for(let i=0;i<7;i++){const u=t/(.45+.3*rand(i,seed));if(u<=0||u>=1)continue;puff(i+seed,x+(rand(i,seed+1)-.5)*size*1.2+(rand(i,seed+2)-.5+d*.4)*size*1.8*out(u),FLOOR-4-size*.32*rand(i,seed+3)*u,size*(.22+.34*u),alpha*(1-u),i+u);}
  }
  const age=f=>f.actionDuration-f.actionTime,mine=(f,kind)=>f.kind===kind&&f.action==='special'&&f.specialStyle==='alt'&&!workCinematic;
  const shot=(f,alt=f.kind)=>projectiles.find(p=>p.style==='alt'&&p.owner===f&&p.alt===alt&&!p.ended);

  // Body ----------------------------------------------------------------------
  // Pose of each hand-made move; -1 leaves the ordinary one.
  function pose(f){
    if(f.kind==='primitivo'&&f.action==='grab'&&f.grabBear&&!grapple&&!f.attackLanded){const t=age(f);return t<f.moveSpec.startup-.03?6+Math.floor(t*15)%2:4;}
    if(f.action!=='special'||f.specialStyle!=='alt'||workCinematic)return -1;
    const t=age(f),spec=ALT_POWERS[f.kind];
    if(f.kind==='angel')return t<.07?9:t<.34?12:t<.50?1:0;
    if(f.kind==='linares')return t<.05?9:t<spec.startup-.04?12:t<spec.startup+.26?8:0;
    if(f.kind==='german')return t<.12?12:t<.44?5:0;
    if(f.kind==='fernando')return t<spec.startup?17:t<spec.startup+.16?4:0;
    if(f.kind==='peluche')return t<.06?9:t<.57?4:0;
    if(f.kind==='gabriel')return f.counterTime>0?9:0;
    if(f.kind==='dario')return t<.12?12:t<.34?1:0;
    if(f.kind==='matias')return t<.10?12:t<.30?4:0;
    if(f.kind==='tren')return f.specialSpawned&&actionProgress(f)<.8?1:9;
    return -1;
  }
  function motion(f,m){
    if(f.kind==='primitivo'&&f.action==='grab'&&f.grabBear&&!grapple&&!f.attackLanded){const t=age(f);m.rotation=f.facing*.12;m.dy=-Math.abs(Math.sin(t*30))*5;return true;}
    if(f.action!=='special'||f.specialStyle!=='alt'||workCinematic)return false;
    const t=age(f),d=f.facing,spec=ALT_POWERS[f.kind],after=t-spec.startup;
    if(f.kind==='tren'&&f.specialSpawned&&after<.34){m.rotation=d*.20;m.scaleX=1.10;m.scaleY=.96;return true;}
    if(f.kind==='linares'){m.dy=t<spec.startup-.04?-22*Math.sin(clamp(t/(spec.startup-.04))*Math.PI):0;m.scaleY=after>-.04&&after<.10?.94:1;return true;}
    if(f.kind==='german'&&after>-.08&&after<.24){const q=Math.sin(clamp((after+.08)/.32)*Math.PI);m.rotation=-d*.07*q;m.dx=d*14*q;return true;}
    if((f.kind==='dario'||f.kind==='matias')&&t<.3){m.rotation=d*lerp(-.12,.10,smoothstep((t-.08)/.1));m.dx=d*lerp(-6,10,smoothstep((t-.08)/.1));return true;}
    if(f.kind==='peluche'&&after>0&&after<.3){m.dx=-d*3*Math.abs(Math.sin(t*50));m.rotation=-d*.03;return true;}
    return false;
  }

  // Ángel: the crane sweeps its ball across the stage ---------------------------
  const BALL=100,EYE=.67; // width, and height of its ring over the centre
  function sweep(p,x){
    const y=lerp(p.prevY,p.y,renderAlpha),lean=p.lean||0,r=BALL*.5,top=-270,h=Math.max(60,y-top),tx=x+Math.sin(lean)*h;
    const eyeX=x+Math.sin(lean)*BALL*EYE,eyeY=y-Math.cos(lean)*BALL*EYE,fast=clamp(Math.abs(p.vx)/800),d=p.direction,high=clamp((FLOOR-88-y)/430);
    shade(x,BALL*.56*(1-high*.6),.52*(1-high*.75));
    // The sling follows the crane, so it bows a little behind the hook.
    const mid=[lerp(tx,eyeX,.5)-d*fast*13+Math.sin(p.age*23)*2.2,lerp(top,eyeY,.5)];
    if(fast>.25)for(let i=3;i>0;i--)workshop.draw('ball',x-p.vx*.013*i,y,BALL,{alpha:.26-.06*i,v:.62,angle:lean});
    const bow=q=>[(1-q)*(1-q)*tx+2*q*(1-q)*mid[0]+q*q*eyeX,(1-q)*(1-q)*top+2*q*(1-q)*mid[1]+q*q*(eyeY+2)];let run=0;
    for(let i=0;i<8;i++){const a=bow(i/8),b=bow((i+1)/8);workshop.run('strap',a[0],a[1],b[0],b[1],21,-run);run+=Math.hypot(b[0]-a[0],b[1]-a[1]);}
    workshop.draw('ball',x,y,BALL,{v:.62,angle:lean});
    // Sewn eye of the sling, passed through the ring of the ball.
    ctx.save();ctx.translate(eyeX,eyeY);ctx.rotate(lean);ctx.lineCap='round';
    for(const [w,color] of [[13,'#4e3506'],[9.5,'#e9a816'],[2,'#ffe08a']]){ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(-3,-20);ctx.lineTo(-3,5);ctx.stroke();}
    ctx.fillStyle='#26282c';ctx.fillRect(-12,-32,24,9);ctx.fillStyle='#8f979f';ctx.fillRect(-12,-32,24,2.5);ctx.restore();
    if(fast>.25){ // air it drags
      ctx.save();ctx.strokeStyle='#fff6e0';ctx.lineCap='round';
      for(let i=0;i<8;i++){const u=(p.age*3.1+rand(i))%1,yy=y+(rand(i,2)-.5)*BALL*.95,len=(34+66*rand(i,3))*fast;ctx.globalAlpha=.42*fast*(1-u);ctx.lineWidth=1.2+1.6*rand(i,4);ctx.beginPath();ctx.moveTo(x-d*(r*.7+u*70),yy);ctx.lineTo(x-d*(r*.7+u*70+len),yy);ctx.stroke();}
      ctx.restore();for(let i=0;i<4;i++){const u=(p.age*2.6+i*.25)%1;puff(i,x-d*(10+u*130),FLOOR-4-12*u,12+28*u,.5*fast*(1-u),i+u*2);}
    }
    if(p.struckAt!==undefined)chips(p.hitX,p.hitY,p.age-p.struckAt,12,330,3,d);
  }

  // Peluche: a hose in his hands lays a slick of fresh concrete ------------------
  const slickFront=p=>lerp(p.originX+p.direction*40,p.x+p.direction*74,smoothstep(p.age/.24));
  function slick(p,x,t,d,fade){
    const run=smoothstep(t/.24),start=p.originX+d*40,front=slickFront(p),slider=fighters.find(f=>f.slide&&f.slide.owner===p.owner);
    const back=slider?p.owner.x+Math.sign(slider.x-p.owner.x)*26:start,left=Math.min(back,front),right=Math.max(back,front),w=right-left;
    if(w>6){
      ctx.save();ctx.beginPath();ctx.rect(left-26,FLOOR-30,w+52,70);ctx.clip();
      const full=Math.abs(x+d*74-start)+44,centre=slider?(left+right)/2:(start+x+d*74)/2;
      ctx.globalAlpha=fade*.5;ctx.fillStyle='#17191a';ctx.beginPath();ctx.ellipse(centre,FLOOR+9,Math.max(full,w+40)/2,12,0,0,TAU);ctx.fill();ctx.globalAlpha=fade;
      workshop.draw('slick',centre,FLOOR+5,Math.max(full,w+40),{flip:d,sy:1.45});
      // Wet shine sliding over it.
      ctx.globalCompositeOperation='lighter';ctx.lineCap='round';ctx.strokeStyle='#e9f2f6';
      for(let i=0;i<9;i++){const q=(i*.37+t*.13)%1,gx=left+w*q,l=14+i%3*15;ctx.globalAlpha=fade*.20*Math.sin(Math.PI*q);ctx.lineWidth=1+i%2*.8;ctx.beginPath();ctx.moveTo(gx,FLOOR+1+i%4*3);ctx.lineTo(Math.min(right,gx+l),FLOOR+1+i%4*3);ctx.stroke();}
      ctx.restore();
    }
    if(run<1||t<.46){dust(front,t-.03,34,5,.30*fade,d);chips(front,FLOOR-3,(t%.16)+.04,5,190,Math.floor(t/.16)+2,d*.6,.30);}
  }
  // Fresh concrete flying from one point to another; q bends the arc.
  function jet(x1,y1,x2,y2,t,flow,width=30,drop=1.7){
    if(flow<=0)return;const pts=[];for(let i=0;i<=18;i++){const q=i/18;pts.push([lerp(x1,x2,q),y1-10*Math.sin(Math.PI*q)*.6+(y2-y1)*q**drop]);}
    ctx.save();ctx.globalAlpha*=flow;ctx.lineCap='round';ctx.lineJoin='round';
    let run=0;for(let i=0;i<18;i++){const a=pts[i],b=pts[i+1];workshop.run('pour',...a,...b,width,t*820-run);run+=Math.hypot(b[0]-a[0],b[1]-a[1]);}
    for(const [w,k] of [[.67,.16],[.37,.20],[.13,.26]]){ctx.strokeStyle='rgba(214,220,214,'+k+')';ctx.lineWidth=w*width;ctx.beginPath();pts.forEach(([a,b])=>ctx.lineTo(a+2,b-4));ctx.stroke();}
    for(let i=0;i<5;i++)puff(i,x2+(rand(i,7)-.5)*50,y2-6-12*rand(i,8),16+12*rand(i,9),.5,t*9+i,'#aeb4b0');
    for(let i=0;i<22;i++){const u=(t*5.5+rand(i))%1,a=(rand(i,2)-.5)*2;ctx.fillStyle=i%3?'#8f9591':'#c3c9c4';ctx.globalAlpha=flow*(1-u*u);ctx.beginPath();ctx.ellipse(x2+a*46*u,y2-(46+30*rand(i,3))*u+70*u*u,2+4*rand(i,4),1.6+3*rand(i,4),a,0,TAU);ctx.fill();}
    ctx.restore();
  }
  // The hose along the floor, up under the arm and into both hands.
  function pipe(f,at,t,flow){
    const d=f.facing,shake=flow*Math.sin(t*95)*1.6,x=at.x+d*3,y=at.y+shake,from=[f.x-d*170,FLOOR+9],mid1=[f.x-d*44,FLOOR+13],mid2=[f.x-d*30,y+34],end=[x+d*4,y+2];
    const bez=q=>{const a=1-q;return [a*a*a*from[0]+3*a*a*q*mid1[0]+3*a*q*q*mid2[0]+q*q*q*end[0],a*a*a*from[1]+3*a*a*q*mid1[1]+3*a*q*q*mid2[1]+q*q*q*end[1]];};
    ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
    for(const [w,color] of [[24,'#08090b'],[20,'#23262b']]){ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(...from);ctx.bezierCurveTo(...mid1,...mid2,...end);ctx.stroke();}
    for(let i=1;i<34;i++){const [ax,ay]=bez(i/34),[bx,by]=bez((i+.35)/34),l=Math.hypot(bx-ax,by-ay)||1,nx=-(by-ay)/l,ny=(bx-ax)/l,wave=1+.07*Math.sin(i*.9-t*42)*flow;
      ctx.strokeStyle='#4a4f57';ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(ax+nx*10.5*wave,ay+ny*10.5*wave);ctx.lineTo(ax-nx*10.5*wave,ay-ny*10.5*wave);ctx.stroke();
      ctx.strokeStyle='rgba(190,206,220,.55)';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(ax+nx*-7,ay+ny*-7);ctx.lineTo(ax+nx*-3,ay+ny*-3);ctx.stroke();}
    // Steel mouth with its orange clamp, pointing at the floor ahead.
    ctx.save();ctx.translate(x,y);ctx.scale(d,1);ctx.rotate(.42);const steel=ctx.createLinearGradient(0,-13,0,13);steel.addColorStop(0,'#eef2f4');steel.addColorStop(.4,'#9aa3aa');steel.addColorStop(1,'#3b4148');
    ctx.fillStyle=steel;ctx.beginPath();ctx.moveTo(0,-12);ctx.lineTo(31,-10);ctx.lineTo(31,10);ctx.lineTo(0,12);ctx.fill();ctx.fillStyle='#24282d';ctx.beginPath();ctx.ellipse(31,0,3.4,10,0,0,TAU);ctx.fill();
    const band=ctx.createLinearGradient(0,-14,0,14);band.addColorStop(0,'#ffb45c');band.addColorStop(.5,'#e06a10');band.addColorStop(1,'#73300a');ctx.fillStyle=band;ctx.fillRect(-3,-14,9,28);ctx.restore();
    edition.grip(f,at,11);ctx.restore();
  }
  function hose(f,p){
    const t=age(f),at=edition.hand(f);if(!at||t<.07||t>.56)return;
    const d=f.facing,on=clamp((t-.07)/.07)*clamp((.56-t)/.06),flow=p?clamp((p.age+.03)/.08)*clamp((.36-p.age)/.07):0;
    ctx.save();ctx.globalAlpha*=on;if(p)jet(at.x+d*30,at.y+7,slickFront(p),FLOOR+2,t,flow);pipe(f,at,t,flow);ctx.restore();
  }

  // Tren: he is the bolt ----------------------------------------------------------
  function dash(p,x){
    const t=p.age,d=p.direction,o=p.owner,from=p.originX,len=Math.abs(x-from),q=clamp(p.life*5),y=FLOOR-104;
    ctx.save();ctx.globalAlpha*=q;
    ctx.save();ctx.globalCompositeOperation='lighter';
    // Ionised air behind him, wide at his back and thin where he left.
    const n=Math.max(2,Math.ceil(len/34));for(let i=0;i<=n;i++){const u=i/n,s=.3+.7*u;ctx.globalAlpha=q*(.10+.30*u);edition.glow(lerp(from,x,u),y,52+30*s,30+92*s,'#2f7dff');}
    ctx.restore();
    drawElectricArc(from,y+6,x+d*14,y-10,t,11,1);drawElectricArc(from,y+40,x,y+52,t+.4,4,2);drawElectricArc(from,y-34,x+d*6,y-58,t+.7,4,3);
    for(let i=0;i*74<len;i++){const gx=x-d*i*74;drawElectricArc(gx,y+30,gx-d*26,FLOOR+3,t+i*.13,2,i+7);electricity.floor(gx,.55-.08*i,95);}
    electricity.orb(x+d*46,y-4,t,26+5*Math.sin(t*70));
    if(t<.16){const r=out(t/.16);ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=1-t/.16;ctx.strokeStyle='#6fc4ff';for(const w of [16,8,2.5]){ctx.globalAlpha*=.6;ctx.lineWidth=w*(1-r)+1;ctx.beginPath();ctx.ellipse(from,y,10+30*r,34+74*r,0,0,TAU);ctx.stroke();}edition.glow(from,y,120,120,'#3f8dff');ctx.restore();}
    dust(from,t,46,4,.5,-d);ctx.restore();
  }
  // Scorched floor where the dash or the earthing passed; it cools down slowly.
  function scorch(x1,x2,heat,alpha){
    ctx.save();ctx.globalAlpha*=alpha;ctx.lineCap='round';ctx.lineJoin='round';const n=Math.max(2,Math.round(Math.abs(x2-x1)/15)),line=()=>{ctx.beginPath();for(let i=0;i<=n;i++)ctx.lineTo(lerp(x1,x2,i/n),FLOOR+4+(rand(Math.round(lerp(x1,x2,i/n)/15),5)-.5)*7*(i%n?1:0));};
    ctx.strokeStyle='rgba(8,8,12,.5)';ctx.lineWidth=2.6;line();ctx.stroke();ctx.globalCompositeOperation='lighter';ctx.strokeStyle='#2f7dff';ctx.globalAlpha*=heat;ctx.lineWidth=7;line();ctx.stroke();ctx.strokeStyle='#e6f7ff';ctx.lineWidth=2;line();ctx.stroke();ctx.restore();
  }

  // Linares: a copper rod driven into the ground lets the current run through it ----
  const ROD=140,RODX=66;
  function earth(p,x,t){
    const r=Math.min(t,.52)*780,front=clamp((.60-t)*8);
    for(const s of [-1,1])scorch(x+s*Math.max(20,r-330),x+s*r,clamp(1-t*1.3),clamp(p.life*4));
    for(const s of [-1,1]){
      for(let i=0;i<9;i++){
        // Eruptions stand still where the wave passed and fade behind it.
        const place=46+i*52,since=t-place/780;if(since<0||since>.24)continue;
        const a=x+s*place,k=1-since/.24,h=(66+rand(i,3)*62)*(.5+.5*k);
        ctx.save();ctx.globalAlpha*=k;drawElectricArc(a,FLOOR+3,a+s*(rand(i,4)-.3)*40,FLOOR-h,t+i*.2,6.5*k+1.5,i+s*3);electricity.floor(a,k,86);ctx.restore();
        glow(a,FLOOR-h*.4,44,h*.8,'#2a6dff',.45*k);chips(a,FLOOR,since,5,300,i+(s>0?20:40),s*.5,.34);dust(a,since,24,i,.34);
      }
      if(front<=0)continue;const a=x+s*r;ctx.save();ctx.globalAlpha*=front;electricity.floor(a,1,130);drawElectricArc(x+s*Math.max(0,r-190),FLOOR+3,a,FLOOR+1,t,8,s+9);electricity.orb(a,FLOOR-10,t,15);ctx.restore();
    }
  }
  function planted(x,t,fade){
    const deep=.30*clamp((t+.04)/.04),shake=Math.sin(t*150)*2.2*clamp(1-t*5);
    ctx.save();ctx.beginPath();ctx.rect(x-90,FLOOR-300,180,303);ctx.clip();workshop.draw('groundrod',x+shake,FLOOR+3+ROD*deep,ROD*.21,{v:1,alpha:fade});ctx.restore();
    if(t<0)return;
    if(t<.42){glow(x,FLOOR-46,46,90,'#4ea4ff',.8*(1-t/.42));for(let i=0;i<3;i++)drawElectricArc(x,FLOOR-88+i*20,x+(rand(i,Math.floor(t*30))-.5)*90,FLOOR+3,t+i,2.4*(1-t/.42)+.6,i);}
    chips(x,FLOOR,t,9,360,6);dust(x,t,46,9,.6);
  }
  function rodInHand(f){
    const t=age(f),end=ALT_POWERS.linares.startup-.04,at=edition.hand(f);if(t>=end&&!f.specialSpawned)planted(f.x+f.facing*RODX,t-ALT_POWERS.linares.startup,1);
    if(!at||t<.03||t>=end)return;
    const q=smoothstep((t-.03)/.07);workshop.draw('groundrod',at.x,at.y,ROD*.21*(.7+.3*q),{v:.18,angle:f.facing*lerp(-1.4,.10,q),flip:f.facing});edition.grip(f,at);
    if(t>.08)drawElectricArc(at.x,at.y-24,at.x+f.facing*18,at.y+86,t,1.8,4);
  }

  // Gabriel: the plan is his shield; whoever touches it gets the corrected beam ------
  function plan(f){
    const t=age(f),left=f.counterTime;if(!(left>0))return;
    const d=f.facing,q=out(t/.10)*clamp(left/.10),x=f.x+d*52,y=FLOOR-104,w=30,h=84*q,skew=16;
    const point=(u,v)=>[x+d*(u*w+v*0),y+v*h-u*skew];
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=q;edition.glow(x,y,92,120,'#1646c8');
    const face=()=>{ctx.beginPath();for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]])ctx.lineTo(...point(u,v));ctx.closePath();};
    const glass=ctx.createLinearGradient(x-w,y-h,x+w,y+h);glass.addColorStop(0,'rgba(90,170,255,.62)');glass.addColorStop(.5,'rgba(20,70,190,.42)');glass.addColorStop(1,'rgba(80,190,255,.60)');ctx.fillStyle=glass;face();ctx.fill();
    ctx.strokeStyle='rgba(140,215,255,.55)';ctx.lineWidth=1;ctx.beginPath();for(let i=-4;i<=4;i++){ctx.moveTo(...point(-1,i/4));ctx.lineTo(...point(1,i/4));}for(let i=-2;i<=2;i++){ctx.moveTo(...point(i/2,-1));ctx.lineTo(...point(i/2,1));}ctx.stroke();
    ctx.restore();ctx.save();ctx.globalAlpha*=q;
    // Bars of the schedule drawn on the glass.
    [['#42caff',-1,.1,-.62],['#ffb13d',-.55,.55,-.22],['#37d67a',-.2,.8,.18],['#ff3263',.05,1,.58]].forEach(([color,a,b,v],i)=>{const g=out((t-.04-i*.03)/.1);if(g<=0)return;ctx.fillStyle=color;ctx.beginPath();for(const [u,k] of [[a,-.10],[lerp(a,b,g),-.10],[lerp(a,b,g),.10],[a,.10]])ctx.lineTo(...point(u*.86,v+k));ctx.fill();});
    ctx.globalCompositeOperation='lighter';const scan=((t*2.6)%1)*2-1;ctx.strokeStyle='#ffffff';ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(...point(-1,scan));ctx.lineTo(...point(1,scan));ctx.stroke();
    ctx.strokeStyle='#8fe0ff';ctx.lineWidth=2.6;face();ctx.stroke();ctx.restore();
  }
  function correct(p){
    const f=p.owner,t=p.age,d=p.direction,at=edition.hand(f),fade=clamp(p.life*6);if(!at)return;
    // Glass that breaks forward and the beam that comes over the shoulder.
    for(let i=0;i<20;i++){const u=t/(.35+.3*rand(i,3));if(u>=1)continue;const px=p.x+d*(20+rand(i,1)*170*out(u)),py=FLOOR-170+rand(i,2)*140-60*u+190*u*u,s=5+rand(i,5)*11;
      ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=(1-u)*.8;ctx.translate(px,py);ctx.rotate(rand(i,4)*6+t*9*(i%2?1:-1));ctx.fillStyle=i%4?'#5fc4ff':'#ff6a90';ctx.beginPath();ctx.moveTo(-s,-s*.4);ctx.lineTo(s*.7,-s*.7);ctx.lineTo(s*.3,s*.8);ctx.fill();ctx.restore();}
    const angle=k=>lerp(-1.25,.30,1-(1-clamp(k/.10))**2)+Math.sin(clamp((k-.10)/.25)*Math.PI*3)*.06*Math.exp(-(k-.10)*7),w=196;
    for(let i=3;i>=0;i--){const k=t-i*.016;if(k<0||i&&t>.18)continue;workshop.draw('beam',at.x,at.y,w,{u:.05,v:.5,flip:d,angle:d*angle(k),alpha:(i?.17:1)*fade});}
    if(t<.17){ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle='#ff3f62';for(let i=0;i<9;i++){const a=angle(t-(i+1)*.006),b=angle(t-i*.006);ctx.globalAlpha=.20*(1-t/.17)*(1-i/9);for(const w of [90,54,22]){ctx.lineWidth=w;ctx.beginPath();ctx.arc(at.x,at.y,126,d>0?a:Math.PI-b,d>0?b:Math.PI-a);ctx.stroke();}}ctx.restore();}
    if(fade>.5)edition.grip(f,at,10);
    if(t>.08)chips(p.hitX,FLOOR-110,t-.08,9,280,8,d);
  }

  // Heraldo: he blows a curtain of thick smoke -----------------------------------
  function curtain(p,x,t,fade,front){
    const grow=out(t/.40);
    ctx.save();
    for(let i=0;i<(mobileRendering?9:15);i++){
      if((i%5<3)===front)continue;
      const k=i+(front?20:0),lift=(t*(.05+.05*rand(k,8))+rand(k,1))%1,sx=(rand(k,2)-.5)*(170+30*Math.sin(t*.8+k))*grow,sy=26+lift*170*grow,r=(38+34*rand(k,3))*(.35+.65*grow)*(.8+.4*lift);
      puff(k,x+sx+Math.sin(t*.9+k)*9,FLOOR-sy,r,(front?.62:.92)*fade*Math.sin(Math.PI*clamp(.12+lift*.88)),k+t*(rand(k,4)-.5)*.6,i%4?SMOKE:'#77758a');
    }
    if(front&&t<.5)for(let i=0;i<10;i++){const u=t/.5,a=i/10*TAU;puff(i,x+Math.cos(a)*130*out(u),FLOOR-70+Math.sin(a)*46*out(u),26+30*u,.5*(1-u),i,SMOKE);}
    if(front){ctx.globalCompositeOperation='lighter';for(let i=0;i<7;i++){const u=(t*.7+rand(i,6))%1;ctx.globalAlpha=fade*.9*(1-u)*clamp(t*4);edition.glow(x+(rand(i,7)-.5)*150+Math.sin(t*3+i)*12,FLOOR-20-150*u,4,4,'#ff7a1e');}}
    ctx.restore();
  }
  function drag(f){ // the puff that feeds it: cigarette at the mouth, then blown forward
    const t=age(f),s=ALT_POWERS.fernando.startup,d=f.facing,at=edition.hand(f);if(!at)return;
    if(t<s){const x=at.x-d*9,y=at.y+2;drawLitCigarette(x+d*9,y,d,d*.05,.62);glow(x+d*17,y,14,14,'#ff6a1a',.7+.3*Math.sin(t*50));edition.grip(f,at,8);}
    else if(t<s+.3){const H=edition.bodyHeight(f.kind);for(let i=0;i<9;i++){const u=(t-s-i*.012)/.26;if(u<=0||u>=1)continue;puff(i,f.x+d*(26+110*out(u)),FLOOR-H*.86+Math.sin(i*2)*9*u+40*u*u,8+30*u,.8*(1-u),i,'#c9c7d2');}}
  }

  // Germán: he sets down a site barrier and kicks it across the floor; the row of
  // cones in front of it goes along, tumbling, and flies apart on the rival ----------
  const FENCE=176,SET=126,CONE=[118,162,206]; // width; places in front of his feet
  const upright=(x,y,angle=0,alpha=1)=>workshop.draw('cone',x,y,66,{v:.5,angle,alpha});
  function stand(x,y,d,tilt,t,alpha){
    shade(x,FENCE*.52,.5*alpha);workshop.draw('barrier',x,y+7,FENCE,{v:.95,angle:tilt,flip:d,alpha});
    const h=FENCE*347/470,c=Math.cos(tilt),s=Math.sin(tilt); // its two lamps blink in turns
    for(const [i,u] of [[0,-.328],[1,.33]]){const on=clamp(Math.sin(t*26+i*Math.PI)*3+.4)*alpha,lx=u*FENCE*d,ly=-h*.90;if(on>.02){glow(x+lx*c-ly*s,y+7+lx*s+ly*c,46,46,'#ff9a1c',.95*on);glow(x+lx*c-ly*s,y+7+lx*s+ly*c,120,90,'#ff8a10',.32*on);}}
  }
  function setDown(f){
    const t=age(f),d=f.facing,start=ALT_POWERS.german.startup;if(f.specialSpawned||t<.02)return;
    const q=clamp((t-.02)/.11),y=FLOOR-150*(1-q*q),alpha=clamp((t-.02)/.05);
    CONE.forEach((gap,i)=>{const k=clamp((t-.03-i*.015)/.10),cx=f.x+d*(SET+gap);shade(cx,24,.4*k);upright(cx,FLOOR-25-120*(1-k*k),0,alpha);});
    stand(f.x+d*SET,y,d,0,t,alpha);if(t>.13)dust(f.x+d*SET,t-.13,70,3,.6);
  }
  function fence(p,x,d,fade){
    const t=p.age,hit=p.struckAt,since=hit===undefined?0:t-hit,lead=x+d*FENCE*.5,from=p.originX+d*SET;
    const tilt=hit===undefined?-d*.035*Math.abs(Math.sin(t*21)):-d*.30*Math.exp(-since*5)*Math.sin(Math.min(Math.PI,since*13)),hop=hit===undefined?-3.5*Math.abs(Math.sin(t*21)):-20*Math.exp(-since*4)*Math.sin(Math.min(Math.PI,since*9));
    CONE.forEach((gap,i)=>{
      const at=from+d*gap,met=p.met?.[i];if(met===undefined){shade(at,24,.4*fade);upright(at,FLOOR-25,0,fade);return;}
      const go=(hit===undefined?t:hit)-met,u=go/.34+i*.3,cx=lead+d*(16+i*20+24*Math.abs(Math.sin(u*Math.PI*.7))),cy=FLOOR-25-(18+i*13)*Math.abs(Math.sin(u*Math.PI))*Math.min(1,go*9),turn=d*go*(8+i*2.5);
      if(hit===undefined){shade(cx,22,.35);for(let k=2;k>0;k--)upright(cx-d*k*11,cy,turn-d*k*.22,.16);upright(cx,cy,turn);return;}
      // Thrown up and over by the blow, until they roll to a stop.
      const vx=d*(150+i*115),vy=-(430-i*70),land=(-vy+Math.sqrt(vy*vy+2*1500*Math.max(0,FLOOR-25-cy)))/1500,air=Math.min(since,land),roll=since>land?Math.min(.35,since-land):0;
      const fx=cx+vx*air+vx*.4*roll*(1-roll),fy=Math.min(FLOOR-25,cy+vy*air+750*air*air);shade(fx,22,.35*fade);upright(fx,fy,turn+d*(air*(9-i)+roll*5),fade);
    });
    if(hit===undefined&&t<.10)for(let i=3;i>0;i--)workshop.draw('barrier',x-d*i*13,FLOOR+7+hop,FENCE,{v:.95,flip:d,alpha:.13});
    stand(x,FLOOR+hop,d,tilt,t,fade);
    if(hit===undefined){
      for(let i=0;i<7;i++){const u=(t*3.2+i/7)%1;puff(i,x-d*(FENCE*.36+u*150),FLOOR-3-20*u,15+30*u,.62*(1-u)*Math.min(1,t*8),i+u*2);}
      chips(lead,FLOOR-2,(t%.14)+.03,4,210,Math.floor(t/.14)+3,d,.30);
      ctx.save();ctx.strokeStyle='#fff3e0';ctx.lineCap='round';for(let i=0;i<7;i++){const u=(t*4+rand(i))%1,yy=FLOOR-12-rand(i,2)*96,l=30+rand(i,3)*60;ctx.globalAlpha=.34*(1-u);ctx.lineWidth=1.2+rand(i,4)*1.6;ctx.beginPath();ctx.moveTo(x-d*(FENCE*.5+u*80),yy);ctx.lineTo(x-d*(FENCE*.5+u*80+l),yy);ctx.stroke();}ctx.restore();
    }else{chips(p.hitX,FLOOR-58,since,14,360,5,d);dust(p.hitX,since,64,7,.7);}
    if(t<.3)dust(p.originX+d*46,t,52,4,.7);
  }

  // Matías: a lizard as long as a dog, that gallops, leaps and bites ------------------
  function lizard(x,y,width,d,run,{angle=0,alpha=1,bite=0}={}){
    const still=edition.still('lizard');if(!still)return;const [sx,sy,sw,sh]=still.tile,h=width*sh/sw,img=greenLizard(still);if(!img)return;
    ctx.save();ctx.globalAlpha*=alpha;ctx.translate(x,y);ctx.rotate(angle);ctx.scale(d,1);ctx.imageSmoothingEnabled=true;
    const kx=img.width/width,ky=img.height/h,bob=u=>Math.sin(run*2+u*3)*h*.035,X=u=>(u-.5)*width,Y=v=>(v-1)*h;
    const part=(u0,v0,u1,v1,px,py,turn)=>{ctx.save();ctx.translate(X(px),Y(py)+bob(px));ctx.rotate(turn);ctx.drawImage(img,u0*width*kx,v0*h*ky,(u1-u0)*width*kx,(v1-v0)*h*ky,X(u0)-X(px),Y(v0)-Y(py),(u1-u0)*width,(v1-v0)*h);ctx.restore();};
    // Far legs first, then tail and trunk in slices, then the near legs.
    const step=Math.sin(run)*.62,back=Math.sin(run+2.4)*.62;
    part(.76,.36,.97,.64,.80,.42,-step*.8);part(.33,.24,.50,.36,.48,.34,back*.3);
    const slices=width>300?64:14;for(let i=0;i<slices;i++){const u=i/slices,w=1/slices,tail=clamp((.36-u)/.36),lift=bob(u)+Math.sin(run*1.0-u*7)*h*.13*tail,top=u>.75?0:0,cut=u<.17?1:u<.36?.60:u<.62?.70:u<.80?.62:.60;
      ctx.drawImage(img,u*width*kx,top,w*width*kx+1,cut*h*ky,X(u),Y(0)+lift-(u>.8?bite*h*.10:0),w*width+.7,cut*h);}
    part(.21,.42,.46,1,.40,.52,back);part(.64,.44,.84,.97,.70,.52,step);
    ctx.restore();
  }
  let green=null;
  function greenLizard(still){
    if(green)return green;const [x,y,w,h]=still.tile;green=document.createElement('canvas');green.width=Math.round(w);green.height=Math.round(h);const g=green.getContext('2d');
    g.drawImage(still.image,x,y,w,h,0,0,w,h);g.globalCompositeOperation='color';g.globalAlpha=.5;g.fillStyle='#5a9a34';g.fillRect(0,0,w,h);
    g.globalAlpha=1;g.globalCompositeOperation='destination-in';g.drawImage(still.image,x,y,w,h,0,0,w,h);return green;
  }
  function hunt(p,x,d,fade){
    const t=p.age;
    if(p.bite!==undefined){ // hanging from the rival by the teeth, shaking
      const v=p.victim,k=t-p.bite,s=Math.sin(k*46)*(1-clamp(k/.5));lizard(v.x-d*(30-4*s),v.y-86+k*k*120,150,d,k*30,{angle:d*(-.95+.16*s),alpha:clamp(p.life*6),bite:1});return;
    }
    const y=lerp(p.prevY,p.y,renderAlpha),air=clamp((FLOOR-14-y)/90);shade(x,64*(1-air*.4),.42*(1-air*.4));
    for(let i=0;i<4;i++){const u=(t*3.4+i*.25)%1;puff(i,x-d*(46+u*70),FLOOR-4-14*u,7+17*u,.42*(1-u)*(1-air),i+u);}
    lizard(x,y+12,156,d,t*26,{angle:-d*clamp(-(p.vy||0)/900,-.45,.45),alpha:fade,bite:air});
  }

  // Primitivo: charge, squeeze, and the ribs complain ----------------------------------
  function charge(f){
    if(f.kind!=='primitivo'||f.action!=='grab'||!f.grabBear||grapple)return;
    const t=age(f),d=f.facing;for(let i=0;i<4;i++){const s=t-i*.075;if(s>0&&s<.4){dust(f.x-d*(18+i*34),s,40,i+3,.55,-d);chips(f.x-d*(18+i*34),FLOOR,s,5,330,i+11,-d*.6,.55);}}
    const q=clamp((t-f.moveSpec.startup)/.08);
    if(t>f.moveSpec.startup&&t<f.moveSpec.startup+.22){ // the clap when the arms close
      const k=(t-f.moveSpec.startup)/.22,at=edition.hand(f),x=(at?.x??f.x+d*66)-d*8,y=(at?.y??FLOOR-150)+6;
      ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1-k;edition.glow(x,y,46+40*k,60+40*k,'#ff9a3c');
      for(let i=0;i<14;i++){const a=i/14*TAU+rand(i),r0=8+44*out(k)+rand(i,2)*10,r1=r0+(8+20*rand(i,3))*(1-k*.6);ctx.strokeStyle=i%3?'#ffd9a0':'#ffffff';ctx.lineWidth=(3-2*k)*(.6+rand(i,4));ctx.beginPath();ctx.moveTo(x+Math.cos(a)*r0*.8,y+Math.sin(a)*r0);ctx.lineTo(x+Math.cos(a)*r1*.8,y+Math.sin(a)*r1);ctx.stroke();}
      ctx.restore();for(let i=0;i<5;i++)puff(i,x+(rand(i,5)-.5)*70*out(k),y+(rand(i,6)-.5)*70*out(k),10+16*k,.4*(1-k),i+k);
    }
  }
  function hug(front){
    if(!grapple?.bear)return;
    const g=grapple,d=g.owner.facing,b=g.target.x+d*6,y=FLOOR-bodyHeight(g.owner)*.72,beat=(g.age*7)%1,n=Math.floor(g.age*7);
    if(!front){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.40*(1-beat);edition.glow(b,y,120+50*beat,130,'#ff6a1c');ctx.restore();return;}
    // Every squeeze sends out a ring, sparks and a tremor through the floor.
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.34*(1-beat);edition.glow(b,y,60+60*out(beat),54+50*out(beat),'#ff7a1c');ctx.globalAlpha=1-beat;
    for(let i=0;i<20;i++){const a=rand(i,n)*TAU,r0=26+(52+34*rand(i,n+5))*out(beat),r1=r0+(8+30*rand(i,n+3))*(1-beat*.5);ctx.strokeStyle=i%3?'#ffb45a':'#fff3cf';ctx.lineWidth=(1.2+2.6*rand(i,n+7))*(1-beat*.7);ctx.beginPath();ctx.moveTo(b+Math.cos(a)*r0,y+Math.sin(a)*r0*.8);ctx.lineTo(b+Math.cos(a)*r1,y+Math.sin(a)*r1*.8);ctx.stroke();}
    ctx.restore();dust(g.owner.x,beat*.4,54,n+2,.45);chips(g.owner.x+d*20,FLOOR,beat*.4,5,190,n+5,0,.4);
  }

  // Darío: the case leaves his fist; see arena/luggage.js -------------------------------
  function wind(f){
    const t=age(f),at=edition.hand(f);if(!at||f.specialSpawned||t<.03)return;
    workshop.draw('suitcase'+String(t<.12?14:0).padStart(2,'0'),at.x,at.y,112,{v:.20,angle:f.facing*lerp(-.9,.6,smoothstep((t-.06)/.12)),flip:f.facing});edition.grip(f,at,9);
  }
  // Ángel gives the order to the crane operator with the raised arm.
  function order(f){const t=age(f),at=edition.hand(f);if(!at||t<.07||t>.34)return;ctx.save();ctx.strokeStyle='#ffd257';ctx.lineCap='round';for(let i=0;i<3;i++){const u=((t-.07)*4+i/3)%1;ctx.globalAlpha=1-u;ctx.lineWidth=3-u*2;ctx.beginPath();ctx.arc(at.x,at.y,12+u*26,-2.5,-.64);ctx.stroke();}ctx.restore();}

  // Entry points -------------------------------------------------------------------------
  const FLOORED=new Set(['peluche','linares']);
  function draw(p,front){
    const x=lerp(p.prevX,p.x,renderAlpha),t=p.age,d=p.direction,fade=Math.min(1,p.life*5);
    ctx.save();ctx.globalAlpha=fade;
    if(p.alt==='angel'){if(front){ctx.globalAlpha=1;sweep(p,x);}}
    else if(p.alt==='peluche'){if(!front)slick(p,x,t,d,fade);}
    else if(p.alt==='linares'){ctx.globalAlpha=1;if(front)planted(p.originX+d*RODX,t,clamp(p.life*5));else earth(p,x,t);}
    else if(p.alt==='tren'){if(!front){ctx.globalAlpha=1;dash(p,x);}}
    else if(p.alt==='fernando'){ctx.globalAlpha=1;curtain(p,x,t,Math.min(1,p.life*1.6),front);}
    else if(!front){}
    else if(p.alt==='gabriel'){ctx.globalAlpha=1;correct(p);}
    else if(p.alt==='german'){ctx.globalAlpha=1;fence(p,x,d,fade);}
    else if(p.alt==='matias'){ctx.globalAlpha=1;hunt(p,x,d,fade);}
    else if(p.alt==='dario')luggage.draw(p,x,lerp(p.prevY,p.y,renderAlpha),fade);
    ctx.restore();
  }
  // Drawn around the fighters: what they hold and what their bodies cause.
  function hands(){
    for(const f of fighters){
      charge(f);if(!mine(f,f.kind))continue;
      if(f.kind==='peluche')hose(f,shot(f));else if(f.kind==='linares')rodInHand(f);else if(f.kind==='gabriel')plan(f);else if(f.kind==='fernando')drag(f);
      else if(f.kind==='german')setDown(f);else if(f.kind==='dario')wind(f);else if(f.kind==='angel')order(f);
    }
    hug(true);
  }
  return {pose,motion,preparations,draw,hands,hug,jet,pipe,haze,grit,wave,lizard,puff,chips,dust,shade,BALL};
})();

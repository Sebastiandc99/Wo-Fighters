"use strict";
// Engine of the finishing scenes of the 3D arena: blood, loose pieces and
// figures that bend. Cartoon gore only; faces are never altered.
const gore = (() => {
  const RED=['#5c0006','#8f000b','#c20a14','#ef3038'],TAU=Math.PI*2;
  let blood=true;
  try{blood=localStorage.getItem('wo-blood')!=='no';}catch(_){}
  function setBlood(on){blood=on;try{localStorage.setItem('wo-blood',on?'yes':'no');}catch(_){}}
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=(t,from,length)=>smoothstep((t-from)/length);
  const rnd=(a,b)=>a+Math.random()*(b-a),hash=(i,k=1)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v);};
  const within=(t,a,b)=>t>=a&&t<b;

  // Blood and loose pieces -------------------------------------------------------
  // Drops are streaks along their own path and big splashes throw ropes that
  // stretch, thin out and break, so nothing reads as a round cartoon blob.
  let drops=[],strands=[],stains=[],pools=[],lens=[],pieces=[],mist=[],puffs=[];
  function reset(){drops=[];strands=[];stains=[];pools=[];lens=[];pieces=[];mist=[];puffs=[];skins.clear();}
  function spray(x,y,count,angle=-Math.PI/2,spread=Math.PI,speed=420,size=1){
    if(!blood)return;
    const limit=mobileRendering?380:860;count*=mobileRendering?.8:1.7;
    for(let i=0;i<count&&drops.length<limit;i++){
      const a=angle+(Math.random()-.5)*spread,v=speed*(.2+Math.random()),big=Math.random();
      drops.push({x:x+rnd(-6,6),y:y+rnd(-6,6),vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:(big<.68?rnd(.5,1.3):big<.95?rnd(1.3,2.5):rnd(2.5,4))*size,tone:Math.floor(Math.random()*3),floor:FLOOR+rnd(-3,24)});
    }
    for(let i=0;i<count/22&&strands.length<(mobileRendering?10:26);i++)rope3(x,y,angle+(Math.random()-.5)*spread*.8,speed*rnd(.55,1.05),rnd(2,4.6)*size);
  }
  function rope3(x,y,angle,speed,width){
    const n=9,points=[],bow=rnd(-.5,.5);
    for(let i=0;i<n;i++){const v=speed*(1-i*.075),a=angle+bow*(i/n)**2+Math.sin(i*1.3)*.05;points.push({x:x-Math.cos(a)*i*3,y:y-Math.sin(a)*i*3,vx:Math.cos(a)*v,vy:Math.sin(a)*v});}
    strands.push({points,width,tone:Math.floor(Math.random()*2)+1,floor:FLOOR+rnd(0,20)});
  }
  function cloud(x,y,count,size=40){
    if(!blood)return;
    for(let i=0;i<count&&mist.length<70;i++)mist.push({x:x+rnd(-1,1)*size,y:y+rnd(-.8,.5)*size,vx:rnd(-230,230),vy:rnd(-210,20),r:size*rnd(.3,.85),life:rnd(.4,.95),max:.95,seed:Math.floor(rnd(0,90))});
  }
  function smoke(x,y,count,size=30,tone='#b9b6bd',up=60,spread=20,power=.7,push=0){
    for(let i=0;i<count&&puffs.length<(mobileRendering?50:110);i++)puffs.push({x:x+rnd(-spread,spread),y:y+rnd(-spread*.5,spread*.5),vx:push*rnd(.7,1.3)+rnd(-46,46)*(push?.3:1),vy:-up*rnd(.5,1.4),r:size*rnd(.6,1.3),life:rnd(.6,1.5),max:1.5,tone,power,seed:Math.floor(rnd(0,90))});
  }
  function pool(x,width,y=FLOOR+8){if(!blood)return;const old=pools.find(p=>Math.abs(p.x-x)<60);if(old)old.goal=Math.max(old.goal,width);else pools.push({x,y,w:6,goal:width});}
  // A few fine specks reach the glass and fade at once; they never hide the scene.
  function splash(count,size=1){
    if(!blood)return;
    for(let i=0;i<count&&lens.length<20;i++){const x=rnd(10,950),y=rnd(60,520);lens.push({x,y,r:(1+Math.random()**3*5)*size,age:0,run:Math.random()<.3?rnd(8,34):0,turn:Math.atan2(y-300,x-480)});}
  }
  function toss(kind,x,y,vx,vy,size=1,extra){if(!blood&&kind.startsWith('meat'))kind='rubble';if(pieces.length<90)pieces.push({kind,x,y,vx,vy,size,turn:rnd(0,6),spin:rnd(-13,13),rest:0,wet:rnd(.4,1.1),...extra});}
  function remains(x,y,force=1,bones=9){
    for(let i=0;i<bones;i++)toss(blood?'bone':'rubble',x+rnd(-20,20),y+rnd(-40,40),rnd(-360,360)*force,rnd(-780,-240)*force,rnd(.6,1.1));
    if(blood)for(let i=0;i<bones*1.4;i++)toss('meat'+Math.floor(Math.random()*3),x+rnd(-16,16),y+rnd(-40,40),rnd(-420,420)*force,rnd(-720,-120)*force,rnd(.5,1.3));
    toss('boot',x,y,rnd(-260,-90)*force,rnd(-620,-380)*force);toss('boot',x,y,rnd(90,260)*force,rnd(-620,-380)*force);
  }
  const DRY=new Set(['helmet','rubble','panel','ash','bulb','clamp','lid','block','cigarette','tag','boot-dry']);
  function step(dt){
    if(!(dt>0))return;
    for(let i=drops.length-1;i>=0;i--){
      const p=drops[i];p.vy+=1350*dt;p.vx*=1-dt*(p.r<1.3?1.6:.6);p.x+=p.vx*dt;p.y+=p.vy*dt;
      if(p.y>=p.floor&&p.vy>0){drops.splice(i,1);if(stains.length<260&&p.r>.9)stains.push({x:p.x,y:p.floor,w:p.r*rnd(1.2,2.8)+Math.min(5,Math.abs(p.vx)*.008),tone:p.tone});}
    }
    for(let i=strands.length-1;i>=0;i--){
      const s=strands[i];for(const p of s.points){p.vy+=1350*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;}
      s.width*=1-dt*.9;
      while(s.points.length&&s.points[0].y>=s.floor){const p=s.points.shift();if(stains.length<260)stains.push({x:p.x,y:s.floor,w:s.width*rnd(1.2,2.4),tone:s.tone});}
      if(s.points.length<3||s.width<.7)strands.splice(i,1);
    }
    for(const p of pools)p.w+=(p.goal-p.w)*(1-Math.exp(-2.1*dt));
    for(let i=mist.length-1;i>=0;i--){const m=mist[i];m.life-=dt;if(m.life<=0){mist.splice(i,1);continue;}m.x+=m.vx*dt;m.y+=m.vy*dt;m.vx*=1-dt*2;m.vy*=1-dt*2;m.r+=dt*70;}
    for(let i=puffs.length-1;i>=0;i--){const p=puffs[i];p.life-=dt;if(p.life<=0){puffs.splice(i,1);continue;}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-dt*1.2;p.vy*=1-dt*.7;p.r+=dt*26;}
    for(let i=lens.length-1;i>=0;i--)if((lens[i].age+=dt)>1.5)lens.splice(i,1);
    for(const p of pieces){
      if(p.rest>2||(p.delay-=dt)>0)continue;
      p.vy+=1400*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.turn+=p.spin*dt;
      const base=FLOOR-3-(p.lift||0);
      if(blood&&(p.wet-=dt)>0&&!DRY.has(p.kind)&&Math.random()<dt*22&&drops.length<700)drops.push({x:p.x,y:p.y,vx:p.vx*.3,vy:p.vy*.3,r:rnd(.8,2.2),tone:1,floor:FLOOR+rnd(-2,18)});
      if(p.y>=base&&p.vy>0){
        p.y=base;p.rest++;p.vy*=-(p.bounce??.36);p.vx*=.55;p.spin*=.45;dustBurst(p.x,FLOOR,1);
        if(p.kind==='slice'){p.goal??=Math.round(p.turn/Math.PI-.5)*Math.PI+Math.PI/2;if(blood)spray(p.x,FLOOR-6,10,-Math.PI/2,2.6,190,.9);}
        if(p.rest>2)p.vx=p.vy=0;
      }
      if(p.goal!==undefined)p.turn+=(p.goal-p.turn)*(1-Math.exp(-14*dt));
    }
  }
  function drawFloor(){
    for(const p of pools){
      const w=p.w,h=w*.16,edge=(k,ox=0,oy=0)=>{ctx.beginPath();for(let i=0;i<=40;i++){const a=i/40*6.2832,q=k*(1+.10*Math.sin(a*3+p.x)+.06*Math.sin(a*5+p.x*2)+.04*Math.sin(a*11+p.x));ctx.lineTo(p.x+ox+Math.cos(a)*w*q,p.y+oy+Math.sin(a)*h*q);}ctx.fill();};
      ctx.fillStyle='rgba(38,0,3,.75)';edge(1.05,0,1.5);
      const g=ctx.createLinearGradient(0,p.y-h,0,p.y+h);g.addColorStop(0,'#8e0810');g.addColorStop(.45,'#650007');g.addColorStop(1,'#3c0004');ctx.fillStyle=g;edge(1);
      ctx.fillStyle='rgba(255,205,205,.20)';ctx.beginPath();ctx.ellipse(p.x-w*.30,p.y-h*.40,w*.34,h*.10,-.04,0,6.29);ctx.fill();ctx.beginPath();ctx.ellipse(p.x+w*.38,p.y+h*.10,w*.16,h*.06,.05,0,6.29);ctx.fill();
    }
    for(let tone=0;tone<4;tone++){ctx.fillStyle=['#3d0004','#5a0006','#74000a','#74000a'][tone];ctx.beginPath();for(const s of stains)if(s.tone===tone){ctx.moveTo(s.x+s.w,s.y);ctx.ellipse(s.x,s.y,s.w,s.w*.27,0,0,6.29);}ctx.fill();}
  }
  function drawDrops(){
    for(const p of puffs){const q=p.life/p.max;craft.puff(p.seed,p.x,p.y,p.r,p.power*Math.min(1,(1-q)*8)*Math.min(1,q*1.7),p.seed+q,p.tone);}
    for(const m of mist){const q=m.life/m.max;craft.puff(m.seed,m.x,m.y,m.r,.36*Math.min(1,q*1.6),m.seed+q,'#8f0a12');}
    ctx.globalAlpha=1;ctx.lineCap='round';ctx.lineJoin='round';
    for(const s of strands){
      const p=s.points,n=p.length;ctx.strokeStyle=RED[s.tone];
      for(let i=1;i<n;i++){const a=p[i-1],b=p[i],gap=Math.hypot(a.x-b.x,a.y-b.y);if(gap>58)continue;ctx.lineWidth=Math.max(.7,s.width*(1-i/n*.75)*Math.min(1,22/(gap+4)));ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}
      ctx.fillStyle=RED[s.tone];ctx.beginPath();ctx.arc(p[0].x,p[0].y,s.width*.72,0,6.29);ctx.fill();
    }
    // Teardrops: a thin tail along the path and a round head.
    for(let tone=0;tone<3;tone++)for(const [from,to,width] of [[0,1.3,1.5],[1.3,2.5,3],[2.5,9,4.8]])for(const [w,l] of [[.45,.024],[1,.006]]){
      ctx.strokeStyle=RED[tone];ctx.lineWidth=width*w;ctx.beginPath();
      for(const p of drops)if(p.tone===tone&&p.r>=from&&p.r<to){ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-p.vx*l-.01,p.y-p.vy*l);}
      ctx.stroke();
    }
    ctx.strokeStyle='rgba(255,190,190,.38)';ctx.lineWidth=1;ctx.beginPath();for(const p of drops)if(p.r>2.5){ctx.moveTo(p.x-1,p.y-1.2);ctx.lineTo(p.x-1.5,p.y-1.4);}ctx.stroke();
  }

  // Loose pieces: 3D renders, except the site helmet, which is a photograph.
  const WIDE={bone:44,skull:36,jaw:26,ribs:66,pelvis:50,meat0:30,meat1:34,meat2:28,boot:36,panel:90,bulb:22,clamp:50,lid:100,bale:96,block:86,cigarette:150,tag:96};
  const helmet=(x,y,w=46,turn=0,d=1)=>edition.prop('helmet',x,y,w,turn,d,1,.5);
  function drawPiece(p){
    if(p.delay>0)return;
    const x=p.x,y=p.y-6*p.size;
    if(p.kind==='helmet')helmet(x,y-4,50*p.size,p.turn);
    else if(p.kind==='slice')figure(p.who.kind,p.who.facing,x,y-4,{pose:p.pose??3,from:p.from,to:p.to,centre:true,turn:p.turn,shade:p.shade,sx:p.sx??1});
    else if(p.kind==='rubble'||p.kind==='ash')workshop.draw('rock'+(Math.floor(p.wet*40)%6),x,y,27*p.size,{angle:p.turn,alpha:1});
    else workshop.draw(p.kind,x,y,(WIDE[p.kind]||40)*p.size,{angle:p.turn,flip:p.flip||1});
  }
  function drawPieces(){pieces.forEach(drawPiece);}
  // A figure is one cut-out drawn in thin slices along its spine, so it can bend,
  // whip and trail. `pivot` is the height (0 feet, 1 head) that stays on x,y;
  // `raw` shows the flesh at a cut: at both ends, or only at 'from' or 'to'.
  // `bend` turns the slices progressively away from it and `wave` ripples them.
  const skins=new Map();
  // Materials a body can turn into, painted over its own picture.
  const COATS={concrete:[['saturation','#808080',1],['multiply','#c4c6c0',1],['soft-light','#ffffff',.35]],char:[['saturation','#606060',.85],['multiply','#2b2421',1]],wax:[['multiply','#f1d9a8',1],['screen','#5a3a10',.6]],hot:[['screen','#ff7a18',.55]],lit:[['screen','#a9c0ff',.62]],xray:[['multiply','#0a1630',1],['screen','#06122c',.8]]};
  function skin(kind,pose,shade){
    const id=kind+':'+pose+':'+(shade||'');let c=skins.get(id);if(c)return c;
    const a=edition.cut(kind,pose);if(!a)return null;
    const k=mobileRendering?1.5:2.2,canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(a.width*k));canvas.height=Math.max(1,Math.round(a.height*k));
    const g=canvas.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(a.image,...a.tile,0,0,canvas.width,canvas.height);
    if(COATS[shade]){
      for(const [mode,color,alpha] of COATS[shade]){g.globalCompositeOperation=mode;g.globalAlpha=alpha;g.fillStyle=color;g.fillRect(0,0,canvas.width,canvas.height);}
      g.globalAlpha=1;g.globalCompositeOperation='destination-in';g.drawImage(a.image,...a.tile,0,0,canvas.width,canvas.height);
    }else if(shade){g.globalCompositeOperation='source-atop';g.globalAlpha=shade==='#fff'?1:.86;g.fillStyle=shade;g.fillRect(0,0,canvas.width,canvas.height);}
    if(skins.size>40)skins.delete(skins.keys().next().value);
    skins.set(id,c={canvas,k,w:a.width,h:a.height,o:a.offset});return c;
  }
  // Where the body is at a given height: [centre, half width] from its own outline.
  function girthAt(c,u){
    const id=Math.round(u*50);c.rows??={};if(c.rows[id])return c.rows[id];
    let row=[c.o+c.w/2,c.h*.10];
    try{
      const y=Math.min(c.canvas.height-1,Math.round((1-u)*c.canvas.height)),d=c.canvas.getContext('2d').getImageData(0,y,c.canvas.width,1).data,at=[];
      for(let i=0;i<c.canvas.width;i++)if(d[i*4+3]>120)at.push(i);
      if(at.length>4){const a=at[Math.floor(at.length*.06)]/c.k,b=at[Math.floor(at.length*.94)]/c.k;row=[c.o+(a+b)/2,Math.min(c.h*.16,(b-a)/2)];}
    }catch(_){}
    return c.rows[id]=row;
  }
  const outline=(who,pose,u)=>{const c=skin(who.kind,pose,null);if(!c)return [0,20];const [x,w]=girthAt(c,u);return [x*who.facing,w];};
  function figure(kind,facing,x,y,{pose=3,turn=0,bend=0,wave=0,phase=0,pivot=0,sx=1,sy=1,girth=null,from=0,to=1,shade=null,alpha=1,centre=false,flash=0,raw=true}={}){
    const c=skin(kind,pose,flash>.1&&!shade?'lit':shade);if(!c)return;
    const H=c.h,p=centre?(from+to)/2:clamp(pivot,from,to),ends=[];
    const slice=(low,high,top,over)=>{const a=Math.max(0,(1-high)*H-over),b=Math.min(H,(1-low)*H+over);if(b<=a)return;const wide=girth?girth((low+high)/2):1;ctx.drawImage(c.canvas,0,a*c.k,c.canvas.width,(b-a)*c.k,c.o*wide,top-((1-high)*H-a),c.w*wide,b-a);};
    const paint=()=>{
      if(!bend&&!wave&&!girth){slice(from,to,-(to-p)*H,0);ends.push([0,-(from-p)*H,0],[0,-(to-p)*H,0]);return;}
      const lean=u=>facing*(bend*(u-p)+wave*Math.sin((u-p)*6+phase)),total=girth?(mobileRendering?34:70)*(sy>1.2?2:1):mobileRendering?9:14;
      for(const way of [-1,1]){
        const limit=way>0?to:from,n=Math.max(1,Math.round(Math.abs(limit-p)*total));if(Math.abs(limit-p)<.004){ends.push([0,0,0]);continue;}
        const du=(limit-p)/n;let px=0,py=0,a=0;
        for(let i=0;i<n;i++){
          const u=p+du*i;a=lean(u+du/2);const len=Math.abs(du)*H,over=1.2+Math.min(7,Math.abs(lean(u+du)-lean(u))*34);
          ctx.save();ctx.translate(px,py);ctx.rotate(a);if(way>0)slice(u,u+du,-len,over);else slice(u+du,u,0,over);ctx.restore();
          px+=Math.sin(a)*len*way;py-=Math.cos(a)*len*way;
        }
        ends.push([px,py,a]);
      }
    };
    ctx.save();ctx.translate(x,y);ctx.rotate(turn);ctx.scale(facing*sx,sy);if(!centre)ctx.translate(0,(pivot-p)*H);ctx.globalAlpha*=alpha;ctx.imageSmoothingEnabled=true;paint();
    if(blood&&raw)[from,to].forEach((cut,i)=>{if(cut<=0||cut>=1||raw===(i?'from':'to'))return;const [ex,ey,a]=ends[i];const [bx,bw]=girthAt(c,cut);ctx.save();ctx.translate(ex,ey);ctx.rotate(a);ctx.translate(bx,0);ctx.fillStyle='#5a0006';ctx.beginPath();ctx.ellipse(0,0,bw,H*.030,0,0,6.29);ctx.fill();ctx.fillStyle='#9c0a12';ctx.beginPath();ctx.ellipse(0,-1,bw*.82,H*.021,0,0,6.29);ctx.fill();ctx.fillStyle='#ecdcc4';ctx.beginPath();ctx.ellipse(0,-1,H*.028,H*.012,0,0,6.29);ctx.fill();ctx.restore();});
    ctx.restore();
  }
  const body=(s,x,y,o)=>figure(s.target.kind,s.target.facing,x,y,o);
  // Springs keep props, bodies and the winner moving after the push is over. The
  // scene names a goal and reads where the spring is; `settle` runs its clock.
  const coil=(s,key)=>s.springs[key]??={x:0,v:0,goal:0,k:240,c:9};
  function follow(s,key,goal,k=240,c=9){const fresh=!s.springs[key],p=coil(s,key);if(fresh)p.x=goal;p.goal=goal;p.k=k;p.c=c;return p.x;}
  const spring=(s,key)=>s.springs[key]?.x??0,kick=(s,key,v)=>{coil(s,key).v+=v;};
  function settle(s,dt){for(const p of Object.values(s.springs))for(let i=0;i<2;i++){p.v+=((p.goal-p.x)*p.k-p.v*p.c)*dt/2;p.x+=p.v*dt/2;}}
  const EASE={line:q=>q,in:q=>q*q,out:q=>1-(1-q)**2,io:q=>q*q*(3-2*q),hit:q=>q**4,back:q=>1+2.7*(q-1)**3+1.7*(q-1)**2};
  function track(t,...keys){
    if(t<=keys[0][0])return keys[0][1];
    for(let i=1;i<keys.length;i++){const [end,value,ease='io']=keys[i];if(t<end){const [start,from]=keys[i-1];return from+(value-from)*EASE[ease]((t-start)/(end-start));}}
    return keys[keys.length-1][1];
  }
  const pause=(s,time)=>{s.hold=Math.max(s.hold,time);};
  const hit=(s,x,y,power,hold=.05+power*.025)=>{
    screenShake=Math.max(screenShake,8+power*8);pause(s,hold);startCombatSound(power>1?'goreCrush':'goreSplat');dustBurst(x,FLOOR,14);
    spray(x,y,40+power*50,-Math.PI/2,2.7,340+power*170,.95+power*.15);cloud(x,y,3+power*3,40+power*12);pool(x,54+power*32);if(power>=1)splash(power*3);
  };
  const shadow=(x,w,a=.42)=>{ctx.fillStyle='rgba(0,0,0,'+a+')';ctx.beginPath();ctx.ellipse(x,FLOOR+4,Math.max(1,w),Math.max(1,w*.13),0,0,6.29);ctx.fill();};
  const walk=(t,rate=8)=>6+Math.floor(t*rate)%2;
  function owner(s,x,y=FLOOR){const o=s.owner;o.x=o.prevX=x;o.y=o.prevY=y;}
  function rope(x1,y1,x2=x1,y2=y1,w=6){for(const [c,k] of [['#26303c',w],['#dce8f3',w*.28]]){ctx.strokeStyle=c;ctx.lineWidth=k;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}}


  // Skeleton of 3D bones, standing on its feet. `wave` lifts one arm, `limp`
  // lets everything swing. Each bone can later be tossed as a loose piece.
  const JOINTS=[ // centre x, height, length, angle (fractions of the height)
    [-.10,.14,.27,1.42],[.10,.14,.27,1.72],[-.085,.37,.25,1.50],[.085,.37,.25,1.64],[-.19,.62,.20,1.85],[.19,.62,.20,1.29],[-.25,.45,.19,1.65],[.25,.45,.19,1.49]];
  function skeleton(s,x,y,t,{wave=0,glow=0,jaw=0,limp=0,turn=0,hat=true}={}){
    const H=s.H;ctx.save();ctx.translate(x,y);ctx.rotate(turn);
    if(glow){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=glow;edition.glow(0,-H*.5,H*.44,H*.64,'#2f8dff');ctx.restore();}
    JOINTS.forEach(([bx,by,l,a],i)=>{
      const sway=limp*Math.sin(t*17+i*1.7)*.30;
      if(wave&&i===5){ctx.save();ctx.translate(.19*H,-.74*H);ctx.rotate(lerp(a,-.55,wave));workshop.draw('bone',l*H*.5,0,l*H*1.12);ctx.restore();return;}
      if(wave&&i===7){const ex=lerp(.24,.19+.19*.85,wave)*H,ey=-lerp(.55,.74+.11,wave)*H;ctx.save();ctx.translate(ex,ey);ctx.rotate(lerp(a,-1.5+Math.sin(t*15)*.45,wave));workshop.draw('bone',l*H*.5,0,l*H*1.12);ctx.restore();return;}
      workshop.draw('bone',bx*H,-by*H,l*H*1.14,{angle:a+sway});
    });
    workshop.draw('pelvis',0,-.505*H,H*.25,{angle:limp*Math.sin(t*13)*.1});workshop.draw('ribs',0,-.665*H,H*.33,{angle:limp*Math.sin(t*15+1)*.12});
    ctx.translate(limp*Math.sin(t*19)*4,-.895*H);ctx.rotate(Math.sin(t*9)*.07+limp*Math.sin(t*21)*.2);
    workshop.draw('jaw',H*.012,H*(.078+.03*jaw),H*.115);workshop.draw('skull',0,0,H*.165);if(hat)helmet(0,-H*.075,H*.25);ctx.restore();
  }
  // The skeleton falls apart where it stands.
  function collapse(s,x,push=1){
    JOINTS.forEach(([bx,by,l])=>toss('bone',x+bx*s.H,FLOOR-by*s.H,rnd(-80,80)*push,rnd(-170,30)*push,l*s.H*1.14/44));
    toss('ribs',x,FLOOR-.66*s.H,rnd(-60,60)*push,-60*push,s.H*.33/66);toss('pelvis',x,FLOOR-.5*s.H,rnd(-60,60)*push,-20,s.H*.25/50);
    toss('skull',x,FLOOR-.9*s.H,rnd(20,60)*push,-210,s.H*.165/36,{bounce:.55});toss('jaw',x,FLOOR-.82*s.H,-rnd(20,60)*push,-140,s.H*.115/26);toss('helmet',x,FLOOR-s.H,-rnd(60,110)*push,-320,1,{bounce:.5});
  }
  // Text of a scene, painted like the rest of the arcade lettering.
  function shout(word,x,y,size=30,color='#fff',pop=1){ctx.save();ctx.translate(x,y);ctx.scale(pop,pop);ctx.textAlign='center';ctx.lineJoin='round';ctx.font='400 '+size+'px "KP Display", Impact, sans-serif';ctx.lineWidth=size*.24;ctx.strokeStyle='#0a0d18';ctx.strokeText(word,0,0);ctx.fillStyle=color;ctx.fillText(word,0,0);ctx.restore();}
  // Rubber stamp that lands from the camera side.
  function stamp(word,x,y,q,color='#e01525',size=41,angle=-.16){
    if(q<=0)return;const k=lerp(3.4,1,clamp(q));ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(k,k);ctx.globalAlpha=clamp(q*1.4);ctx.font='400 '+size+'px "KP Display", Impact, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    const w=word.length*size*.47+44,h=size*1.75;ctx.fillStyle='rgba(255,246,236,.94)';ctx.fillRect(-w/2,-h/2,w,h);ctx.strokeStyle=color;ctx.lineWidth=size*.17;ctx.strokeRect(-w/2+6,-h/2+6,w-12,h-12);ctx.fillStyle=color;ctx.fillText(word,0,3);
    ctx.fillStyle='rgba(255,246,236,.55)';for(let i=0;i<16;i++)ctx.fillRect((hash(i)-.5)*w,(hash(i,2)-.5)*h,2+hash(i,3)*9,1.5);ctx.restore();
  }
  // Wound rope, cable or paper around a standing body between two heights.
  function coils(x,y,H,n,from,to,color,width=.24,t=0){
    ctx.save();ctx.lineCap='round';const whole=Math.floor(n);
    for(let i=0;i<=whole;i++){const part=i<whole?1:n-whole;if(part<=0)continue;const cy=y-H*lerp(from,to,i/Math.max(1,Math.ceil(n)));for(const [w,c,dash] of color){ctx.setLineDash(dash||[]);ctx.lineCap=dash?'butt':'round';ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.ellipse(x,cy,H*width,H*.042,-.10+.05*Math.sin(i*3),-.15,-.15+3.5*part);ctx.stroke();}}
    ctx.restore();
  }
  function crater(x,w,q,wet){
    if(q<=0)return;ctx.save();ctx.translate(x,FLOOR+7);ctx.scale(q,q);ctx.fillStyle='rgba(20,14,12,.55)';ctx.beginPath();ctx.ellipse(0,1,w*1.14,w*.20,0,0,TAU);ctx.fill();
    const g=ctx.createLinearGradient(0,-w*.16,0,w*.16);g.addColorStop(0,'#1b1210');g.addColorStop(1,'#5b4a40');ctx.fillStyle=g;ctx.beginPath();for(let i=0;i<26;i++){const a=i/26*TAU,r=1+.16*(hash(i)-.5);ctx.lineTo(Math.cos(a)*w*r,Math.sin(a)*w*.155*r);}ctx.fill();
    if(wet&&blood){ctx.fillStyle='#5a0006';ctx.beginPath();ctx.ellipse(0,w*.02,w*.82,w*.105,0,0,TAU);ctx.fill();ctx.fillStyle='rgba(255,190,190,.22)';ctx.beginPath();ctx.ellipse(-w*.3,-w*.02,w*.3,w*.018,0,0,TAU);ctx.fill();}
    ctx.strokeStyle='#17100d';ctx.lineWidth=2.2;for(let i=0;i<9;i++){const a=i/9*TAU+.3,r=w*(1.25+.55*hash(i,3));ctx.beginPath();ctx.moveTo(Math.cos(a)*w*.95,Math.sin(a)*w*.15);ctx.lineTo(Math.cos(a+.10)*w*1.15,Math.sin(a+.10)*w*.19);ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r*.17);ctx.stroke();}ctx.restore();
    for(let i=0;i<8;i++){const a=i/8*TAU+.2;workshop.draw('rock'+i%6,x+Math.cos(a)*w*1.12*q,FLOOR+3+Math.sin(a)*w*.17*q,(15+hash(i,5)*17)*q,{angle:i*2});}
  }
  return {RED,clamp,ease,rnd,hash,within,spray,cloud,smoke,pool,splash,toss,remains,step,settle,reset,drawFloor,drawDrops,drawPieces,helmet,figure,body,skin,outline,follow,spring,kick,track,pause,hit,shadow,walk,owner,rope,skeleton,collapse,shout,stamp,coils,crater,setBlood,
    get lens(){return lens;},get pieces(){return pieces;},get blood(){return blood;}};
})();

"use strict";
// Life behind the fight. Every arena has three ambients, each one with its own
// light (arena/stage*b.webp and *c.webp, made by scripts/props3d/ambients.py),
// machines, people and animals. They take turns from one fight to the next.
// Everything is a function of the clock: nothing here touches the rules.
const backdrop = (() => {
  const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=q=>{q=clamp(q);return q*q*(3-2*q);};
  const rnd=(a,b=0)=>{const v=Math.sin(a*127.1+b*311.7+74.7)*43758.5453;return v-Math.floor(v);};
  // tone: colour laid over the objects, and how much of it near and far.
  const AMBIENTS={
    generadores:[{name:'MEDIODÍA EN EL CAMPO',tone:['#1a1a38',.16,.24]},{name:'VIENTO ZONDA',art:'b',tone:['#c08a55',.34,.56]},{name:'GUARDIA NOCTURNA',art:'c',tone:['#060a1e',.52,.70]}],
    planta:[{name:'TURNO DE PRODUCCIÓN',tone:['#2a1c38',.26,.38]},{name:'MONTAJE DE CAÑERÍAS',art:'b',tone:['#2a3550',.12,.22]},{name:'TORMENTA ELÉCTRICA',art:'c',tone:['#05070f',.55,.66]}],
    salinas:[{name:'COSECHA DE SAL',tone:['#4a2a52',.26,.34]},{name:'FLAMENCOS AL AMANECER',art:'b',tone:['#d8c8c0',.05,.16]},{name:'NOCHE ESTRELLADA',art:'c',tone:['#070a20',.50,.62]}]
  };
  const STAGES=Object.keys(AMBIENTS),turn={},art={};
  try{for(const key of STAGES)turn[key]=clamp(parseInt(localStorage.getItem('wo-ambient-'+key),10)||0,0,2);}catch(_){}
  let chosen={stage:'',index:0};
  function picture(key,index){
    const a=AMBIENTS[key][index];if(!a.art)return stageImages[key];
    const id=STAGES.indexOf(key)+a.art;if(!art[id]){art[id]=new Image();art[id].decoding='async';art[id].src='arena/stage'+id+'.webp';}
    return art[id];
  }
  const loaded=image=>!!image?.complete&&image.naturalWidth>0;
  // The one that the next fight in this arena will have.
  function upcoming(key){const index=turn[key]||0;return {image:picture(key,index),name:AMBIENTS[key][index].name};}
  function begin(){
    const key=stageChoice;if(!AMBIENTS[key])return;
    force(turn[key]||0);turn[key]=(chosen.index+1)%3;try{localStorage.setItem('wo-ambient-'+key,turn[key]);}catch(_){}
    picture(key,turn[key]).decode?.().catch(()=>{}); // the next one, while this fight is on
  }
  function force(index){chosen={stage:stageChoice,index};clock=last=0;picture(stageChoice,index);}
  // Until its picture arrives, the arena is shown with its usual light.
  function index(){if(chosen.stage!==stageChoice)return 0;return loaded(picture(stageChoice,chosen.index))?chosen.index:0;}
  const image=()=>picture(stageChoice,index());

  // What the current fight shows, and what it shows until that arrives.
  const pictures=()=>[...new Set([image(),picture(stageChoice,chosen.stage===stageChoice?chosen.index:0)])].map(p=>[p]);

  let clock=0,last=0,t=0,tone=null,toned=new Map(),toneKey='';
  // Objects, tinted with the light of the arena.
  function skin(name,far){
    const id=name+(far?'~':'');if(toned.has(id))return toned.get(id);
    const f=workshop.frames[name];if(!f||!workshop.ready())return null;
    const c=document.createElement('canvas');c.width=f[2];c.height=f[3];const g=c.getContext('2d');g.drawImage(workshop.sheet,...f,0,0,f[2],f[3]);
    g.globalCompositeOperation='source-atop';g.globalAlpha=tone[far?2:1];g.fillStyle=tone[0];g.fillRect(0,0,f[2],f[3]);toned.set(id,c);return c;
  }
  function put(name,x,y,w,{angle=0,flip=1,alpha=1,u=.5,v=1,sy=1,far=false}={}){
    const c=skin(name,far);if(!c)return;const h=w*c.height/c.width;
    ctx.save();ctx.globalAlpha*=alpha;ctx.translate(x,y);if(angle)ctx.rotate(angle);ctx.scale(flip,sy);ctx.drawImage(c,-u*w,-v*h,w,h);ctx.restore();
  }
  // A piece of the arena again, over what has just passed behind it.
  function relay(x,y,w,h){const k=stageRaster?.scale;if(!k)return;ctx.drawImage(stageRaster.surface,(x+80)*k,(y+5)*k,w*k,h*k,x,y,w,h);}
  const trace=p=>{p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();};
  function inside(shape,paint){ctx.save();ctx.beginPath();trace(shape);ctx.clip();paint();ctx.restore();}
  function outside(shape,paint){ctx.save();ctx.beginPath();ctx.rect(-200,-60,1500,700);trace(shape);ctx.clip('evenodd');paint();ctx.restore();}
  const box=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
  const lights=paint=>{ctx.save();ctx.globalCompositeOperation='lighter';paint();ctx.restore();};
  const glow=(x,y,w,h,color,alpha)=>{if(alpha<=.004)return;ctx.globalAlpha=Math.min(1,alpha);edition.glow(x,y,w,h,color);};
  const puffs=new Map();
  function puff(rgb){
    if(!puffs.has(rgb)){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),v=g.createRadialGradient(32,32,0,32,32,32);
      v.addColorStop(0,'rgba('+rgb+',.9)');v.addColorStop(.5,'rgba('+rgb+',.42)');v.addColorStop(1,'rgba('+rgb+',0)');g.fillStyle=v;g.fillRect(0,0,64,64);puffs.set(rgb,c);}
    return puffs.get(rgb);
  }
  const few=n=>mobileRendering?Math.ceil(n*.6):n;
  // A column of smoke or steam: `lean` is how far the wind takes it.
  function plume(x,y,rise,size,count,alpha,{rgb='226,226,232',lean=70,speed=.11,seed=0}={}){
    const sheet=puff(rgb);count=few(count);
    for(let i=0;i<count;i++){const q=(t*speed+i/count+seed)%1,r=size*(.35+q);ctx.globalAlpha=alpha*Math.sin(Math.PI*Math.sqrt(q));ctx.drawImage(sheet,x+q*q*lean+Math.sin(q*9+i*2+t*.3)*size*.14-r,y-q*rise-r,r*2,r*2);}
    ctx.globalAlpha=1;
  }
  // Dust behind wheels that move towards `d`.
  function wake(x,y,d,size,alpha,rgb='206,170,130'){
    const sheet=puff(rgb),n=few(11);for(let i=0;i<n;i++){const q=(t*.9+i/n)%1,r=size*(.18+q*.62);ctx.globalAlpha=alpha*(1-q)*clamp(q*7);ctx.drawImage(sheet,x-d*q*size*3.6-r,y-r*.72-q*size*.30,r*2,r*1.5);}ctx.globalAlpha=1;
  }
  const lamp=(x,y,r,color,seed)=>{const beat=Math.sin(t*(2.1+seed%3)+seed*2)>.96?.25:1;glow(x,y,r,r,color,(.30+.10*Math.sin(t*3+seed))*beat);};
  // A rotating beacon seen from the side.
  const beacon=(x,y,r,color,seed=0)=>lights(()=>{const k=Math.max(0,Math.cos(t*5.2+seed))**5;glow(x,y,r*(.4+k),r*(.4+k),color,.25+.75*k);});
  // Going and coming: x of something that crosses from a to b in `run` seconds of every `period`.
  function pass(period,run,a,b,delay=0){const k=(t+period-delay)%period;return k<run?{x:a+(b-a)*k/run,k,n:Math.floor((t+period-delay)/period)}:null;}

  // --- Machines, people and animals ------------------------------------------
  function truck(x,y,w,d,{load=1,lit=false,far=false,dust='206,170,130',moving=true}={}){
    const s=Math.abs(d),b=moving?Math.sin(t*19+x*.1)*.012*w*.4:0;if(moving&&dust)wake(x-Math.sign(d)*w*.38,y,Math.sign(d),w*.42,.55,dust);
    ctx.save();ctx.globalAlpha=.34;ctx.fillStyle='#120c10';ctx.beginPath();ctx.ellipse(x,y,w*.47*s,w*.035,0,0,TAU);ctx.fill();ctx.restore();
    if(load>0)put('truckload',x-d*w*.155,y-w*.31+b,w*.60,{flip:d,sy:load,far});put('truck',x,y+b,w,{flip:d,far});
    if(lit)lights(()=>{const h=x+d*w*.47,e=Math.sign(d),v=y-w*.13+b;glow(h,v,w*.20,w*.14,'#fff0c4',1);
      for(let i=0;i<5;i++)glow(h+e*w*(.2+i*.34),y-w*(.10-i*.008),w*(.30+i*.10),w*(.05+i*.020),'#ffe9b4',.52-i*.09);
      glow(x-d*w*.46,y-w*.15+b,w*.09,w*.07,'#ff2a18',.95);});
  }
  // Seen from the side: turn 1 looks to its front, -1 to its back.
  const SCOOP=[[0,1,.36,-1.02,.35],[.10,1,.24,-1.22,.05],[.22,1,.34,-1.72,-.85],[.34,1,.66,-1.62,-1.05],[.50,-1,.80,-1.25,-1.0],[.58,-1,.80,-1.02,-.80],[.68,-1,.80,-.96,.75],[.76,-1,.80,-1.0,.60],[.92,1,.56,-.95,.40],[1,1,.36,-1.02,.35]];
  function digger(x,y,k,d,q,{far=false,lit=false}={}){
    let i=0;while(i<SCOOP.length-2&&q>SCOOP[i+1][0])i++;const [a,b]=[SCOOP[i],SCOOP[i+1]],f=ease((q-a[0])/(b[0]-a[0])),[,way,boom,stick,bucket]=a.map((v,n)=>lerp(v,b[n],f)),full=q>.20&&q<.62;
    const side=d*(Math.abs(way)<.28?(way<0?-.28:.28):way);
    ctx.save();ctx.globalAlpha=.36;ctx.fillStyle='#120c10';ctx.beginPath();ctx.ellipse(x,y,k*2.3,k*.22,0,0,TAU);ctx.fill();ctx.restore();
    put('digtracks',x,y,k*3.64,{far});
    ctx.save();ctx.translate(x,y-k*.92+Math.sin(t*31)*.02*k);ctx.scale(side,1);
    const bx=k*.35,by=-k*.62,tx=bx+k*(5*Math.cos(boom)-.55*Math.sin(boom)),ty=by-k*(5*Math.sin(boom)+.55*Math.cos(boom)),sx=tx+k*2.7*Math.cos(stick),sy=ty-k*2.7*Math.sin(stick);
    ctx.save();ctx.translate(sx,sy);ctx.rotate(-(bucket));if(full){ctx.fillStyle=index()===2?'#8389a4':'#e2dadd';ctx.beginPath();ctx.ellipse(k*.45,k*.62,k*.52,k*.62,.2,0,TAU);ctx.fill();}ctx.restore();
    put('digbucket',sx,sy,k*1.20,{u:.10,v:.05,angle:-bucket,far});put('digstick',tx,ty,k*3.16,{u:.095,v:.66,angle:-stick,far});put('digboom',bx,by,k*5.6,{u:.054,v:.856,angle:-boom,far});put('dighouse',-k*.33,0,k*3.48,{far});
    if(lit)lights(()=>{glow(k*1.35,-k*1.75,k*1.1,k*.8,'#fff3cf',1);glow(k*3.0,-k*.9,k*3.2,k*1.6,'#ffe7b0',.30);});ctx.restore();
    // The salt falls inside the box: no further than its edge.
    if(q>.58&&q<.76){ctx.fillStyle=index()===2?'#a5abc2':'#f3efee';for(let n=0;n<14;n++){const u=((q-.58)*9+n/14)%1,v=y-k*.92+sy+k*(.5+u*2);if(v>y-k*1.98)continue;ctx.globalAlpha=.8*(1-u*.4);ctx.fillRect(x+side*(sx+k*(.2+rnd(n)*.9)),v,k*.13,k*.20);}ctx.globalAlpha=1;plume(x+side*(sx+k*.5),y-k*1.2,k*1.6,k*1.3,5,.30,{rgb:'240,236,236',lean:18,speed:.8});}
    return x+side*sx;
  }
  // Someone walking `far` units along a line: the feet do not slide.
  function walker(x,y,h,d,gone){const w=h*2.15/1.9*200/320,f=gone<0?0:5-Math.floor(gone/(1.08*h/1.9)*6)%6;put('walk'+f,x,y,w,{flip:d,u:.463,v:.956});}
  function arcOn(at,seed){return Math.sin(at*2.3+seed*5)+.5*Math.sin(at*5.1+seed)>-.35;}
  function weld(x,y,seed,power=1,fall=90){
    const on=arcOn(t,seed),flick=on?.55+.45*rnd(Math.floor(t*38),seed):0;
    lights(()=>{
      if(on){glow(x,y,74*power*flick,60*power*flick,'#5f9dff',.55);glow(x,y,20*power,20*power,'#cfe6ff',flick);glow(x,y,8*power,8*power,'#ffffff',1);}
      ctx.lineCap='round';const n=few(22),life=.75;
      for(let i=0;i<n;i++){const k=t/life+i/n,id=Math.floor(k),q=k-id;if(!arcOn(t-q*life,seed))continue;const a=-Math.PI*rnd(id,i),v=26+70*rnd(id,i+40),px=Math.cos(a)*v,py=Math.sin(a)*v*.75;
        const at=u=>[x+px*u*life,y+py*u*life+fall*u*u*life*1.6],[x0,y0]=at(Math.max(0,q-.07)),[x1,y1]=at(q);ctx.globalAlpha=(1-q)*.95;ctx.strokeStyle=q<.35?'#fff0b8':q<.7?'#ffb347':'#ff6a1e';ctx.lineWidth=1.5*power*(1-q*.5);ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();}
    });
    return flick;
  }
  function insects(x,y,r,n){ctx.fillStyle='#fff6d8';for(let i=0;i<n;i++){const a=t*(1.7+rnd(i)*2.6)+i*2.1,b=t*(2.3+rnd(i,2)*2)+i;ctx.globalAlpha=.45+.4*Math.sin(t*23+i*3);ctx.fillRect(x+Math.cos(a)*r*(.3+.7*rnd(i,3)),y+Math.sin(b)*r*.7*(.3+.7*rnd(i,4)),1.5,1.5);}ctx.globalAlpha=1;}
  function twinkle(points){lights(()=>{ctx.fillStyle='#eef3ff';points.forEach(([x,y],i)=>{const k=Math.max(0,Math.sin(t*(1.1+rnd(i)*1.6)+i*2))**3;ctx.globalAlpha=k*.95;ctx.fillRect(x-.8,y-.8,1.7,1.7);ctx.globalAlpha=k*.45;ctx.fillRect(x-3.4*k,y-.3,6.8*k,.7);ctx.fillRect(x-.3,y-3.4*k,.7,6.8*k);});});}
  function shooting(period,lines,seed=0){
    const n=Math.floor(t/period),q=(t-n*period-rnd(n,seed)*(period-1.2))/.7;if(q<0||q>1)return;const [x0,y0,x1,y1]=lines[Math.floor(rnd(n,seed+3)*lines.length)],a=[lerp(x0,x1,q),lerp(y0,y1,q)],p=Math.max(0,q-.38),b=[lerp(x0,x1,p),lerp(y0,y1,p)];
    lights(()=>{const g=ctx.createLinearGradient(a[0],a[1],b[0],b[1]);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(150,180,255,0)');ctx.globalAlpha=Math.sin(Math.PI*q);ctx.strokeStyle=g;ctx.lineWidth=1.9;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();glow(a[0],a[1],7,7,'#cfe0ff',.9*Math.sin(Math.PI*q));});
  }
  function beam(x,y,toX,toY,spread,color,alpha){
    const g=ctx.createLinearGradient(x,y,toX,toY);g.addColorStop(0,'rgba('+color+',.9)');g.addColorStop(1,'rgba('+color+',0)');ctx.fillStyle=g;for(let i=1;i<=5;i++){const s=spread*(.28+i*.18);ctx.globalAlpha=alpha/5*1.4;ctx.beginPath();ctx.moveTo(x-2,y);ctx.lineTo(toX-s,toY);ctx.lineTo(toX+s,toY);ctx.lineTo(x+2,y);ctx.fill();}ctx.globalAlpha=1;
  }
  const vent=(x,y,w,speed)=>put('vent'+Math.floor(t*speed*18*4/TAU)%4,x,y,w,{v:.90});

  // --- Generators -------------------------------------------------------------
  const PANELS=[[435,322],[528,232],[780,229],[665,343]],PLAIN=box(-90,60,474,266),SLATS=[[640,196,34,8],[640,208.5,34,8],[640,221,34,7]];
  // What crosses the plain is seen through the wire fence.
  function plain(paint,x0,x1,y0,y1){
    inside(PLAIN,()=>{paint();
      if(y1>y0){x0=Math.floor(x0/9.6)*9.6;ctx.lineWidth=.9;ctx.strokeStyle=index()===2?'#5d6c93':'#5b4a42';ctx.globalAlpha=.44;ctx.beginPath();const h=y1-y0;ctx.save();ctx.rect(x0,y0,x1-x0,h);ctx.clip();ctx.beginPath();
        for(let x=x0-h;x<x1+h;x+=9.6){ctx.moveTo(x,y0);ctx.lineTo(x+h,y1);ctx.moveTo(x+h,y0);ctx.lineTo(x,y1);}ctx.stroke();ctx.restore();ctx.globalAlpha=1;}
      for(const x of [-43.5,-31,140,152,309,320])if(x+13>x0&&x<x1)relay(x,206,10.5,120);if(y0<325&&y1>214)relay(x0,214.6,x1-x0,7);if(x1>322)relay(322,250,62,76);});
  }
  function fan(speed){
    for(const [x,y,w,h] of SLATS)inside([[x+1,y],[x+w,y],[x+w,y+h],[x+4,y+h]],()=>{ctx.fillStyle='rgba(8,8,12,.75)';ctx.fillRect(x-2,y-1,w+4,h+2);put('fan',657,212,44,{angle:t*speed,v:.5,alpha:.85});ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(x-2,y-1,w+4,2.6);});
  }
  function exhaust(rgb,alpha,lean){const beat=.8+.2*Math.sin(t*13);plume(862,163,92,20*beat,9,alpha,{rgb,lean,speed:.26});}
  function mills(speed,far){[[52,212,128,.0],[196,209,104,.9],[318,207,86,1.9]].forEach(([x,y,h,a],i)=>{put('milltower',x,y,h*12/230*1.0,{far:true});put('millblades',x,y-h*.985,h*1.10,{v:.575,angle:t*speed*(1+i*.13)+a,far:true});});}
  const GENERATORS=[
    ()=>{
      let p=pass(17,12,-190,440,2);
      if(p){const w=146,x=p.x;plain(()=>{wake(x-w*.36,284,1,70,.75,'232,198,156');put('pickup',x,286+Math.sin(t*21)*.7,w,{});beacon(x+w*.02,231,13,'#ff8a1e');},x-w*2.0,x+w*.6,221,322);}
      p=pass(13,11,440,-120,0);if(p)plain(()=>truck(p.x,215,74,-1,{load:0,far:true,dust:'222,186,146'}),p.x-46,p.x+46,0,0);
      p=pass(13,11,-130,440,6.5);if(p)plain(()=>truck(p.x,213,68,1,{load:1,far:true,dust:'222,186,146'}),p.x-42,p.x+42,0,0);
      fan(9);exhaust('44,42,48',.62,64);vent(584,96,19,3);
      const g=(t*.16)%1.6-.3;inside(PANELS,()=>lights(()=>{const x=430+g*420,v=ctx.createLinearGradient(x-70,0,x+70,40);v.addColorStop(0,'rgba(190,220,255,0)');v.addColorStop(.5,'rgba(225,240,255,.55)');v.addColorStop(1,'rgba(190,220,255,0)');ctx.fillStyle=v;ctx.fillRect(400,220,400,130);}));
      const c=(t+9)%34,d=Math.floor((t+9)/34)%2?-1:1;if(c<26){const x=d>0?-110+c*46:1070-c*46,y=112+Math.sin(c*.42)*15;outside([[470,-60],[486,-60],[486,96],[612,102],[612,240],[402,240],[402,131],[470,106]],()=>put('condor',x,y,56,{flip:d,v:.5,angle:d*Math.cos(c*.42)*-.09,sy:1+.16*Math.max(0,Math.sin(c*1.5))*Math.sin(c*9),far:true}));}
      lights(()=>{if(Math.sin(t*4)>.2)glow(822,186,11,11,'#ff4b36',.8);});
    },
    ()=>{
      plain(()=>{mills(3.1);const c=(t*13)%520,x=-60+c,n=few(40),sheet=puff('230,188,134');
        for(let i=0;i<n;i++){const q=i/n,r=(6+q*27),a=t*(7-q*3)+i*1.7,h=q*128;ctx.globalAlpha=.62*(1-q*.80);ctx.drawImage(sheet,x+Math.sin(t*1.1+q*2.6)*q*26+Math.cos(a)*r*.62-r,212-h-r*.7,r*2,r*1.5);}ctx.globalAlpha=1;
        for(let i=0;i<9;i++){const a=t*8+i*.7,q=(i/9+t*.16)%1;ctx.fillStyle='#7a5430';ctx.globalAlpha=.7;ctx.fillRect(x+Math.cos(a)*(6+q*22)+q*14,210-q*100,2.2,1.6);}ctx.globalAlpha=1;},-90,400,0,0);
      // Windsock on the corner post.
      const wx=315,wy=164;ctx.strokeStyle='#6d5a48';ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(wx,212);ctx.lineTo(wx,wy-6);ctx.stroke();
      for(let i=6;i>=0;i--){const seg=j=>[wx+3+j*8.6,wy+Math.sin(t*9-j*.9)*j*.75+j*.4,6.4-j*.55],[x0,y0,r0]=seg(i),[x1,y1,r1]=seg(i+1);ctx.fillStyle=i%2?'#d9c3a2':'#c4501c';ctx.beginPath();ctx.moveTo(x0,y0-r0);ctx.lineTo(x1+.4,y1-r1);ctx.lineTo(x1+.4,y1+r1);ctx.lineTo(x0,y0+r0);ctx.fill();ctx.fillStyle='rgba(60,30,10,.28)';ctx.beginPath();ctx.moveTo(x0,y0+r0*.1);ctx.lineTo(x1+.4,y1+r1*.1);ctx.lineTo(x1+.4,y1+r1);ctx.lineTo(x0,y0+r0);ctx.fill();}
      fan(9);exhaust('120,96,74',.40,150);vent(584,96,19,9);
      const roll=(period,run,y,w,delay,hop)=>{const p=pass(period,run,-120,1080,delay);if(!p)return;const k=p.k*hop,h=Math.abs(Math.sin(k))*w*.55;ctx.globalAlpha=.30*(1-h/w*.7);ctx.fillStyle='#2a1608';ctx.beginPath();ctx.ellipse(p.x,y,w*.40,w*.08,0,0,TAU);ctx.fill();ctx.globalAlpha=1;put('tumble',p.x,y-h-w*.42,w,{v:.5,angle:(p.x)/(w*.42)});};
      roll(9,5.2,352,42,0,3.1);roll(12,6.4,366,56,4,2.6);roll(8,4.6,346,30,6,3.8);
      const sheet=puff('224,180,124');for(let i=0;i<few(12);i++){const w=170+rnd(i)*190,x=((rnd(i,1)*1500+t*(170+rnd(i,2)*150))%1500)-250;ctx.globalAlpha=.20+.12*Math.sin(t*.8+i);ctx.drawImage(sheet,x-w/2,232+rnd(i,3)*110,w,56);}ctx.globalAlpha=1;
    },
    ()=>{
      twinkle([[-46,92],[12,108],[74,84],[150,102],[232,96],[300,90],[352,104],[438,92],[640,96],[668,122],[766,90],[812,104],[846,88],[926,100],[956,122]]);shooting(8,[[330,60,210,104],[640,70,800,112],[60,66,150,108]]);
      let p=pass(14,12,440,-150,0);if(p)plain(()=>truck(p.x,215,74,-1,{lit:true,far:true,dust:'60,66,96'}),p.x-46,p.x+46,0,0);p=pass(14,12,-160,440,7);if(p)plain(()=>truck(p.x,213,68,1,{lit:true,far:true,dust:'60,66,96'}),p.x-42,p.x+42,0,0);
      fan(9);exhaust('110,120,150',.34,58);
      put('welder',770,177,25,{flip:1});const f=weld(788,170,1,1,120);lights(()=>glow(786,190,120,60,'#6ea4ff',.28*f));
      lights(()=>{const dim=rnd(Math.floor(t*9))>.93?.45:1;beam(391,10,330,372,150,'255,250,230',.20*dim);glow(391,8,26,22,'#fff3cf',.9*dim);const w=Math.sin(t*1.7)>.97?.2:1;glow(549,118,58,54,'#ffca78',.55*w);glow(549,116,16,14,'#fff0cc',.95*w);
        glow(822,186,10,10,Math.sin(t*4)>.2?'#ff4b36':'#ff4b36',Math.sin(t*4)>.2?.9:.12);glow(674,241,5,5,'#54ff7a',.7+.3*Math.sin(t*2));glow(478,2,12,12,'#ff3020',Math.sin(t*2.2)>0?.9:.1);});
      insects(549,122,30,9);insects(386,96,26,7);
    }
  ];
  // --- Process plant ------------------------------------------------------------
  const SHED=[[257,180],[322,160],[352,163],[381,198],[381,250],[257,250]],GLOW=[[25,20],[28,53],[218,220],[248,168],[320,223],[424,205],[471,222],[485,173],[701,221],[810,218],[767,120],[898,127],[150,255]];
  // Pale ore going down the gallery to the transfer tower.
  function gallery(alpha=.9){
    ctx.fillStyle=index()===2?'#8f8a86':'#e6d9d2';for(let i=0;i<34;i++){const q=(i/34+t*.045)%1,x=lerp(6,228,q),y=lerp(1,134,q)+Math.sin(i*7+t*20)*.3;ctx.globalAlpha=alpha*(.55+.45*rnd(i));ctx.beginPath();ctx.ellipse(x,y,3.2+rnd(i,2)*2,2.1+rnd(i,3)*1.2,.5,0,TAU);ctx.fill();}ctx.globalAlpha=1;
    plume(236,150,26,11,5,.26,{rgb:'214,200,196',lean:16,speed:.4});
  }
  // On the walkway in front of the shed, behind its railing.
  function patrol(speed=17,from=268,to=536){
    const leg=(to-from)/speed,k=t%(2*leg+5),back=k>leg+2.5,gone=back?Math.min(leg,k-leg-2.5)*speed:Math.min(leg,k)*speed,still=back?k-leg-2.5>leg:k>leg,x=back?to-gone:from+gone;walker(x,246,27,back?-1:1,still?-1:gone);rail(x);
  }
  const rail=(x,r=13)=>{relay(x-r,227.2,2*r,2.4);relay(x-r,236.2,2*r,2.2);relay(x-r,243.6,2*r,4);};
  function hoist(){
    const x=515,k=(t*.055+.1)%1,q=k<.38?ease(k/.38):k<.5?1:k<.88?1-ease((k-.5)/.38):0,y=lerp(226,118,q);
    put('jib',x+18,228,236,{u:0,v:.5,angle:-Math.PI/2,sy:.44,far:true});walker(x-1,y-1.5,27,-1,-1);put('cage',x,y,29,{});ctx.strokeStyle='#15131a';ctx.globalAlpha=.8;ctx.lineWidth=.9;ctx.beginPath();ctx.moveTo(x,y-38);ctx.lineTo(x,-5);ctx.stroke();ctx.globalAlpha=1;beacon(x,y-40,9,'#ffb02e',1);
  }
  function release(x,y,a,period,seed){const k=(t+seed)%period;if(k>1.9)return;const sheet=puff('236,236,242'),n=few(16);for(let i=0;i<n;i++){const q=(k*1.5-i/n);if(q<0||q>1)continue;const l=q*78,r=4+q*19;ctx.globalAlpha=.55*(1-q);ctx.drawImage(sheet,x+Math.cos(a)*l+Math.sin(i*5)*q*7-r,y+Math.sin(a)*l-q*q*12-r,r*2,r*2);}ctx.globalAlpha=1;}
  // A lift truck with bags of salt goes and comes along the yard, behind the crowd.
  function lift(){
    const p=pass(24,9,-190,1180,1.5),b=p?null:pass(24,9,1180,-190,13.5),m=p||b;if(!m)return;const d=p?1:-1,w=176,x=m.x,y=358+Math.sin(t*23)*.5,fork=y-16;
    ctx.save();ctx.globalAlpha=.42;ctx.fillStyle='#0c090e';ctx.beginPath();ctx.ellipse(x,y,w*.50,7,0,0,TAU);ctx.fill();ctx.restore();
    if(p)put('bigbag',x+d*w*.44,fork-3,78,{flip:d});put('forks',x+d*w*.44,fork,62,{flip:d});put('forklift',x-d*w*.06,y,w*.80,{flip:d});beacon(x-d*w*.25,y-w*.80,17,'#ff9a1e');
    lights(()=>{ctx.globalAlpha=.16;glow(x+d*w*.2,y+16,60,12,'#ffb454',.18);});
  }
  const PLANT=[
    ()=>{
      gallery();plume(8,118,120,40,10,.46,{seed:.1,speed:.15});plume(104,176,104,30,9,.42,{seed:.3,speed:.16});plume(655,92,110,34,9,.40,{seed:.45,speed:.15});plume(925,140,86,26,8,.36,{seed:.7,speed:.16});
      hoist();patrol();vent(300,168,17,4);release(614,104,-2.2,6,0);release(904,146,-.9,8,4);release(366,254,-2.0,9,7);lift();
      lights(()=>{GLOW.forEach(([x,y],i)=>lamp(x,y,i%3?26:34,'#ff9a35',i+1));glow(572,2,12,12,'#ff3a24',Math.sin(t*2.4)>0?.9:.1);});
    },
    ()=>{
      plume(8,118,110,36,8,.50,{rgb:'246,248,252',seed:.1,speed:.15});plume(925,140,80,26,7,.44,{rgb:'246,248,252',seed:.7,speed:.16});
      // Crane behind the shed, with a pipe spool on the hook.
      const a=-.72+.085*Math.sin(t*.24),L=192,x0=302,y0=206,tx=x0+L*Math.cos(a),ty=y0+L*Math.sin(a),drop=62+20*Math.sin(t*.31+1),s=.085*Math.sin(t*1.05)+.03*Math.sin(t*2.3),hx=tx+Math.sin(s)*drop,hy=ty+Math.cos(s)*drop;
      outside(SHED,()=>{for(let i=0;i<2;i++)put('jib',x0+L/2*i*Math.cos(a),y0+L/2*i*Math.sin(a),L/2+1,{u:0,v:.5,angle:a,far:true});
        ctx.strokeStyle='#23262e';ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(tx-1.5,ty);ctx.lineTo(hx-1.5,hy);ctx.moveTo(tx+1.5,ty);ctx.lineTo(hx+1.5,hy);ctx.stroke();});
      ctx.save();ctx.translate(hx,hy);ctx.rotate(-s*1.4);put('hook',0,15,8,{});ctx.strokeStyle='#2c2418';ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(0,14);ctx.lineTo(-19,34);ctx.moveTo(0,14);ctx.lineTo(13,34);ctx.stroke();put('spool',0,48,78,{v:1});ctx.restore();
      put('signal'+(Math.floor(t*1.7)%2),462,246,19.6,{flip:-1,u:.463,v:.956});rail(462);patrol(17,268,420);
      put('welder',603,247,19,{flip:-1});weld(589,241,1,.9,150);put('welder',914,214,18,{flip:1});weld(927,208,4,.8,150);relay(890,196,60,2.4);relay(890,206,60,2.4);
      hoist();gallery(.8);beacon(322,157,12,'#ff9a1e');beacon(767,112,12,'#ff9a1e',2);beacon(572,4,12,'#ff3a24',4);vent(286,172,16,3);
    },
    ()=>{
      storm();plume(8,118,120,38,8,.30,{rgb:'120,126,146',lean:130,seed:.1});plume(655,92,110,32,7,.26,{rgb:'150,130,120',lean:120,seed:.45});
      // Flare stack.
      ctx.fillStyle='#0c0d14';ctx.fillRect(923,104,4.4,38);ctx.fillRect(921,102,8.4,4);const f=.85+.15*Math.sin(t*17)+.1*Math.sin(t*31);
      plume(934,70,92,22,8,.42,{rgb:'16,15,20',lean:120,speed:.3});lights(()=>{glow(926,80,130*f,104*f,'#ff7a1e',.42);});edition.flame(925,106,56*f,22,t,3);edition.flame(930,104,42*f,16,t*1.2,8);
      gallery(.7);patrol(20);lights(()=>{GLOW.forEach(([x,y],i)=>lamp(x,y,i%3?34:44,'#ff9a35',i+1));glow(925,404,44,66*f,'#ff7a1e',.40*f);});
      rain(few(130),.50,1);
      ctx.strokeStyle='#cfd8ee';ctx.lineWidth=.9;for(let i=0;i<few(34);i++){const k=t*1.5+rnd(i),id=Math.floor(k),q=k-id,y=372+rnd(id,i)*160,s=.5+(y-372)/160;ctx.globalAlpha=.42*(1-q);ctx.beginPath();ctx.ellipse(-80+rnd(id,i+50)*1120,y,(2+q*12)*s,(1+q*3.4)*s,0,0,TAU);ctx.stroke();}ctx.globalAlpha=1;
    }
  ];
  function rain(n,alpha,k){
    ctx.strokeStyle='#c3d0ee';ctx.lineWidth=1.1*k;ctx.globalAlpha=alpha;ctx.beginPath();for(let i=0;i<n;i++){const v=1.35+rnd(i)*.8,q=(rnd(i,1)+t*v)%1,x=((rnd(i,2)*1240+Math.floor(rnd(i,1)+t*v)*317)%1240)-110,y=-30+q*600,l=(16+18*rnd(i,3))*k;ctx.moveTo(x-q*70,y);ctx.lineTo(x-q*70+l*.12,y-l);}ctx.stroke();ctx.globalAlpha=1;
  }
  // Lightning far behind the mountains: one strike with two pulses, never a strobe.
  const RIDGE=[[-90,-10],[1050,-10],[1050,118],[985,134],[908,140],[906,-10],[676,-10],[676,92],[602,118],[600,-10],[546,-10],[546,122],[470,100],[425,80],[335,78],[300,90],[262,102],[232,122],[-20,-10]];
  function strike(period,seed){const n=Math.floor(t/period),u=t-n*period-1-rnd(n,seed)*(period-2.4);return u<0||u>.75?null:{n,u,k:Math.exp(-u*13)+(u>.15?.75*Math.exp(-(u-.15)*8):0)};}
  function storm(){
    const s=strike(6.4,2);if(!s)return;const x0=[170,300,470,640,950][Math.floor(rnd(s.n,5)*5)],sheet=puff('150,170,255');
    inside(RIDGE,()=>lights(()=>{ctx.globalAlpha=Math.min(1,s.k*.8);ctx.drawImage(sheet,x0-260,-90,520,330);
      if(s.u<.42){ctx.lineCap='round';ctx.lineJoin='round';const bolt=(x,y,end,lean,w,id)=>{const p=[[x,y]];while(y<end){y+=7+rnd(id,y)*8;x+=(rnd(id+3,y)-.5)*19+lean;p.push([x,y]);}for(const [c,l,a] of [['#6f8cff',w*3.4,.4],['#cfdcff',w*1.7,.8],['#ffffff',w*.8,1]]){ctx.globalAlpha=Math.min(1,s.k*a*1.4);ctx.strokeStyle=c;ctx.lineWidth=l;ctx.beginPath();p.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.stroke();}return p;};
        const main=bolt(x0,-10,170,(rnd(s.n,8)-.5)*4,2.2,s.n);for(let i=0;i<2;i++){const m=main[3+i*3];if(m)bolt(m[0],m[1],m[1]+44,i?-5:6,1.1,s.n+20+i);}}}));
    lights(()=>{ctx.globalAlpha=Math.min(.22,s.k*.20);ctx.fillStyle='#8fa4ff';ctx.fillRect(-90,-10,1140,560);});
  }
  // --- Brine ponds ----------------------------------------------------------------
  const PONDS=[[-60,262,300,12],[30,284,200,30],[310,262,150,12],[290,286,250,48],[500,264,200,11],[575,288,190,24],[790,292,190,10]];
  function sparkle(n,color,strength){
    lights(()=>{ctx.fillStyle=color;for(let i=0;i<few(n);i++){const p=PONDS[i%PONDS.length],k=t*(.35+rnd(i)*.4)+rnd(i,1),id=Math.floor(k),q=k-id,x=p[0]+rnd(id,i)*p[2],y=p[1]+rnd(id,i+90)*p[3],s=Math.sin(Math.PI*q)**3;glow(x,y,6.5*s,1.9*s,color,s*strength);ctx.globalAlpha=s*strength*.75;ctx.fillRect(x-2.6*s,y-.3,5.2*s,.6);ctx.fillRect(x-.3,y-1.5*s,.6,3*s);}
      for(let i=0;i<few(26);i++){const p=PONDS[(i*3)%PONDS.length],x=p[0]+((rnd(i,4)*p[2]+t*(3+rnd(i,5)*5))%p[2]),y=p[1]+rnd(i,6)*p[3],l=14+rnd(i,7)*26;ctx.globalAlpha=.11*strength*(1+Math.sin(t*1.3+i*2));ctx.fillRect(x-l/2,y,l,.7);}});
  }
  function belt(){
    ctx.fillStyle=index()===2?'#a9adbf':'#efe6ea';for(let i=0;i<26;i++){const q=(i/26+rnd(i)*.03+t*.09)%1;ctx.globalAlpha=.55+.4*rnd(i,2);ctx.beginPath();ctx.ellipse(lerp(864,957,q),lerp(242.5,188,q)-rnd(i,4),1.6+rnd(i,3)*1.4,1.2+rnd(i,5)*.8,-.5,0,TAU);ctx.fill();}
    for(let i=0;i<9;i++){const q=(i/9+t*1.6)%1;ctx.globalAlpha=.8*(1-q*.4);ctx.fillRect(961+Math.sin(i*4)*1.6,190+q*q*32,1.8,3.4);}ctx.globalAlpha=1;plume(962,222,16,9,5,.34,{rgb:'240,236,238',lean:12,speed:.6});
  }
  const PILES=[[732,256],[771,212],[800,241],[846,196],[858,194],[905,235],[958,186],[1045,186],[1045,256]];
  // One truck at a time is loaded with three scoops and leaves by the salt flat.
  function harvest(lit){
    const CYCLE=7.2,LOOP=CYCLE*4,c=t%LOOP,q=c/CYCLE,at=650,dust=lit?'90,96,130':'246,238,238';
    let x=at,d=1,moving=false;const inQ=clamp(c/4.6),go=c-CYCLE*3.75;if(inQ<1){x=lerp(-130,at,1-(1-inQ)**1.6);moving=true;}
    if(go>0){d=lerp(1,-1,ease(go/.9));if(Math.abs(d)<.3)d=d<0?-.3:.3;if(go>.9){moving=true;x=at-(go-.9)**2*170;}}
    const n=q<1?0:Math.min(3,Math.floor(q-1)+(q%1>.64?1:0)),load=n/3;
    const far=pass(23,21,1090,-120,6);if(far)outside(PILES,()=>truck(far.x,238,34,-1,{load:1,far:true,lit,dust}));
    if(x>-125)truck(x,252,74,d,{load:Math.max(0,load),lit,moving,dust});
    digger(716,254,13.4,1,q<1?0:q<3.99?q%1:0,{lit});belt();
  }
  function flamingo(i,x,y,h){
    const beat=t*.16+rnd(i)*9,id=Math.floor(beat),q=beat-id,mode=rnd(id,i),d=rnd(Math.floor(beat/3),i+7)>.5?1:-1,step=mode<.62?Math.floor(t*(1.5+rnd(i,2)))%2:mode<.84?2:3,w=h/2.9*3.4*300/420;
    x+=Math.sin(t*.11+i*2.4)*15;const f='wade'+step;
    ctx.save();ctx.globalAlpha=.26;put(f,x,y+1,w,{flip:d,u:.45,v:.926,sy:-.72});ctx.restore();
    ctx.strokeStyle='#ffffff';ctx.lineWidth=.8;for(let r=0;r<2;r++){const k=(t*.55+r/2+rnd(i))%1;ctx.globalAlpha=.42*(1-k);ctx.beginPath();ctx.ellipse(x,y,3+k*h*.34,1+k*h*.075,0,0,TAU);ctx.stroke();}ctx.globalAlpha=1;
    put(f,x,y,w,{flip:d,u:.45,v:.926});
  }
  const WADERS=[[152,268,25],[188,270,24],[352,267,25],[402,270,26],[560,268,24],[598,270,25],[92,304,38],[140,309,40],[322,305,42],[368,322,50],[432,310,44],[476,327,52],[520,312,45],[630,301,38],[672,307,41],[716,303,39]];
  function flock(period,run,y,w,n,d,delay){const p=pass(period,run,d>0?-260:1230,d>0?1230:-260,delay);if(!p)return;for(let i=0;i<n;i++){const r=Math.ceil(i/2),s=i%2?1:-1,x=p.x-d*r*w*.95,yy=y-p.k*1.5+s*r*w*.27+Math.sin(t*1.3+i)*2.5,f=Math.floor(t*11+i*1.7)%4;put('fly'+f,x,yy+[2,0,-2,0][f]*.6,w*(1-r*.015),{flip:d,v:.5,far:true});}}
  function jet(){
    // Brine pumped over the berm into the big pond.
    const g=ctx.createLinearGradient(228,300,235,311);g.addColorStop(0,'#c9ccd2');g.addColorStop(.45,'#83868f');g.addColorStop(1,'#3b3d46');ctx.strokeStyle=g;ctx.lineWidth=8;ctx.lineCap='butt';ctx.beginPath();ctx.moveTo(204,326);ctx.quadraticCurveTo(214,302,238,302);ctx.stroke();ctx.fillStyle='#5a5d66';ctx.fillRect(235,295.5,4,13);
    const at=q=>[239+q*66,302-q*9+q*q*31];ctx.lineCap='round';for(const [w,c,a] of [[8,'#8fe3e6',.55],[5,'#d6fbfb',.7],[2,'#ffffff',.9]]){ctx.globalAlpha=a;ctx.strokeStyle=c;ctx.lineWidth=w+Math.sin(t*23)*.5;ctx.beginPath();for(let i=0;i<=10;i++){const [x,y]=at(i/10);i?ctx.lineTo(x,y+Math.sin(t*26-i)*.6):ctx.moveTo(x,y);}ctx.stroke();}
    ctx.fillStyle='#ffffff';for(let i=0;i<few(20);i++){const q=(t*1.5+i/20)%1,[x,y]=at(q);ctx.globalAlpha=.85;ctx.fillRect(x+Math.sin(i*9)*3,y+Math.cos(i*5)*4+q*3,1.7,1.7);const s=(t*1.9+i*.37)%1;ctx.globalAlpha=.8*(1-s);ctx.fillRect(305+(rnd(i)-.5)*44*s,324-Math.sin(Math.PI*s)*17*rnd(i,3),1.8,1.8);}
    for(let i=0;i<4;i++){const q=(t*.5+i/4)%1;ctx.globalAlpha=.5*(1-q);ctx.strokeStyle='#eaffff';ctx.lineWidth=1.3;ctx.beginPath();ctx.ellipse(306,325,6+q*46,1.6+q*9,0,0,TAU);ctx.stroke();}ctx.globalAlpha=1;plume(306,322,16,13,6,.42,{rgb:'236,255,255',lean:14,speed:.7});
  }
  const SALT=[
    ()=>{sparkle(46,'#ffe6d0',.9);harvest(false);
      ctx.fillStyle='#fff4ec';for(let i=0;i<few(12);i++){const x=(i*139+t*(120+i*9))%1300-150;ctx.globalAlpha=.10+.07*Math.sin(t+i);ctx.fillRect(x,300+(i*47)%130,70+i%5*18,1.6);}ctx.globalAlpha=1;
      lights(()=>{for(const [x,y] of [[-40,102],[-25,105],[982,105],[999,98]])glow(x,y,20,18,'#fff0cc',.5+.05*Math.sin(t*9));glow(975,232,20,18,'#ffb454',.42);});},
    ()=>{sparkle(60,'#ffffff',1);flock(19,14,134,56,7,1,0);flock(25,19,172,36,5,-1,9);belt();WADERS.forEach(([x,y,h],i)=>{if(i===6)jet();flamingo(i,x,y,h);});
      const sheet=puff('255,250,240');for(let i=0;i<few(8);i++){const w=260+rnd(i)*160,x=((rnd(i,1)*1600+t*(9+rnd(i,2)*8))%1600)-300;ctx.globalAlpha=.20;ctx.drawImage(sheet,x-w/2,222+rnd(i,3)*22,w,30);}ctx.globalAlpha=1;},
    ()=>{
      twinkle([[-58,120],[8,112],[40,92],[196,100],[240,112],[284,98],[318,94],[448,104],[486,92],[520,112],[566,96],[610,92],[642,88],[930,58],[1010,88]]);shooting(5.5,[[560,58,430,112],[230,64,320,104],[640,64,560,104]],3);
      const s=strike(5.2,9);if(s)inside([[-90,-10],[330,-10],[300,112],[262,132],[215,135],[160,107],[90,115],[40,155],[-20,158],[-90,167]],()=>lights(()=>{ctx.globalAlpha=Math.min(.8,s.k*.7);ctx.drawImage(puff('150,160,255'),-90,20,330,240);}));
      const p=pass(20,17,1080,60,3);if(p)inside(box(96,200,990,150),()=>{const y=278+clamp((p.x-500)/540)*10;truck(p.x,y,50,-1,{lit:true,dust:''});lights(()=>glow(p.x-50,y+14,46,7,'#ffe9b8',.42));relay(987.5,200,9,150);});
      harvest(true);sparkle(40,'#cfe0ff',.8);
      lights(()=>{for(const [x,y,to] of [[-33,104,60],[990,102,880]]){beam(x,y,to,350,120,'225,235,255',.17);glow(x,y,46,34,'#e6efff',.85);}glow(975,232,30,26,'#ffb454',.75);glow(958,186,9,9,'#ff3a24',Math.sin(t*2.6)>0?.95:.1);glow(150,264,3,3,'#ff3a24',.8);});
      insects(-32,108,24,7);insects(990,106,24,7);
    }
  ];
  const SCENES={generadores:GENERATORS,planta:PLANT,salinas:SALT};
  // Every object is tinted ahead, one per frame, so that none is prepared in the middle of a blow.
  const WALK=[0,1,2,3,4,5].map(i=>'walk'+i),VENT=[0,1,2,3].map(i=>'vent'+i),DIG=['digtracks','dighouse','digboom','digstick','digbucket','truck','truckload','truck~','truckload~'];
  const CAST={generadores:[['pickup','truck~','truckload~','fan','condor~',...VENT],['milltower~','millblades~','tumble','fan',...VENT],['truck~','truckload~','fan','welder']],
    planta:[['jib~','cage','forklift','forks','bigbag',...WALK,...VENT],['jib~','hook','spool','signal0','signal1','welder','cage',...WALK,...VENT],WALK],
    salinas:[DIG,[0,1,2,3].flatMap(i=>['wade'+i,'fly'+i+'~']),DIG]};
  let queue=[];
  function sync(){
    if(state==='playing'&&chosen.index&&!index())chosen.index=0; // too late: no change of light in the middle of a round
    clock+=Math.max(0,stageTime-last);last=stageTime;t=clock;
    const n=index(),key=stageChoice+n;if(key!==toneKey){toneKey=key;toned=new Map();tone=AMBIENTS[stageChoice][n].tone;queue=[...CAST[stageChoice][n]];}
    if(queue.length&&workshop.ready()){const id=queue.shift();skin(id.replace('~',''),id.endsWith('~'));}
    return n;
  }
  function draw(shift=0){
    if(workCinematic||!SCENES[stageChoice])return;const n=sync();
    ctx.save();ctx.translate(-cameraX*.35+shift,0);ctx.imageSmoothingEnabled=true;SCENES[stageChoice][n]();ctx.restore();
  }
  // Weather between the fighters and the screen.
  function front(){
    if(workCinematic||!tone)return;const n=index();
    if(stageChoice==='planta'&&n===2){ctx.save();ctx.translate(80,0);rain(few(26),.26,1.7);ctx.restore();}
    if(stageChoice==='generadores'&&n===1){ctx.save();ctx.fillStyle='#f0cf9c';for(let i=0;i<few(26);i++){const v=520+rnd(i)*420,x=((rnd(i,1)*1200+t*v)%1200)-120,y=130+rnd(i,2)*380+Math.sin(t*2+i)*8;ctx.globalAlpha=.16+.14*rnd(i,3);ctx.fillRect(x,y,26+rnd(i,4)*52,1.3);}ctx.restore();}
  }
  return {AMBIENTS,upcoming,begin,force,index,image,pictures,draw,front};
})();

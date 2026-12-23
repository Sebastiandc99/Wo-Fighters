"use strict";
// Presentation only. The original simulation owns movement, facing, collision and timing.
window.rinconArena = (() => {
  const frames = {"matias":[[45,3,182,266],[288,3,241,266],[561,3,239,266],[859,3,186,266],[16,275,241,266],[275,351,266,190],[591,275,179,266],[872,275,160,266],[39,589,195,224],[308,547,201,266],[595,573,171,240],[853,656,199,157],[51,819,170,266],[280,836,257,249],[557,819,247,266],[892,819,121,266]],"peluche":[[47,3,179,266],[281,3,255,266],[554,3,252,266],[851,3,203,266],[23,275,227,266],[275,361,266,180],[595,275,171,266],[846,275,213,266],[37,585,198,228],[307,547,202,266],[609,576,142,237],[856,648,193,165],[44,819,184,266],[275,858,266,227],[547,826,266,259],[878,819,148,266]],"angel":[[42,3,189,266],[287,3,243,266],[558,3,245,266],[859,3,187,266],[13,275,247,266],[275,355,266,186],[587,275,187,266],[868,275,169,266],[37,587,198,226],[305,547,207,266],[593,574,174,239],[851,643,202,170],[49,819,174,266],[275,840,266,245],[553,819,254,266],[886,819,132,266]],"primitivo":[[39,3,194,266],[287,3,243,266],[557,3,246,266],[859,3,187,266],[13,275,247,266],[275,348,266,193],[586,275,188,266],[867,275,170,266],[30,585,213,228],[305,547,206,266],[593,573,175,240],[849,638,207,175],[44,819,184,266],[275,830,266,255],[557,819,247,266],[886,819,133,266]],"german":[[40,3,192,266],[287,3,242,266],[557,3,247,266],[858,3,188,266],[16,275,240,266],[275,352,266,189],[590,275,180,266],[868,275,168,266],[36,585,201,228],[305,547,207,266],[592,568,176,245],[849,638,206,175],[48,819,176,266],[276,830,264,255],[557,819,247,266],[888,819,129,266]],"dario":[[41,3,190,266],[287,3,242,266],[555,3,251,266],[857,3,191,266],[13,275,247,266],[275,352,266,189],[587,275,186,266],[869,275,166,266],[36,589,201,224],[304,547,208,266],[591,575,178,238],[853,647,199,166],[49,819,175,266],[280,838,256,247],[555,819,251,266],[889,819,127,266]],"linares":[[43,3,186,266],[288,3,240,266],[558,3,245,266],[860,3,184,266],[14,275,244,266],[275,356,266,185],[591,275,178,266],[870,275,165,266],[37,586,198,227],[305,547,206,266],[595,572,170,241],[855,634,194,179],[50,819,173,266],[278,840,261,245],[556,819,248,266],[891,819,122,266]],"tren":[[43,3,187,266],[287,3,242,266],[558,3,244,266],[856,3,193,266],[15,275,242,266],[275,349,266,192],[591,275,178,266],[869,275,166,266],[36,580,201,233],[307,547,202,266],[594,569,172,244],[846,645,212,168],[50,819,173,266],[276,832,265,253],[558,819,245,266],[891,819,123,266]],"gabriel":[[42,3,188,266],[285,3,246,266],[556,3,248,266],[860,3,184,266],[12,275,249,266],[275,355,266,186],[589,275,183,266],[870,275,164,266],[36,587,201,226],[305,547,206,266],[595,576,170,237],[854,647,197,166],[49,819,175,266],[276,837,264,248],[555,819,250,266],[890,819,124,266]],"fernando":[[44,3,184,266],[285,3,247,266],[558,3,244,266],[863,3,178,266],[14,275,244,266],[275,357,266,184],[590,275,181,266],[870,275,165,266],[35,591,203,222],[305,547,207,266],[595,576,170,237],[855,655,195,158],[51,819,171,266],[279,844,258,241],[554,819,253,266],[891,819,122,266]],"crowd":[[72,3,61,198],[279,3,55,198],[478,3,64,198],[674,3,80,198],[72,207,61,198],[276,207,61,198],[473,207,75,198],[676,207,77,198]]};
  Object.assign(frames,{"intro0":[[66,17,178,290],[374,11,182,296],[683,10,184,297],[994,17,182,290],[65,314,181,303],[373,313,184,304],[676,314,198,303],[994,313,183,304],[63,623,184,304],[368,624,194,303],[683,624,185,303],[993,627,184,300],[62,933,187,304],[372,933,186,304],[680,933,191,304],[990,933,190,304]],"intro1":[[39,7,233,300],[349,4,233,303],[655,5,240,302],[969,5,233,302],[39,316,233,301],[343,313,244,304],[659,313,233,304],[969,313,233,304],[40,623,231,304],[350,623,231,304],[645,623,261,304],[969,623,232,304],[39,935,233,302],[349,935,233,302],[659,935,233,302],[969,935,233,302]],"intro2":[[67,3,176,304],[377,3,176,304],[687,3,177,304],[996,3,178,304],[68,313,175,304],[378,313,174,304],[688,313,175,304],[997,313,177,304]],"props0":[[3,162,488,329],[497,174,488,317],[21,596,452,389],[655,568,173,417],[3,1258,488,221],[497,1334,488,145]],"props1":[[30,95,435,396],[506,96,471,395],[3,728,488,257],[497,628,488,357],[3,1126,488,353],[497,1253,488,226]],"props2":[[27,3,167,214],[223,59,214,158],[443,6,214,211],[705,3,130,214],[40,223,140,214],[223,258,214,179],[443,258,214,179],[681,223,178,214]]});
  const images = {};
  for (const name of Object.keys(frames)) {
    const image = images[name] = new Image();
    image.decoding = 'async';
    image.src = 'arena/' + name + '-hd.webp';
  }

  // Camera at z=-760. At z=0 a world unit is a pixel, as in the combat engine.
  const focal = 760, horizon = 246;
  function project(x, y, z) {
    const s = focal / (focal + z);
    return [480 + (x-480-cameraX)*s, horizon+(FLOOR-horizon-y)*s, s];
  }

  // Two ranks of spectators, each with a separate cadence.
  const fans = [
    [-340,540,1],[-162,496,3],[-30,520,2],[1050,546,0],[1138,508,2],[1270,522,3],
    [-190,344,0],[-99,300,1],[-20,324,3],[58,355,2],[298,375,1],[371,347,0],
    [588,332,3],[660,354,2],[908,321,0],[978,310,1],[1056,336,3],[1142,319,2]
  ];
  function scene() {
    if(!images.crowd.naturalWidth || workCinematic) return;
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    const back = stageChoice==='generadores' ? -48 : 8;
    fans.forEach(([x,z,type],i)=>{
      const [cx,cy,s]=project(x,0,z+back);
      if(cx<-42||cx>1002)return;
      const beat=stageTime*[1.7,12,4,7][type]+i*3.15;
      const next=Math.sin(beat)>.18;
      const pose=type+(next?4:0);
      const tile=frames.crowd[pose];
      const h=(type===1?152:164)+6*Math.sin(i*2.5)-(next&&type===3?15:0);
      const w=h*tile[2]/tile[3];
      ctx.save();
      ctx.translate(cx,cy);ctx.scale(cx>480?-s:s,s);
      ctx.fillStyle='#10132377';ctx.beginPath();ctx.ellipse(0,0,29,5,0,0,Math.PI*2);ctx.fill();
      ctx.globalAlpha=i<6 ? .75 : .90;
      ctx.drawImage(images.crowd,...tile,-w/2,-h,w,h);
      ctx.restore();
    });
    // Sunlit airborne dust drifts independently of the fighters.
    ctx.fillStyle='#fff2be';
    for(let i=0;i<42;i++){
      const t=stageTime+i*12.7;
      const [x,y,s]=project(((i*97+stageTime*(6+i%11))%1530)-280,24+Math.sin(t*.62)*21+(i*57)%183,40+(i*123)%760);
      ctx.globalAlpha=.25+.21*Math.sin(t*1.7);ctx.fillRect(x,y,1.9*s,1.9*s);
    }
    ctx.restore();
  }

  function poseOf(f,frame) {
    if(frame.concrete || f.safetyHold>0 || f.knockdown) return 3;
    if(f.action==='roll')return f.kind==='tren'?0:11;
    if(workCinematic?.owner===f) {
      const {elapsed:t,impactAt}=workCinematic;
      if(t>impactAt+.38)return 0;
      if(f.kind==='fernando')return t<.24?15:t<1.06?6:t<2.15?4:t<2.65?1:0;
      if(f.kind==='matias'||f.kind==='tren'||f.kind==='angel')return t<.4?12:t<.83?4:0;
      if(f.kind==='german')return t<.3?15:4;
      return t<.20?9:4;
    }
    if(frame.pose===20 || frame.pose===21 || state==='intro' && introElapsed<.62) return 15;
    if(f.action==='special') return actionProgress(f)<.13?9:actionProgress(f)>.84?0:4;
    if(f.guarding || f.action==='block')return f.crouching?8:9;
    if(f.action==='hit')return 3;
    if(f.action==='kick'||f.action==='punch'||f.action==='uppercut'){
      const m=f.moveSpec, t=f.actionDuration-f.actionTime;
      if(m && t<m.startup*.63)return f.action==='uppercut'||f.lowAttack?8:f.grounded?0:10;
      if(m && t>m.startup+m.active+m.recovery*.42)return f.lowAttack?8:f.grounded?0:10;
      if(f.action==='uppercut')return 12;
      if(f.action==='punch')return 1;
      return f.lowAttack?5:f.kickStyle==='airKick'?13:f.kickStyle==='volley'?14:2;
    }
    return frame.pose>=0&&frame.pose<=15?frame.pose:0;
  }

  // Foot and pelvis anchors for each pose. Keep the supporting leg planted on extension.
  const anchors=[.50,.386,.26,.53,.406,.265,.49,.50,.5,.50,.5,.5,.48,.35,.24,.5];
  const heights=[1,1,.975,1,1,.61,1,1,.70,1,.72,.53,1.09,.80,.95,1.025];
  function sample(frame,actor,ghost) {
    const kind=frame.kind, image=images[kind];
    if(!image?.naturalWidth)return;
    const f=actor || fighters.find(a=>a.kind===kind);
    if(!f)return;
    const guardHeight=guardPixels[kind]*stats[kind].size*FIGHTER_SCALE/270;
    const q=introTime();
    if(!ghost && q<.90){
      const actorIntro=greeting(f,kind,guardHeight,q);
      if(actorIntro)return actorIntro;
    }
    const pose=(state==='intro'||state==='paused' && pauseFrom==='intro')?0:ghost && frame.pose>=0 && frame.pose<=14 ? frame.pose:poseOf(f,frame);
    const tile=frames[kind][pose];
    const height=guardHeight*heights[pose];
    const width=height*tile[2]/tile[3];
    // Match limb extension to the unchanged collision reach, including short-range fighters.
    let offset=-width*anchors[pose];
    if(!ghost && [1,2,5,13,14].includes(pose) && f.moveSpec?.reach) {
      const reach=f.moveSpec.reach*FIGHTER_SCALE;
      const front=reach+Math.min(12,reach*.12);
      offset=Math.max(-width*.58,Math.min(-width*.22,front-width));
    }
    return {f,pose,image,tile,height,width,offset};
  }

  // Directional shadows and short, low-contrast floor reflections.
  const silhouettes=new Map();
  function silhouette(a){
    let id=a.f.kind+':'+a.pose;
    if(!silhouettes.has(id)){
      const c=document.createElement('canvas');c.width=112;c.height=112;
      const p=c.getContext('2d');
      p.drawImage(a.image,...a.tile,0,0,112,112);
      p.globalCompositeOperation='source-in';p.fillStyle='#101222';p.fillRect(0,0,112,112);
      silhouettes.set(id,c);
    }
    return silhouettes.get(id);
  }
  function shadows(){
    if(workCinematic)return;
    for(const f of fighters){
      if(isVanished(f)||f.knockdown)continue;
      const frame=renderedFighter(f), a=sample(frame,f);
      if(!a)continue;
      const lift=Math.max(0,FLOOR-frame.y),m=frame.motion;
      ctx.save();
      ctx.translate(frame.x+m.dx,FLOOR);
      ctx.imageSmoothingEnabled=true;
      if(stageChoice!=='generadores' && lift<48 && a.pose!==11){
        ctx.save();ctx.scale(frame.facing,-.82);ctx.globalAlpha=.14*(1-lift/48);
        ctx.drawImage(a.image,...a.tile,a.offset,-a.height-lift,a.width,a.height);
        ctx.restore();
      }
      ctx.transform(frame.facing,0,stageChoice==='generadores'?-.48:.39,.16,0,0);
      ctx.globalAlpha=.38*(1-lift/330);
      ctx.drawImage(silhouette(a),a.offset,-a.height-lift,a.width,a.height);
      ctx.restore();
    }
  }
  function draw(frame,alpha,ghost,actor){
    const a=sample(frame,actor,ghost);
    if(!a)return false;
    const {f,pose,image,tile,width,height,offset}=a;
    const m=frame.motion;
    ctx.save();ctx.imageSmoothingEnabled=true;
    ctx.globalAlpha*=alpha;
    if(ghost)ctx.globalCompositeOperation='screen';
    if(frame.concrete)ctx.filter='grayscale(1) contrast(.65) brightness(1.4)';
    if(pose===11 && f.action==='roll'){
      const angle=actionProgress(f)*Math.PI*2*(f.rollDirection||frame.facing);
      const radius=Math.hypot(Math.sin(angle)*width/2,Math.cos(angle)*height/2);
      ctx.translate(frame.x,frame.y-radius);
      ctx.rotate(angle);ctx.scale(frame.facing,1);ctx.translate(0,height/2);
    }else{
      const low=pose===8||pose===5;
      const dy=low?0:f.grounded && !f.knockdown && pose!==12?Math.max(-1,m.dy):m.dy;
      ctx.translate(frame.x+m.dx,frame.y+dy);
      ctx.rotate(m.rotation);
      ctx.scale(frame.facing*m.scaleX,low?1:m.scaleY);
    }
    ctx.drawImage(image,...tile,offset,-height,width,height);
    ctx.restore();
    return true;
  }
  // Visible pixels of the standing frame in each original 270 px cell.
  const guardPixels={peluche:206,angel:205,primitivo:208,dario:206,gabriel:208,linares:207,german:193,matias:218,tren:206,fernando:206};
  const greetings=[['peluche','matias','angel','primitivo'],['tren','linares','german','dario'],['gabriel','fernando']];
  const objects=[['forklift','container','load','hook','personnelBus','regionalPlane'],
    ['transformer','concreteHose','concrete','concreteSplash','concreteShell','lizard'],
    ['cone','helmet','fuel','bottle','can','paper','wrapper','bag']];
  const lookup={};
  objects.forEach((row,i)=>row.forEach((key,index)=>lookup[key]=['props'+i,index]));
  greetings.forEach((row,i)=>row.forEach((key,index)=>lookup[key]=['intro'+i,index*4]));
  function introTime(){
    if(state!=='intro' && !(state==='paused' && pauseFrom==='intro'))return 1;
    return Math.min(1,introElapsed/ROUND_AUDIO[match.round].timing.fight);
  }
  function greeting(f,kind,height,q){
    const [sheet,start]=lookup[kind],image=images[sheet];
    if(!image.naturalWidth)return;
    const t=smoothstep((q-(f===fighters[0] ? .035 : .16))/.78);
    const i=t<.10?0:t<.36?1:t<.78?2:t<.90?1:3;
    const tile=frames[sheet][start+i];
    height*=1-.027*Math.sin(Math.PI*t)**2-.016*Math.sin(Math.PI*t*3);
    const width=height*tile[2]/tile[3];
    return {f,pose:30+i,image,tile,height,width,offset:-width*.5};
  }
  // Dolly through the layers and settle on the regular combat view at the cue.
  function zoom(layer){
    const t=introTime();
    if(t>=1)return 1;
    const approach=smoothstep(t/.67),settle=smoothstep((t-.67)/.33);
    const near=layer==='stage'?.125:layer==='fans'?.195:.29;
    const wide=layer==='stage'?0:layer==='fans'?.14:.27;
    return 1-wide*(1-approach)+near*(approach-settle);
  }
  function camera(layer){
    const scale=zoom(layer);
    if(scale===1)return;
    ctx.translate(480,321);ctx.scale(scale,scale);ctx.translate(-480,-321);
  }
  function createPainter(ctx){
    let greenLizard;
    function prop(key,x,y,w,angle=0,direction=1,alpha=1,anchor=1){
      if(!lookup[key])return false;
      const [sheet,index]=lookup[key],image=images[sheet];
      if(!image.naturalWidth)return false;
      const tile=frames[sheet][index],h=w*tile[3]/tile[2];
      ctx.save();ctx.imageSmoothingEnabled=true;
      ctx.translate(x,y);ctx.rotate(angle);ctx.scale(direction,1);
      ctx.globalAlpha*=Math.max(0,Math.min(1,alpha));
      if(key==='lizard'){
        if(!greenLizard){
          greenLizard=document.createElement('canvas');
          greenLizard.width=tile[2];greenLizard.height=tile[3];
          const g=greenLizard.getContext('2d');g.filter='hue-rotate(63deg)';
          g.drawImage(image,...tile,0,0,tile[2],tile[3]);
        }
        ctx.drawImage(greenLizard,-w/2,-h*anchor,w,h);
      }else ctx.drawImage(image,...tile,-w/2,-h*anchor,w,h);
      ctx.restore();return true;
    }
    function tint(colors,top,bottom){
      const g=ctx.createLinearGradient(0,top,0,bottom);
      colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;
    }
    function debris(item,size,angle){
      const stretch=.65+.35*Math.abs(Math.cos(angle));
      if(lookup[item.type])return prop(item.type,0,0,size*stretch*(item.type==='bottle'?.68:.96),0,1,1,.5);
      const leaf=item.type==='leaf',r=size*.45,h=r*(leaf?.42:item.type==='twig'?.13:.75);
      ctx.fillStyle=tint(leaf?['#d4c77d','#879548','#344425']:['#d1b791','#89603e','#493224'],-h,h);
      ctx.beginPath();ctx.ellipse(0,0,r*stretch,h,0,0,Math.PI*2);ctx.fill();
      return true;
    }
    function link(x,y,angle,index,scale){
      ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(scale,scale);
      const white=index%2,h=white?3:5;
      ctx.beginPath();ctx.ellipse(0,0,8,h,0,0,Math.PI*2);
      ctx.lineWidth=7;ctx.strokeStyle='#311b2a';ctx.stroke();
      ctx.strokeStyle=tint(white?['#fff','#abbcd4','#fff','#65728b']:['#ffebca','#ff3534','#d71e29','#6d0814'],-h-2,h+2);
      ctx.lineWidth=5;ctx.stroke();ctx.restore();
    }
    function cable(p,x,hx,hy){
      const pts=[];
      for(let i=0;i<=30;i++){
        const u=i/30,a=u*7-p.age*20,amplitude=Math.sin(u*Math.PI);
        const z=amplitude*Math.cos(a);
        pts.push([lerp(hx,x,u),lerp(hy,p.y,u)+Math.sin(a)*amplitude*26,1+z*.32]);
      }
      ctx.save();ctx.lineCap='round';
      for(const [w,color,shift] of [[11,'#08131c',0],[8,'#35455b',0],[4,'#697d94',-1],[1.4,'#e4f9ff',-2.5]]){
        ctx.strokeStyle=color;
        for(let i=1;i<pts.length;i++){
          const [u,v,s]=pts[i],[a,b,r]=pts[i-1];
          ctx.lineWidth=w*s;ctx.beginPath();ctx.moveTo(a,b+shift*r);ctx.lineTo(u,v+shift*s);ctx.stroke();
        }
      }
      ctx.translate(x,p.y);ctx.scale(p.direction,1);
      ctx.fillStyle=tint(['#82461d','#fff9cc','#e59746','#632717'],-7,7);
      ctx.fillRect(-11,-7,14,14);ctx.fillRect(3,-4,10,8);ctx.restore();
    }
    // Project the spinning front, side and top faces of each schedule block.
    function block(x,y,w,h,color,t){
      if(w<=0)return;
      const a=.46+.26*Math.sin(t),b=-.38;
      const vertices=[];
      for(let i=0;i<8;i++){
        const u=((i&1) ? .5 : -.5)*w,v=((i&2) ? .5 : -.5)*h,d=((i&4) ? .42 : -.42)*h;
        const vy=v*Math.cos(a)-d*Math.sin(a),vz=v*Math.sin(a)+d*Math.cos(a);
        const vx=u*Math.cos(b)+vz*Math.sin(b),z=vz*Math.cos(b)-u*Math.sin(b),s=480/(480+z);
        vertices.push([x+w*.5+vx*s,y+vy*s,z]);
      }
      const faces=[[0,1,3,2],[4,5,7,6],[0,2,6,4],[1,3,7,5],[0,1,5,4],[2,3,7,6]];
      const depth=face=>face.reduce((sum,i)=>sum+vertices[i][2],0);
      ctx.save();ctx.lineWidth=1;ctx.strokeStyle='#ddfaffaa';
      for(const face of faces.sort((a,b)=>depth(b)-depth(a))){
        ctx.beginPath();for(const i of face)ctx.lineTo(vertices[i][0],vertices[i][1]);ctx.closePath();
        ctx.fillStyle=color;ctx.fill();ctx.fillStyle=face[1]===1?(face[2]===5?'#ffffff77':'#ffffff20'):'#05183e70';ctx.fill();ctx.stroke();
      }
      ctx.restore();
    }
    const lights=new Map();
    function glow(x,y,w,h,color){
      if(!lights.has(color)){
        const c=document.createElement('canvas');c.width=c.height=96;
        const g=c.getContext('2d'),v=g.createRadialGradient(48,48,0,48,48,48);
        v.addColorStop(0,'#fffcea');v.addColorStop(.24,color);v.addColorStop(1,'transparent');
        g.fillStyle=v;g.fillRect(0,0,96,96);lights.set(color,c);
      }
      ctx.drawImage(lights.get(color),x-w,y-h,2*w,2*h);
    }
    function orb(x,y,t,r){
      ctx.save();ctx.translate(x,y);ctx.imageSmoothingEnabled=true;ctx.globalCompositeOperation='lighter';
      glow(0,0,r*1.65,r*1.65,'#1274ff');
      for(let i=0;i<3;i++){
        ctx.rotate(2.094);ctx.strokeStyle='#60dfff';ctx.lineWidth=1.8;
        ctx.beginPath();ctx.ellipse(0,0,r,r*.37,t*.9,0,Math.PI*2);ctx.stroke();
        const a=t*9+i*2.8,s=1/(1+.48*Math.sin(a));
        ctx.save();ctx.rotate(t*.9);glow(Math.cos(a)*r,Math.sin(a)*r*.37,r*s*.21,r*s*.21,'#99efff');ctx.restore();
      }
      ctx.restore();
    }
    function burst(x,y,q,color){
      ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=(1-q)*.92;
      for(let i=0;i<44;i++){
        const a=i*2.4,r=(92+i%8*27)*q,z=Math.cos(i*1.83)*r,s=410/(410+z);
        ctx.save();ctx.translate(x+Math.sin(a)*r*s,y+Math.cos(a)*r*s+70*q*q);ctx.rotate(-a);
        glow(0,0,2*s,10*s,color);ctx.restore();
      }
      ctx.restore();
    }
    function cigarette(x,y,direction,angle,scale){
      ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(direction*scale,scale);
      ctx.fillStyle=tint(['#c0a991','#ffffed','#d4c1ab','#5e4536'],-4,4);ctx.fillRect(-17,-4,26,8);
      ctx.fillStyle=tint(['#915227','#facc7b','#aa591f','#54301c'],-4,4);ctx.fillRect(-17,-4,9,8);
      ctx.fillStyle='#481f1d';ctx.fillRect(6,-4,4,8);glow(10,0,10,9,'#ff5a0e');ctx.restore();
    }
    function flame(x,y,h,w,t,seed){
      ctx.save();ctx.imageSmoothingEnabled=true;ctx.globalCompositeOperation='lighter';
      for(let i=0;i<14;i++){
        const k=i*5.27+seed*2.3,u=(i/14+t*1.82)%1;
        const s=(1-u*.77)/(1+.27*Math.cos(k+t*4));
        const dx=Math.sin(k+t*5+u*3)*w*.31*s;
        glow(x+dx,y-h*(.12+.88*u),w*.43*s,h*.33*s,i%4?'#f53906':'#ff9d12');
      }
      ctx.restore();
    }
    return {prop,debris,link,cable,block,orb,burst,cigarette,flame,glow};
  }
  const iconProps={
    dario:['personnelBus','regionalPlane'],angel:['load','hook'],primitivo:['forklift','container'],
    peluche:['concrete','concreteHose'],linares:[null,'transformer'],german:[null,'helmet'],
    matias:['bottle','lizard'],fernando:[null,'fuel']
  };
  function icons(panel,kind){
    panel.querySelectorAll('.skill-art img').forEach((img,i)=>{
      const key=iconProps[kind]?.[i];
      const paint=()=>{
        if(!img.isConnected)return;
        const c=document.createElement('canvas');c.width=252;c.height=144;
        const g=c.getContext('2d'),fx=createPainter(g);
        g.scale(1.5,1.5);
        if(key){
          const [sheet,index]=lookup[key],tile=frames[sheet][index];
          if(!images[sheet].naturalWidth)return;
          const w=Math.min(154,88*tile[2]/tile[3]);
          fx.prop(key,84,48,w,0,1,1,.5);
          if(key==='bottle'){
            fx.prop('can',45,56,37,-.44,1,1,.5);fx.prop('wrapper',121,49,53,.52,1,1,.5);
          }
          if(key==='fuel')fx.flame(115,87,72,34,.64,6);
          if(key==='helmet')fx.prop('cone',42,56,47,0,1,1,.5);
        }else if(kind==='gabriel'){
          for(let k=0;k<3;k++)fx.block(13+k*30,21+26*k,75,16,i?'#ff3263':'#42caff',k);
        }else if(kind==='tren'){
          fx.orb(84,47,.7,33);
          if(i)fx.burst(84,46,.27,'#3d85ff');
        }else if(kind==='fernando'){
          for(let k=0;k<3;k++)fx.cigarette(79,25+k*22,1,-.21,2.3);
        }else if(kind==='german'){
          for(let k=0;k<7;k++)fx.link(19+k*21,45+14*Math.sin(k),.5*Math.cos(k),k,1.8);
        }else if(kind==='linares'){
          fx.cable({y:48,age:.65,direction:1},126,9,48);fx.orb(139,48,.46,16);
        }else return;
        c.style.cssText='width:100%;height:100%;object-fit:contain;filter:drop-shadow(2px 3px 1px #000b)';
        img.replaceWith(c);
      };
      const sheet=key&&images[lookup[key][0]];
      if(sheet&&!sheet.complete)sheet.addEventListener('load',paint,{once:true});
      else paint();
    });
  }
  return {draw,scene,shadows,camera,zoom,createPainter,icons};
})();

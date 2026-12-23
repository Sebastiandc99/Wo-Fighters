"use strict";
// Presentation only. The original simulation owns movement, facing, collision and timing.
window.rinconArena = (() => {
  const frames = {"matias":[[45,3,182,266],[288,3,241,266],[561,3,239,266],[859,3,186,266],[16,275,241,266],[275,351,266,190],[591,275,179,266],[872,275,160,266],[39,589,195,224],[308,547,201,266],[595,573,171,240],[853,656,199,157],[51,819,170,266],[280,836,257,249],[557,819,247,266],[892,819,121,266]],"peluche":[[47,3,179,266],[281,3,255,266],[554,3,252,266],[851,3,203,266],[23,275,227,266],[275,361,266,180],[595,275,171,266],[846,275,213,266],[37,585,198,228],[307,547,202,266],[609,576,142,237],[856,648,193,165],[44,819,184,266],[275,858,266,227],[547,826,266,259],[878,819,148,266]],"angel":[[42,3,189,266],[287,3,243,266],[558,3,245,266],[859,3,187,266],[13,275,247,266],[275,355,266,186],[587,275,187,266],[868,275,169,266],[37,587,198,226],[305,547,207,266],[593,574,174,239],[851,643,202,170],[49,819,174,266],[275,840,266,245],[553,819,254,266],[886,819,132,266]],"primitivo":[[39,3,194,266],[287,3,243,266],[557,3,246,266],[859,3,187,266],[13,275,247,266],[275,348,266,193],[586,275,188,266],[867,275,170,266],[30,585,213,228],[305,547,206,266],[593,573,175,240],[849,638,207,175],[44,819,184,266],[275,830,266,255],[557,819,247,266],[886,819,133,266]],"german":[[40,3,192,266],[287,3,242,266],[557,3,247,266],[858,3,188,266],[16,275,240,266],[275,352,266,189],[590,275,180,266],[868,275,168,266],[36,585,201,228],[305,547,207,266],[592,568,176,245],[849,638,206,175],[48,819,176,266],[276,830,264,255],[557,819,247,266],[888,819,129,266]],"dario":[[41,3,190,266],[287,3,242,266],[555,3,251,266],[857,3,191,266],[13,275,247,266],[275,352,266,189],[587,275,186,266],[869,275,166,266],[36,589,201,224],[304,547,208,266],[591,575,178,238],[853,647,199,166],[49,819,175,266],[280,838,256,247],[555,819,251,266],[889,819,127,266]],"linares":[[43,3,186,266],[288,3,240,266],[558,3,245,266],[860,3,184,266],[14,275,244,266],[275,356,266,185],[591,275,178,266],[870,275,165,266],[37,586,198,227],[305,547,206,266],[595,572,170,241],[855,634,194,179],[50,819,173,266],[278,840,261,245],[556,819,248,266],[891,819,122,266]],"tren":[[43,3,187,266],[287,3,242,266],[558,3,244,266],[856,3,193,266],[15,275,242,266],[275,349,266,192],[591,275,178,266],[869,275,166,266],[36,580,201,233],[307,547,202,266],[594,569,172,244],[846,645,212,168],[50,819,173,266],[276,832,265,253],[558,819,245,266],[891,819,123,266]],"gabriel":[[42,3,188,266],[285,3,246,266],[556,3,248,266],[860,3,184,266],[12,275,249,266],[275,355,266,186],[589,275,183,266],[870,275,164,266],[36,587,201,226],[305,547,206,266],[595,576,170,237],[854,647,197,166],[49,819,175,266],[276,837,264,248],[555,819,250,266],[890,819,124,266]],"fernando":[[44,3,184,266],[285,3,247,266],[558,3,244,266],[863,3,178,266],[14,275,244,266],[275,357,266,184],[590,275,181,266],[870,275,165,266],[35,591,203,222],[305,547,207,266],[595,576,170,237],[855,655,195,158],[51,819,171,266],[279,844,258,241],[554,819,253,266],[891,819,122,266]],"crowd":[[72,3,61,198],[279,3,55,198],[478,3,64,198],[674,3,80,198],[72,207,61,198],[276,207,61,198],[473,207,75,198],[676,207,77,198]]};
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
    const pose=ghost && frame.pose>=0 && frame.pose<=14 ? frame.pose:poseOf(f,frame);
    const tile=frames[kind][pose];
    const height=(stats[kind].height*FIGHTER_SCALE*.85+32)*heights[pose];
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
  return {draw,scene,shadows};
})();

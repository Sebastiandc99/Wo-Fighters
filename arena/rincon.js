"use strict";
// Presentation only. The original simulation owns movement, facing, collision and timing.
window.rinconArena = (() => {
  const frames = {"matias":[[46,3,181,266],[287,3,243,266],[560,3,241,266],[858,3,189,266],[21,275,230,266],[275,352,266,189],[587,275,186,266],[867,275,171,266],[27,563,218,250],[296,547,224,266],[582,547,196,266],[842,633,220,180],[51,819,170,266],[276,819,265,266],[559,819,243,266],[891,819,122,266]],"peluche":[[63,18,179,267],[329,19,255,266],[634,17,252,268],[963,18,203,267],[39,323,227,266],[323,409,266,180],[675,323,171,266],[958,322,213,267],[53,665,198,228],[355,627,202,266],[689,656,142,237],[968,728,193,165],[60,931,184,266],[323,970,266,227],[627,938,266,259],[990,929,148,268],[70,1235,163,266],[374,1235,164,266],[677,1234,165,267],[980,1235,167,266]],"angel":[[42,2,189,267],[287,2,243,267],[558,3,245,266],[859,2,187,267],[13,274,247,267],[275,355,266,186],[587,275,187,266],[868,275,169,266],[37,587,198,226],[305,547,207,266],[593,574,174,239],[851,643,202,170],[49,819,174,266],[275,840,266,245],[553,817,254,268],[886,817,132,268],[55,1091,162,267],[323,1092,170,266],[599,1092,163,266],[871,1094,162,264]],"primitivo":[[36,2,201,267],[283,2,251,267],[554,2,252,267],[851,2,203,267],[13,275,247,266],[275,358,266,183],[582,275,196,266],[858,275,188,266],[10,558,252,255],[295,547,227,266],[587,547,187,266],[837,604,231,209],[43,819,187,266],[275,819,266,266],[554,818,252,267],[884,817,136,268],[48,1091,176,266],[320,1091,176,266],[592,1091,176,266],[865,1091,175,266]],"german":[[40,1,192,268],[287,2,242,267],[557,2,247,267],[855,3,191,266],[16,274,240,267],[275,352,266,189],[590,274,180,267],[868,274,168,267],[36,582,201,231],[305,546,207,267],[592,566,176,247],[849,637,206,176],[48,819,176,266],[276,830,264,255],[557,817,247,268],[888,818,129,267],[35,1091,203,267],[307,1091,203,267],[566,1091,229,267],[850,1091,204,267]],"dario":[[36,3,201,266],[288,3,241,266],[553,3,255,266],[855,3,194,266],[15,275,242,266],[275,361,266,180],[584,275,193,266],[865,275,175,266],[19,560,235,253],[297,547,222,266],[585,547,191,266],[838,620,228,193],[49,819,175,266],[275,829,266,256],[553,819,254,266],[886,819,133,266]],"linares":[[43,3,186,266],[288,3,240,266],[558,3,245,266],[860,0,184,269],[14,275,244,266],[275,356,266,185],[591,275,178,266],[870,275,165,266],[37,586,198,227],[305,547,206,266],[595,572,170,241],[855,634,194,179],[50,819,173,266],[278,840,261,245],[556,818,248,267],[891,819,122,266],[34,1093,205,265],[301,1091,214,267],[578,1091,205,267],[850,1091,205,267]],"tren":[[41,3,191,266],[291,3,235,266],[555,3,250,266],[855,3,194,266],[24,275,225,266],[275,356,266,185],[586,275,189,266],[863,275,179,266],[20,557,233,256],[295,547,227,266],[590,547,181,266],[833,622,238,191],[50,819,173,266],[275,834,266,251],[557,819,246,266],[891,819,122,266],[38,1091,197,266],[310,1091,196,266],[580,1091,201,266],[854,1091,196,266]],"gabriel":[[58,19,188,266],[333,19,246,266],[636,17,248,268],[972,17,184,268],[28,323,249,266],[323,403,266,186],[669,323,183,266],[982,323,164,266],[52,667,201,226],[353,627,206,266],[675,656,170,237],[966,726,197,167],[65,931,175,266],[324,949,264,248],[635,930,250,267],[1002,928,124,269],[75,1234,154,267],[379,1235,154,266],[682,1234,155,267],[986,1234,156,267]],"fernando":[[60,19,184,266],[333,19,247,266],[638,19,244,266],[975,19,178,266],[30,323,244,266],[323,405,266,184],[670,323,181,266],[982,323,165,266],[51,671,203,222],[353,627,207,266],[675,656,170,237],[967,735,195,158],[67,931,171,266],[327,956,258,241],[634,931,253,266],[1003,931,122,266],[75,1235,153,266],[380,1235,152,266],[683,1235,153,266],[986,1235,155,266]],"crowd":[[72,3,61,198],[279,3,55,198],[478,3,64,198],[674,3,80,198],[72,207,61,198],[276,207,61,198],[473,207,75,198],[676,207,77,198]],"intro3":[[48,3,176,266],[320,3,176,266],[592,3,176,266],[865,3,175,266],[50,275,172,266],[322,275,173,266],[594,275,172,266],[866,275,173,266],[38,547,197,266],[310,547,196,266],[580,547,201,266],[854,547,196,266],[39,819,194,266],[312,819,193,266],[583,819,195,266],[854,819,196,266]]};
  Object.assign(frames,{"props0":[[3,162,488,329],[497,174,488,317],[21,596,452,389],[655,568,173,417],[3,1258,488,221],[497,1334,488,145]],"props1":[[30,95,435,396],[506,96,471,395],[3,728,488,257],[497,628,488,357],[3,1126,488,353],[497,1253,488,226]],"props2":[[27,3,167,214],[223,59,214,158],[443,6,214,211],[705,3,130,214],[40,223,140,214],[223,258,214,179],[443,258,214,179],[681,223,178,214]]});
  // Each profile sheet carries 16 complete combat sprites and 4 entrance poses.
  const profileSheets = new Set(['angel','german','primitivo','linares','peluche','gabriel','fernando','tren']);
  const versions = { angel:17, german:17, primitivo:17, linares:17,
    tren:16, fernando:12, peluche:11, gabriel:11, matias:9, dario:9, intro3:9 };
  const images = {};
  for (const name of Object.keys(frames)) {
    const image = images[name] = new Image();
    image.decoding = 'async';
    const suffix=versions[name] ? '-v'+versions[name] : '-hd';
    image.src = 'arena/' + name + suffix + '.webp';
  }

  // Darío holding the radio to his mouth (scripts/build-radio-pose.py).
  const radioPose=new Image();radioPose.decoding='async';radioPose.src='arena/dario-radio.webp';
  let radioTile=null;
  const radioCell=()=>radioTile??=[0,0,radioPose.naturalWidth,radioPose.naturalHeight];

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
  // The audience wears the same uniform as the fighters. Bake it darker and
  // slightly out of focus once, so the fight always reads in front of it.
  const crowdScale=.34;let softCrowd=null;
  function crowdSheet(){
    if(softCrowd)return softCrowd;
    const image=images.crowd,c=document.createElement('canvas');
    c.width=Math.round(image.naturalWidth*crowdScale);c.height=Math.round(image.naturalHeight*crowdScale);
    const g=c.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(image,0,0,c.width,c.height);
    g.globalCompositeOperation='source-atop';g.fillStyle='rgba(17,20,44,.50)';g.fillRect(0,0,c.width,c.height);
    return softCrowd=c;
  }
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
      ctx.globalAlpha=i<6 ? .85 : .95;
      ctx.drawImage(crowdSheet(),...tile.map(v=>v*crowdScale),-w/2,-h,w,h);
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
    const scene=fatality.ownerPose(f);
    if(scene>=0)return scene;
    if(frame.concrete || f.safetyHold>0 || f.knockdown) return 3;
    if(f.action==='roll')return f.kind==='tren'?0:11;
    const crafted=craft.pose(f);
    if(crafted>=0)return crafted;
    const hold=grapplePose(f);
    if(hold>=0)return hold;
    if(workCinematic?.target===f&&workCinematic.owner.kind==='fernando'&&!f.guarding&&!workCinematic.impact){
      const pose=superShow.fernandoVictimPose(workCinematic.elapsed);if(pose)return pose;
    }
    if(workCinematic?.owner===f) {
      const {elapsed:t,impactAt}=workCinematic;
      if(f.kind==='fernando')return superShow.fernandoPose(t);
      if(workCinematic.prelude>0)return 15;
      if(f.kind==='dario'||f.kind==='gabriel')return t>impactAt+.24?15:f.kind==='gabriel'?(t<.5?9:t<1.62?4:t<impactAt-.12?12:1):t<.95?12:4;
      if(t>impactAt+.38)return 0;
      if(f.kind==='matias'||f.kind==='tren'||f.kind==='angel')return t<.4?12:t<.83?4:0;
      if(f.kind==='german')return t<.10?9:t<impactAt-.20?12:1;
      if(f.kind==='primitivo')return t<.34?12:4;
      return t<.20?9:4;
    }
    if(frame.pose===20 || frame.pose===21 || state==='intro' && introElapsed<.62) return 15;
    if(f.action==='special') return actionProgress(f)<.13?9:actionProgress(f)>.84?0:4;
    if(f.guarding || f.action==='block')return f.crouching?8:9;
    // Hit while ducking: the body folds on the floor before it is thrown back.
    if(f.action==='hit')return f.hitLow&&f.actionDuration-f.actionTime<.11?8:3;
    if(f.action==='kick'||f.action==='punch'||f.action==='uppercut'){
      const m=f.moveSpec, t=f.actionDuration-f.actionTime;
      if(m && t<m.startup*.63)return f.action==='uppercut'||f.lowAttack?8:f.grounded?0:10;
      if(m && t>m.startup+m.active+m.recovery*.42)return f.lowAttack?8:f.grounded?0:10;
      if(m?.pose!==undefined)return m.pose;
      if(f.action==='uppercut')return 12;
      if(f.action==='punch')return 1;
      return f.lowAttack?5:f.kickStyle==='airKick'?13:f.kickStyle==='volley'?14:2;
    }
    return frame.pose>=0&&frame.pose<=15?frame.pose:0;
  }

  // Foot and pelvis anchors for each pose. Keep the supporting leg planted on extension.
  const anchors=[.50,.386,.26,.53,.406,.265,.49,.50,.5,.50,.5,.5,.48,.35,.24,.5];
  const heights=[1,1,.975,1,1,.61,1,1,.70,1,.72,.53,1.09,.80,.95,1.025];
  // Freeze the pose and contact distance at emission. A trail must not depend
  // on what either fighter (including a same-character opponent) does later.
  function trailPose(f){
    return {pose:poseOf(f,{pose:poseFor(f)}),reach:f.moveSpec?.reach,grounded:f.grounded};
  }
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
    const cheer=ghost?-1:victoryPoseTime(f);
    if(cheer>0){
      const [sheet,start]=lookup[kind],picture=images[sheet];
      if(picture.naturalWidth){
        const i=cheer<.16?1:2,shot=frames[sheet][start+i],tall=guardHeight*(1+.012*Math.sin(cheer*5)),wide=tall*shot[2]/shot[3];
        return {f,pose:40+i,image:picture,tile:shot,height:tall,width:wide,offset:-wide*.5};
      }
    }
    const trail=ghost && frame.trailPose;
    if(!ghost && kind==='dario' && radioPose.naturalWidth && f.action==='special' && f.specialStyle==='personnelBus' && !workCinematic && f.actionTime>.10 && f.actionDuration-f.actionTime>.04){
      const height=guardHeight,width=height*radioPose.naturalWidth/radioPose.naturalHeight;
      return {f,pose:50,image:radioPose,tile:radioCell(),height,width,offset:-width*anchors[0]};
    }
    const pose=trail?trail.pose:(state==='intro'||state==='paused' && pauseFrom==='intro')?0:ghost && frame.pose>=0 && frame.pose<=14 ? frame.pose:poseOf(f,frame);
    const tile=frames[kind][pose];
    const height=guardHeight*(heights[pose]??1);
    const width=height*tile[2]/tile[3];
    // Match limb extension to the unchanged collision reach, including short-range fighters.
    let offset=-width*(anchors[pose]??.5);
    const reachUnits=ghost?trail?.reach:f.moveSpec?.reach;
    if(reachUnits && [1,2,5,13,14].includes(pose)) {
      const reach=reachUnits*FIGHTER_SCALE;
      const front=reach+Math.min(12,reach*.12);
      offset=Math.max(-width*.58,Math.min(-width*.22,front-width));
    }
    return {f,pose,image,tile,height,width,offset};
  }

  // Directional shadows and short, low-contrast floor reflections.
  // Both derived pictures are kept per tile, so every pose drawn from it shares them.
  const silhouettes=new Map();
  function silhouette(a){
    if(!silhouettes.has(a.tile)){
      const c=document.createElement('canvas');c.width=112;c.height=112;
      const p=c.getContext('2d');
      p.drawImage(a.image,...a.tile,0,0,112,112);
      p.globalCompositeOperation='source-in';p.fillStyle='#101222';p.fillRect(0,0,112,112);
      silhouettes.set(a.tile,c);
    }
    return silhouettes.get(a.tile);
  }
  // Flat, full-detail cut-outs: a warm rim behind the fighter and the hit flash.
  // 'stone' is the same figure under a coat of concrete.
  const RIM='#ffdca0',FLASH='#fff3d6',cutouts=new Map();
  function cutout(a,color){
    let set=cutouts.get(a.tile);if(!set)cutouts.set(a.tile,set={});
    let c=set[color];
    if(!c){
      c=set[color]=document.createElement('canvas');c.width=Math.max(1,Math.round(a.tile[2]));c.height=Math.max(1,Math.round(a.tile[3]));
      const g=c.getContext('2d');if(color==='stone')g.filter='grayscale(1) contrast(.65) brightness(1.4)';
      g.drawImage(a.image,...a.tile,0,0,c.width,c.height);
      if(color!=='stone'){g.globalCompositeOperation='source-in';g.fillStyle=color;g.fillRect(0,0,c.width,c.height);}
    }
    return c;
  }
  // Paints beforehand what these fighters will need, one small step at a time, so
  // no pose is prepared in the middle of a blow.
  function preparations(kinds){
    const steps=[()=>{if(images.crowd.naturalWidth)crowdSheet();}],wanted=new Set();
    for(const kind of new Set(kinds)){
      if(!images[kind])continue;
      const [sheet,start]=lookup[kind],own=frames[kind].map(tile=>[images[kind],tile]);
      const entrance=sheet===kind?own.splice(start,4):frames[sheet].slice(start,start+4).map(tile=>[images[sheet],tile]);
      // The entrance comes first; poses 3, 5, 8 and 9 are the ones that take blows.
      const struck=[3,5,8,9].map(pose=>frames[kind][pose]);
      for(const [image,tile] of [...entrance,...own]){
        const a={image,tile};wanted.add(tile);
        const ready=paint=>()=>{if(image.naturalWidth)paint();};
        steps.push(ready(()=>cutout(a,RIM)),ready(()=>silhouette(a)));
        if(struck.includes(tile))steps.push(ready(()=>cutout(a,FLASH)));
      }
    }
    if(kinds.includes('dario')&&radioPose.naturalWidth){
      const a={image:radioPose,tile:radioCell()};wanted.add(a.tile);steps.push(()=>cutout(a,RIM),()=>silhouette(a));
    }
    for(const store of [cutouts,silhouettes])for(const tile of store.keys())if(!wanted.has(tile))store.delete(tile);
    return steps;
  }
  function shadows(){
    if(workCinematic)return;
    for(const f of fighters){
      if(isVanished(f)||f.knockdown||grapple?.target===f)continue;
      const frame=renderedFighter(f), a=sample(frame,f);
      if(!a)continue;
      const lift=Math.max(0,FLOOR-frame.y),m=frame.motion;
      ctx.save();
      const rolling=f.action==="roll" && a.pose===11;
      ctx.translate(frame.x+(rolling?0:m.dx)+(a.dx||0),FLOOR);
      ctx.imageSmoothingEnabled=true;
      if(stageChoice!=='generadores' && lift<48 && a.pose!==11){
        ctx.save();ctx.scale(frame.facing,-.82);if(a.tilt)ctx.rotate(a.tilt*frame.facing);ctx.globalAlpha=.14*(1-lift/48);
        ctx.drawImage(a.image,...a.tile,a.offset,-a.height-lift,a.width,a.height);
        ctx.restore();
      }
      ctx.transform(frame.facing,0,stageChoice==='generadores'?-.48:.39,.16,0,0);
      if(rolling){
        ctx.translate(0,-a.height/2);ctx.rotate(actionProgress(f)*Math.PI*2*f.rollDirection*frame.facing);ctx.translate(0,a.height/2);
      }else if(a.tilt)ctx.rotate(a.tilt*frame.facing);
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
    if(ghost)ctx.globalCompositeOperation='source-over';
    if(!ghost && pose===11 && f.action==='roll'){
      const angle=actionProgress(f)*Math.PI*2*(f.rollDirection||frame.facing);
      const radius=Math.hypot(Math.sin(angle)*width/2,Math.cos(angle)*height/2);
      ctx.translate(frame.x,frame.y-radius);
      ctx.rotate(angle);ctx.scale(frame.facing,1);ctx.translate(0,height/2);
    }else{
      const low=pose===8||pose===5;
      const planted=ghost?frame.trailPose?.grounded:f.grounded&&!f.knockdown;
      const dy=low?0:planted && pose!==12?Math.max(-1,m.dy):m.dy;
      ctx.translate(frame.x+m.dx+(a.dx||0),frame.y+dy);
      ctx.rotate(m.rotation+(a.tilt||0));
      ctx.scale(frame.facing*m.scaleX,low?1:m.scaleY);
    }
    if(ghost)ctx.drawImage(silhouette(a),offset,-height,width,height);
    else{
      if(!frame.concrete&&!workCinematic){
        const rim=cutout(a,RIM),base=ctx.globalAlpha;ctx.globalAlpha=base*.75;
        ctx.drawImage(rim,offset-1.7,-height-1.5,width,height);ctx.drawImage(rim,offset+1.1,-height-1.5,width,height);ctx.globalAlpha=base;
      }
      if(frame.concrete)ctx.drawImage(cutout(a,'stone'),offset,-height,width,height);
      else ctx.drawImage(image,...tile,offset,-height,width,height);
      if(frame.shade){ctx.globalAlpha*=.86;ctx.drawImage(cutout(a,frame.shade),offset,-height,width,height);}
      else if(frame.flash>0){ctx.globalAlpha*=.42*frame.flash;ctx.drawImage(cutout(a,frame.concrete?'#ffffff':FLASH),offset,-height,width,height);}
    }
    ctx.restore();
    return true;
  }
  // Hands measured on the artwork: x from the back edge and y from the top of
  // each pose. Whatever a fighter carries hangs from here, never from thin air.
  const handSpots={
    any:{0:[.79,.25],1:[.95,.20],4:[.84,.22],6:[.78,.20],7:[.79,.21],9:[.66,.17],12:[.77,.04]},
    peluche:{4:[.80,.21],12:[.70,.03]},tren:{1:[.93,.20],4:[.79,.23],12:[.73,.04]},primitivo:{4:[.86,.22],12:[.75,.04]},
    german:{4:[.88,.22]},dario:{4:[.88,.22],12:[.74,.04]},matias:{1:[.93,.21],4:[.77,.24],12:[.76,.04]},
    fernando:{12:[.79,.04],16:[.77,.575],17:[.55,.12],19:[.68,.20]}
  };
  function hand(f){
    const frame=renderedFighter(f),a=sample(frame,f,false),spot=a&&(handSpots[f.kind]?.[a.pose]||handSpots.any[a.pose]);
    if(!spot)return null;
    const m=frame.motion,angle=m.rotation+(a.tilt||0),x=frame.facing*m.scaleX*(a.offset+spot[0]*a.width),y=m.scaleY*(spot[1]-1)*a.height;
    return {x:frame.x+m.dx+(a.dx||0)+x*Math.cos(angle)-y*Math.sin(angle),y:frame.y+m.dy+x*Math.sin(angle)+y*Math.cos(angle),pose:a.pose,tall:a.height,frame};
  }
  // Repaints the fingers over whatever was just drawn in that hand.
  function grip(f,at=hand(f),radius=9){
    if(!at)return;
    ctx.save();ctx.beginPath();ctx.arc(at.x,at.y,radius,0,Math.PI*2);ctx.clip();draw(at.frame,1,false,f);ctx.restore();
  }
  // Visible pixels of the standing frame in each original 270 px cell.
  const guardPixels={peluche:206,angel:205,primitivo:208,dario:206,gabriel:208,linares:207,german:193,matias:218,tren:206,fernando:206};
  const greetings=[[],[],[],[null,'matias',null,'dario']];
  const objects=[['forklift','container','load','hook','personnelBus','regionalPlane'],
    ['transformer','concreteHose','concrete','concreteSplash','concreteShell','lizard'],
    ['cone','helmet','fuel','bottle','can','paper','wrapper','bag']];
  const lookup={};
  objects.forEach((row,i)=>row.forEach((key,index)=>lookup[key]=['props'+i,index]));
  greetings.forEach((row,i)=>row.forEach((key,index)=>{if(key)lookup[key]=['intro'+i,index*4]}));
  for(const key of profileSheets) lookup[key]=[key,16];
  function introTime(){
    if(state!=='intro' && !(state==='paused' && pauseFrom==='intro'))return 1;
    return Math.min(1,introElapsed/ROUND_AUDIO[match.round].timing.fight);
  }
  // The two fighters answer each other. Their final stance lands before the bell.
  // Distance of the step, body lean, depth of the knee bend, time of the gesture.
  const entrances={
    angel:[11,.036,.034,.33],german:[8,.025,.025,.39],primitivo:[6,.018,.039,.44],
    linares:[15,.044,.032,.36],gabriel:[12,.035,.029,.36],fernando:[9,.031,.026,.42],
    matias:[10,.029,.026,.34],tren:[15,.043,.038,.37],peluche:[10,.035,.032,.39],
    dario:[8,.022,.034,.41]
  };
  function greeting(f,kind,height,q){
    const [sheet,start]=lookup[kind],image=images[sheet];
    if(!image.naturalWidth)return;
    const [step,lean,bend,beat]=entrances[kind];
    const reply=f===fighters[0]?0:.135;
    const t=Math.max(0,Math.min(1,(q-reply)/(.87-reply)));
    const i=t<beat-.18?0:t<beat+.06?1:t<.79?2:3;
    const windup=Math.sin(Math.PI*smoothstep(t/beat));
    const push=smoothstep((t-beat+.09)/.21)-smoothstep((t-.68)/.29);
    const plant=Math.sin(Math.PI*smoothstep((t-.73)/.27));
    const dx=f.facing*step*(push-.34*windup);
    const tilt=f.facing*lean*(push-.59*windup-.22*plant);
    const tile=frames[sheet][start+i];
    height*=1-bend*(windup+.68*plant)+.008*push;
    const width=height*tile[2]/tile[3];
    return {f,pose:30+i,image,tile,height,width,offset:-width*.5,dx,tilt};
  }
  // Separate parallax planes. Keep the backdrop full bleed and land at 1:1.
  function zoom(layer){
    const t=introTime();
    if(t>=1)return 1;
    const approach=smoothstep(t/.56),drift=smoothstep((t-.46)/.25);
    const settle=smoothstep((t-.71)/.29);
    const near=layer==='stage'?.14:layer==='fans'?.225:.37;
    const wide=layer==='stage'?0:layer==='fans'?.47:.54;
    return 1-wide*(1-approach)+near*(.88*approach+.12*drift-settle);
  }
  function camera(layer){
    const scale=zoom(layer);
    if(scale===1)return;
    const pivot=321+46*(1-smoothstep(introTime()/.5));
    ctx.translate(480,pivot);ctx.scale(scale,scale);ctx.translate(-480,-pivot);
  }

  const linkSkins=[];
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
    // Shared snapshots of two perpendicular molded safety links. Draw all the far
    // halves before the near halves so each link actually passes through the next.
    function linkSkin(white){
      if(linkSkins[+white])return linkSkins[+white];
      const unit=4,w=28*unit,h=18*unit;
      const tilt=(white?-55:35)*Math.PI/180,cs=Math.cos(tilt),sn=Math.sin(tilt);
      const paint=white?[240,244,250]:[237,21,31];
      const layers=[0,1].map(()=>{
        const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
        const g=canvas.getContext('2d');
        return {canvas,g,pixels:g.createImageData(w,h),depth:new Float32Array(w*h).fill(-Infinity)};
      });
      // Sweep a round plastic tube around a stadium-shaped centreline, using a
      // depth buffer and surface normals for diffuse light, specular and rim light.
      const rad=2.22,loop=5.1,straight=5;
      function section(x,y,ax,ay){
        const layer=layers[+(y*sn>=0)];
        for(let n=0;n<128;n++){
          const a=n*Math.PI/64,co=Math.cos(a),si=Math.sin(a);
          const nx=ax*co,ny=ay*co*cs-si*sn,nz=ay*co*sn+si*cs;
          if(nz<-.08)continue;
          const u=Math.floor(w/2+unit*(x+rad*nx)),v=Math.floor(h/2+unit*(y*cs+rad*ny));
          const k=v*w+u,z=y*sn+rad*nz;
          if(z<layer.depth[k])continue;
          layer.depth[k]=z;
          const light=Math.max(0,-nx*.28-ny*.74+nz*.61);
          const shine=159*Math.pow(Math.max(0,-nx*.16-ny*.41+nz*.898),32);
          const rim=57*Math.pow(Math.max(0,ny*.85+nz*.52),14);
          const shade=(.35+.7*light)*(1-.28*Math.max(0,(Math.abs(x)-7)/3.1)*(nz<.7?1:.38));
          const px=layer.pixels.data;
          for(let c=0;c<3;c++)px[k*4+c]=paint[c]*shade+shine+rim*(.74+c*.13);
          px[k*4+3]=255;
        }
      }
      for(const side of [-1,1]){
        for(let n=0;n<=90;n++)section((n/45-1)*straight,side*loop,0,side);
        for(let n=0;n<=210;n++){
          const a=Math.PI*(n/210-.5),ax=side*Math.cos(a),ay=Math.sin(a);
          section(side*straight+loop*ax,loop*ay,ax,ay);
        }
      }
      return linkSkins[+white]=layers.map(layer=>{
        layer.g.putImageData(layer.pixels,0,0);return layer.canvas;
      });
    }
    function interlock(links){
      if(!links.length)return;
      ctx.save();ctx.imageSmoothingEnabled=true;
      for(let pass=0;pass<2;pass++){
        for(const l of links){
          ctx.save();ctx.translate(l.x,l.y);ctx.rotate(l.angle);ctx.scale(l.sx,l.sy);
          ctx.drawImage(linkSkin(l.white)[pass],-14,-9,28,18);ctx.restore();
        }
      }
      ctx.restore();
    }
    function chainAttack(p,x){
      const frame=renderedFighter(p.owner),sprite=sample(frame,p.owner);
      if(!sprite)return throwChain(frame.x+48*p.direction,frame.y-124,x,p.y,p.age);
      // Pin the first link to the near palm, using the same transform as the actor.
      const m=frame.motion,extended=sprite.pose===4;
      const u=frame.facing*m.scaleX*(sprite.offset+sprite.width*(extended?.835:.78));
      const v=-sprite.height*m.scaleY*(extended?.76:.735);
      const cs=Math.cos(m.rotation),sn=Math.sin(m.rotation);
      const hx=frame.x+m.dx+u*cs-v*sn,hy=frame.y+Math.max(-1,m.dy)+u*sn+v*cs;
      const target=p.owner===player?cpu:player;
      if(p.contactDone&&target.safetyHold>0){
        const edge=target.x-p.direction*(stats[target.kind].width+12)*FIGHTER_SCALE;
        x=p.direction>0?Math.min(x,edge):Math.max(x,edge);
      }
      if((x-hx)*p.direction>0)throwChain(hx,hy,x,p.y,p.age);
    }
    function throwChain(hx,hy,x,y,t,scale=1){
      // Resample the catenary by arc length. The links follow the local tangent
      // even during the snap back, instead of stretching apart on steep slopes.
      const dx=x-hx,dy=y-hy,span=Math.hypot(dx,dy),pitch=15.7*scale;
      const wave=Math.min(19*scale,span*.058),sag=Math.min(30*scale,span*.066);
      let length=0,prevX=hx,prevY=hy;
      const path=[{x:hx,y:hy,d:0}];
      for(let i=1;i<=64;i++){
        const q=i/64,u=hx+dx*q;
        const v=hy+dy*q+Math.sin(q*Math.PI)*(sag+wave*Math.sin(q*7-t*18));
        length+=Math.hypot(u-prevX,v-prevY);prevX=u;prevY=v;path.push({x:u,y:v,d:length});
      }
      const count=Math.max(1,Math.round(length/pitch)),step=length/count;
      const links=[];
      let j=1;
      for(let i=0;i<=count;i++){
        const d=i*step;
        while(j<64&&path[j].d<d)j++;
        const a=path[j-1],b=path[j],m=(d-a.d)/Math.max(.0001,b.d-a.d);
        links.push({x:lerp(a.x,b.x,m),y:lerp(a.y,b.y,m),angle:Math.atan2(b.y-a.y,b.x-a.x),
          white:i%2,sx:Math.max(.5*scale,step/15.7),sy:scale});
      }
      interlock(links);
    }
    function wrapChain(frame,progress,behind,radius){
      if(progress<=0)return;
      const height=guardPixels[frame.kind]*stats[frame.kind].size*FIGHTER_SCALE/270;
      const span=height*.44,top=frame.y-height*.74,depth=radius*.19;
      const turns=Math.PI*6,run=turns*radius,links=[];
      // Keep the red/white phase at the front of all three turns as they tighten.
      const count=6*Math.max(5,Math.round(Math.hypot(run,span)/(6*13.6)));
      for(let i=0;i<=Math.floor(progress*count);i++){
        const q=i/count,a=q*turns-Math.PI/2,sa=Math.sin(a),ca=Math.cos(a);
        if((sa<0)!==behind)continue;
        const dx=-sa*run,dy=span+ca*depth*turns;
        const sx=Math.max(.27,Math.hypot(dx,dy)/(15.7*count));
        links.push({x:frame.x+ca*radius,y:top+q*span+sa*depth,angle:Math.atan2(dy,dx),
          white:i%2,sx,sy:.82+.10*sa});
      }
      ctx.save();if(behind)ctx.globalAlpha*=.69;interlock(links);ctx.restore();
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
    return {linkSkin,prop,debris,chainAttack,throwChain,wrapChain,cable,block,burst,cigarette,flame,glow};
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
          electricity.orb(84,47,.7,33,g,fx.glow);
          if(i)fx.burst(84,46,.27,'#3d85ff');
        }else if(kind==='fernando'){
          for(let k=0;k<3;k++)fx.cigarette(79,25+k*22,1,-.21,2.3);
        }else if(kind==='german'){
          fx.throwChain(21,62,147,31,.29,2.1);
        }else if(kind==='linares'){
          fx.cable({y:48,age:.65,direction:1},126,9,48);electricity.orb(139,48,.46,16,g,fx.glow);
        }else return;
        c.style.cssText='width:100%;height:100%;object-fit:contain;filter:drop-shadow(2px 3px 1px #000b)';
        img.replaceWith(c);
      };
      const name=key&&lookup[key][0],sheet=images[name];
      const show=()=>artwork.prepare(sheet,frames[name]).then(paint);
      if(!sheet)paint();
      else if(!sheet.complete)sheet.addEventListener('load',show,{once:true});
      else show();
    });
  }
  // Every picture a fight between these two can ask for, with its tiles.
  function pictures(kinds){
    const names=new Set(['props0','props1','props2']);
    for(const k of kinds)if(images[k]){names.add(k);names.add(lookup[k][0]);}
    const list=[...names].map(name=>[images[name],frames[name]]);
    if(!softCrowd)list.push([images.crowd]);
    if(kinds.includes('dario'))list.push([radioPose]);
    return list;
  }
  // Drawn height of the standing sprite, for moves that carry a whole body.
  const bodyHeight=kind=>guardPixels[kind]?guardPixels[kind]*stats[kind].size*FIGHTER_SCALE/270:0;
  // One pose of a fighter, or one object, for scenes that draw them by hand.
  function cut(kind,pose){
    const image=images[kind],tile=frames[kind]?.[pose];if(!image?.naturalWidth||!tile)return null;
    const height=bodyHeight(kind)*(heights[pose]||1),width=height*tile[2]/tile[3];
    return {image,tile,width,height,offset:-width*(anchors[pose]??.5)};
  }
  function still(key){
    if(!lookup[key])return null;
    const [sheet,index]=lookup[key],image=images[sheet];return image?.naturalWidth?{image,tile:frames[sheet][index]}:null;
  }
  const api={hand,grip,cut,still,bodyHeight,draw,scene,shadows,camera,zoom,createPainter,icons,trailPose,pictures,preparations};
  return api;
})();

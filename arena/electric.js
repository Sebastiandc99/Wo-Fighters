"use strict";
// Electric arcs of the 3D arena. Paths are fractal and have depth: strands that
// come forward are thicker and brighter. No blur filters, so phones keep up.
const electricity = (() => {
  // Small seeded generator: the same instant always draws the same arc.
  function dice(seed){let v=(Math.floor(seed*8191)^0x2f6e2b1)>>>0;return ()=>{v=Math.imul(v^v>>>15,1|v);v^=v+Math.imul(v^v>>>7,61|v);return ((v^v>>>14)>>>0)/4294967296;};}
  // Arcs re-strike irregularly rather than on an even beat.
  const strike=(time,seed)=>Math.floor(time*24+Math.sin(time*9+seed)*.7);
  function path(x1,y1,x2,y2,rough,random){
    let points=[[x1,y1,0],[x2,y2,0]];
    const length=Math.hypot(x2-x1,y2-y1)||1,nx=-(y2-y1)/length,ny=(x2-x1)/length;
    let sway=length*rough,step=length;
    while(step>9&&points.length<130){
      const next=[points[0]];
      for(let i=1;i<points.length;i++){
        const a=points[i-1],b=points[i],k=(random()-.5)*2*sway,along=.5+(random()-.5)*.28;
        next.push([a[0]+(b[0]-a[0])*along+nx*k,a[1]+(b[1]-a[1])*along+ny*k,(a[2]+b[2])/2+(random()-.5)*2*sway],b);
      }
      points=next;sway*=.54;step/=2;
    }
    return points;
  }
  function trace(g,points){g.beginPath();g.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)g.lineTo(points[i][0],points[i][1]);}
  // Halo passes follow the whole path; the core changes width with depth.
  function light(g,points,width,power,taper){
    for(const [scale,color,alpha] of [[9,'#1b3dff',.055],[4.6,'#2f7dff',.12],[2.1,'#6cc4ff',.34]]){
      g.strokeStyle=color;g.globalAlpha=alpha*power;g.lineWidth=width*scale;trace(g,points);g.stroke();
    }
    // Pieces of nearly the same depth are painted in one go: a storm has thousands.
    const last=points.length-1,stride=last>40?2:1,layers=new Map();
    for(let i=0;i<last;i+=stride){
      const a=points[i],b=points[Math.min(last,i+stride)],depth=Math.round(Math.max(.45,Math.min(1.7,1+a[2]/70))*10)/10;
      const thin=taper?1-Math.round(i/last*5)/5*.8:1,key=depth*100+thin;
      let layer=layers.get(key);if(!layer)layers.set(key,layer={depth,thin,pieces:[]});
      layer.pieces.push(a,b);
    }
    g.strokeStyle='#f6fdff';
    for(const {depth,thin,pieces} of layers.values()){
      g.globalAlpha=Math.min(1,power*(.55+.45*depth));g.lineWidth=Math.max(.7,width*.62*depth*thin);g.beginPath();
      for(let i=0;i<pieces.length;i+=2){g.moveTo(pieces[i][0],pieces[i][1]);g.lineTo(pieces[i+1][0],pieces[i+1][1]);}
      g.stroke();
    }
  }
  function branches(g,points,width,power,random,level){
    const last=points.length-1,count=Math.min(level?3:6,Math.floor(last/(level?7:9)));
    for(let n=0;n<count;n++){
      const i=2+Math.floor(random()*(last-3)),a=points[i],b=points[Math.min(last,i+3)];
      const heading=Math.atan2(b[1]-a[1],b[0]-a[0])+(random()<.5?-1:1)*(.35+random()*.75);
      const total=Math.hypot(points[last][0]-points[0][0],points[last][1]-points[0][1]),l=(.10+random()*.24)*total*(level?.55:1);
      if(l<9)continue;
      const twig=path(a[0],a[1],a[0]+Math.cos(heading)*l,a[1]+Math.sin(heading)*l,.17,random);
      light(g,twig,width*(.30+random()*.22),power*.8,true);
      if(!level&&l>60)branches(g,twig,width*.5,power*.8,random,1);
    }
  }
  function bolt(g,x1,y1,x2,y2,time,width=3,seed=0){
    const now=strike(time,seed),length=Math.hypot(x2-x1,y2-y1);if(length<2)return;
    const w=Math.max(1,Math.min(7,width*.62));
    g.save();g.globalCompositeOperation='lighter';g.lineJoin='round';g.lineCap='round';
    // The channel left by the previous strike still glows.
    const old=dice(now-1+seed*37.7+3);light(g,path(x1,y1,x2,y2,.15,old),w*.55,.30,false);
    const random=dice(now+seed*37.7+3),power=.72+random()*.28;
    const main=path(x1,y1,x2,y2,.15,random);
    light(g,main,w,power,false);branches(g,main,w,power,random,0);
    // Heavy discharges are a bundle of strands twisting around each other.
    for(let s=0;s<(width>10?3:width>4.5?1:0);s++)light(g,path(x1,y1,x2,y2,.20,random),w*.42,power*.75,false);
    g.restore();
  }
  // Ball of plasma: filaments run from the core to a turning sphere.
  function orb(x,y,t,r,g=ctx,glow=edition.glow){
    if(r<=1)return;
    const now=strike(t,1),random=dice(now+91);
    g.save();g.globalCompositeOperation='lighter';g.lineJoin=g.lineCap='round';
    g.globalAlpha=.55;glow(x,y,r*2.3,r*2.3,'#1746ff');
    g.globalAlpha=.30;glow(x,y,r*1.15,r*1.15,'#3f9dff');
    const shell=g.createRadialGradient(x,y,r*.55,x,y,r*1.04);shell.addColorStop(0,'rgba(40,110,255,0)');shell.addColorStop(.86,'rgba(90,180,255,.30)');shell.addColorStop(1,'rgba(160,225,255,0)');
    g.globalAlpha=1;g.fillStyle=shell;g.fillRect(x-r*1.1,y-r*1.1,r*2.2,r*2.2);
    for(let i=0;i<9;i++){
      const latitude=Math.acos(1-2*(i+.5)/9),turn=i*2.4+t*(2.2+i%3),px=Math.sin(latitude)*Math.cos(turn),pz=Math.sin(latitude)*Math.sin(turn),py=Math.cos(latitude);
      const front=.45+.55*(pz+1)/2,ex=x+px*r,ey=y+py*r;
      light(g,path(x,y,ex,ey,.20,random),Math.max(.8,r*.055)*front,front*.8,false);
      g.globalAlpha=front;glow(ex,ey,r*.20*front,r*.20*front,'#8fdcff');
    }
    g.globalAlpha=.9;glow(x,y,r*.55,r*.55,'#bfe9ff');g.restore();
  }
  // Current crawling around a body: the part of each turn behind it is dimmed.
  function coat(x,y,height,radius,t){
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineJoin=ctx.lineCap='round';
    ctx.globalAlpha=.30+.12*Math.sin(t*61);edition.glow(x,y-height*.5,radius*2.3,height*.72,'#1f5dff');
    for(let k=0;k<4;k++){
      const random=dice(strike(t+k*.017,k)+k*53),start=random()*6.28,level=height*(.08+random()*.72),rise=height*(.12+random()*.3),points=[];
      for(let i=0;i<=16;i++){const a=start+i*.26,jag=(random()-.5)*13;points.push([x+Math.cos(a)*(radius+jag*.6),y-level-rise*i/16+jag,Math.sin(a)*60]);}
      for(let i=0;i<16;i+=4){const part=points.slice(i,i+5),front=part[2][2]>0;light(ctx,part,front?1.9:1.1,front?.95:.28,false);}
    }
    const random=dice(strike(t,7)+17);
    for(let i=0;i<3;i++){ // leaks to the floor
      const sx=x+(random()-.5)*radius*1.6;light(ctx,path(sx,y-height*(.1+random()*.3),sx+(random()-.5)*110,FLOOR+3+random()*8,.18,random),1.3,.8,true);
    }
    ctx.restore();
  }
  // Light the discharge throws on the floor.
  function floor(x,power,size=150){
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.max(0,Math.min(1,power));edition.glow(x,FLOOR+5,size,size*.15,'#3f95ff');ctx.restore();
  }
  return {bolt,orb,coat,floor};
})();

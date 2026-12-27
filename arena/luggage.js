"use strict";
// Darío's second power in the 3D arena: a travel case thrown like a boomerang.
// Art only; movement and contacts live in updateAlt, in game.js. The case, its
// two halves and the clothes are 3D renders (arena/props.js).
const luggage = (() => {
  const SIZE=126,TURN=Math.PI*2;
  // Sixteen renders make a full tumble; the picture turns only the difference.
  function stamp(x,y,spin,alpha,size=1){
    const turn=((spin/TURN)%1+1)%1*16,n=Math.floor(turn)%16;
    workshop.draw('suitcase'+String(n).padStart(2,'0'),x,y,SIZE*size,{alpha,angle:(turn-Math.floor(turn))*TURN/16});
  }
  // Belongings: what jumps out when the case hits, and all of it when it bursts.
  const KINDS=['vest','ticket','sock','towel','ticket','vest','sock','towel'],WIDE={vest:46,towel:50,sock:25,ticket:30};
  function spill(p,x,y,count,push){
    for(let i=0;i<count&&p.items.length<26;i++)p.items.push({kind:KINDS[Math.floor(Math.random()*KINDS.length)],x:x+(Math.random()-.5)*34,y:y+(Math.random()-.5)*24,
      vx:push*(40+Math.random()*190)+(Math.random()-.5)*300,vy:-140-Math.random()*380,turn:Math.random()*6,spin:(Math.random()-.5)*11,seed:Math.random()*6,size:.85+Math.random()*.35});
  }
  function step(p,dt){
    for(const c of p.items){
      if(c.down)continue;
      const drag=c.kind==='ticket'?3.2:c.kind==='sock'?.8:1.9;
      c.vy+=900*dt;c.vx*=Math.exp(-drag*dt);if(c.vy>0)c.vy*=Math.exp(-drag*1.5*dt);
      c.x+=(c.vx+Math.sin(p.age*9+c.seed)*34)*dt;c.y+=c.vy*dt;c.turn+=c.spin*dt;
      if(c.y>FLOOR-2){c.y=FLOOR-2;c.down=true;}
    }
  }
  function item(c,t){
    // Cloth billows while it falls and ends up crumpled on the floor.
    const wave=c.down?1:.62+.38*Math.cos(t*8+c.seed*3),w=WIDE[c.kind]*c.size;
    if(c.down){craft.shade(c.x,w*.5,.30,c.y+4);ctx.save();ctx.translate(c.x,c.y);ctx.scale(1,.42);workshop.draw(c.kind,0,0,w,{angle:c.turn});ctx.restore();}
    else workshop.draw(c.kind,c.x,c.y,w,{angle:c.turn,sy:wave});
  }
  function draw(p,x,y,fade){
    const t=p.age;
    if(p.closed){
      craft.shade(x,48,.36);
      p.trail.forEach((q,i)=>{if(i%2&&i<8)stamp(q.x,q.y,q.a,.30*(1-i/p.trail.length),1-i*.012);});
      // Air cut by the spinning case.
      ctx.save();ctx.translate(x,y);ctx.rotate(p.spin);ctx.lineCap='round';ctx.globalCompositeOperation='lighter';
      for(let i=0;i<4;i++){ctx.globalAlpha=.34*(1-i*.2);ctx.strokeStyle=i%2?'#ffc48a':'#ffffff';ctx.lineWidth=5-i;for(const s of [0,Math.PI]){ctx.beginPath();ctx.arc(0,0,58+i*7,s-1.05+i*.16,s+.05);ctx.stroke();}}
      ctx.restore();
      stamp(x,y,p.spin,1);
    }else if(p.fall!==undefined){ // burst open: the halves drop where it hit
      const k=t-p.fall,q=Math.min(1,k/.34),oy=lerp(p.fallY,FLOOR-14,q*q),bounce=k>.34?Math.abs(Math.sin((k-.34)*15))*13*Math.exp(-(k-.34)*8):0;
      craft.shade(p.fallX,92*q,.42);workshop.draw('opencase',p.fallX,oy-bounce,212,{angle:(1-q)*.5*p.direction+Math.sin(k*30)*.03*Math.exp(-k*5)});
      craft.dust(p.fallX,k-.30,70,3,.6);craft.chips(p.fallX,p.fallY,k,6,260,5);
    }
    ctx.globalAlpha=fade;p.items.forEach(c=>item(c,t));
  }
  return {spill,step,draw,REACH:400,OUT:.44};
})();

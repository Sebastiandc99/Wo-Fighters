"use strict";
// Darío's second power in the 3D arena: a travel case thrown like a boomerang.
// Art only; movement and contacts live in updateAlt, in game.js.
const luggage = (() => {
  const W=92,H=66,SCALE=3,PAD=22;
  let sheet=null;
  function paint(g){
    g.lineJoin='round';
    // Wheels and handle first, the shell covers their joints.
    g.fillStyle='#15181d';for(const y of [-23,23]){g.beginPath();g.arc(-W/2-5,y,6.5,0,6.29);g.fill();}
    g.fillStyle='#8c97a3';for(const y of [-23,23]){g.beginPath();g.arc(-W/2-5,y,2.6,0,6.29);g.fill();}
    g.strokeStyle='#20262d';g.lineWidth=7;g.beginPath();g.moveTo(W/2-3,-15);g.lineTo(W/2+14,-15);g.lineTo(W/2+14,15);g.lineTo(W/2-3,15);g.stroke();
    g.strokeStyle='#aab6c2';g.lineWidth=2.4;g.beginPath();g.moveTo(W/2-3,-16);g.lineTo(W/2+13,-16);g.lineTo(W/2+13,14);g.stroke();
    // Thickness of the shell, below, then its lit face.
    g.fillStyle='#5a1407';g.beginPath();g.roundRect(-W/2-1,-H/2+5,W+2,H+2,13);g.fill();
    const face=g.createLinearGradient(0,-H/2,0,H/2);face.addColorStop(0,'#ff9a4d');face.addColorStop(.32,'#ee5a1d');face.addColorStop(1,'#a42a0b');
    g.fillStyle=face;g.strokeStyle='#2a0b05';g.lineWidth=2.6;g.beginPath();g.roundRect(-W/2,-H/2,W,H,12);g.fill();g.stroke();
    for(let i=0;i<7;i++){const x=-W/2+13+i*11;g.fillStyle='rgba(70,14,2,.40)';g.fillRect(x,-H/2+6,3.2,H-12);g.fillStyle='rgba(255,214,170,.38)';g.fillRect(x+3.2,-H/2+6,1.6,H-12);}
    const shine=g.createLinearGradient(-W/2,-H/2,W/2,H/2);shine.addColorStop(0,'rgba(255,255,255,.55)');shine.addColorStop(.28,'rgba(255,255,255,.05)');shine.addColorStop(1,'rgba(0,0,0,.25)');
    g.fillStyle=shine;g.beginPath();g.roundRect(-W/2+3,-H/2+3,W-6,H-6,9);g.fill();
    // Steel corners, zip line and latches.
    for(const sx of [-1,1])for(const sy of [-1,1]){g.save();g.translate(sx*W/2,sy*H/2);g.scale(-sx,-sy);const c=g.createLinearGradient(0,0,16,16);c.addColorStop(0,'#eef3f7');c.addColorStop(1,'#6d7884');g.fillStyle=c;g.strokeStyle='#2a3037';g.lineWidth=1.4;g.beginPath();g.moveTo(-1,17);g.lineTo(-1,8);g.quadraticCurveTo(-1,-1,8,-1);g.lineTo(17,-1);g.quadraticCurveTo(13,13,-1,17);g.fill();g.stroke();g.restore();}
    g.fillStyle='#e7edf2';g.strokeStyle='#2a3037';g.lineWidth=1.3;for(const x of [-20,20]){g.beginPath();g.roundRect(x-6,H/2-8,12,10,2);g.fill();g.stroke();}
    // Stickers of a much travelled case.
    g.save();g.translate(-20,-6);g.rotate(-.16);g.fillStyle='#fff8e8';g.fillRect(-17,-10,34,20);g.strokeStyle='#c81c26';g.lineWidth=2;g.strokeRect(-15.5,-8.5,31,17);g.fillStyle='#c81c26';g.textAlign='center';g.textBaseline='middle';g.font='900 9px Arial, sans-serif';g.fillText('FRÁGIL',0,1,28);g.restore();
    g.save();g.translate(20,2);g.rotate(.2);g.fillStyle='#1c4f8f';g.beginPath();g.arc(0,0,14,0,6.29);g.fill();g.strokeStyle='#ffd23c';g.lineWidth=2;g.stroke();g.fillStyle='#fff';g.beginPath();g.moveTo(11,0);g.lineTo(2,-2.4);g.lineTo(-4,-10);g.lineTo(-6,-10);g.lineTo(-3,-2.2);g.lineTo(-8,-1.8);g.lineTo(-10,-5);g.lineTo(-11.5,-5);g.lineTo(-10.5,0);g.lineTo(-11.5,5);g.lineTo(-10,5);g.lineTo(-8,1.8);g.lineTo(-3,2.2);g.lineTo(-6,10);g.lineTo(-4,10);g.lineTo(2,2.4);g.closePath();g.fill();g.restore();
  }
  function art(){
    if(sheet)return sheet;
    sheet=document.createElement('canvas');sheet.width=(W+PAD*2)*SCALE;sheet.height=(H+PAD*2)*SCALE;
    const g=sheet.getContext('2d');g.scale(SCALE,SCALE);g.translate(W/2+PAD,H/2+PAD);paint(g);return sheet;
  }
  function stamp(x,y,angle,tilt,alpha,size=1){
    ctx.save();ctx.globalAlpha*=alpha;ctx.translate(x,y);ctx.rotate(angle);ctx.scale(size,size*tilt);ctx.imageSmoothingEnabled=true;
    ctx.drawImage(art(),-W/2-PAD,-H/2-PAD,W+PAD*2,H+PAD*2);ctx.restore();
  }
  // Belongings: what jumps out when the case hits, and all of it when it bursts.
  const KINDS=['shirt','paper','sock','towel','paper','shirt','cap','sock'];
  function spill(p,x,y,count,push){
    for(let i=0;i<count&&p.items.length<26;i++)p.items.push({kind:KINDS[Math.floor(Math.random()*KINDS.length)],x:x+(Math.random()-.5)*34,y:y+(Math.random()-.5)*24,
      vx:push*(40+Math.random()*190)+(Math.random()-.5)*300,vy:-140-Math.random()*380,turn:Math.random()*6,spin:(Math.random()-.5)*14,seed:Math.random()*6,tone:Math.floor(Math.random()*4)});
  }
  function step(p,dt){
    for(const c of p.items){
      if(c.down)continue;
      const drag=c.kind==='paper'?3.2:c.kind==='sock'||c.kind==='cap'?.8:1.9;
      c.vy+=900*dt;c.vx*=Math.exp(-drag*dt);if(c.vy>0)c.vy*=Math.exp(-drag*1.5*dt);
      c.x+=(c.vx+Math.sin(p.age*9+c.seed)*34)*dt;c.y+=c.vy*dt;c.turn+=c.spin*dt;
      if(c.y>FLOOR-2){c.y=FLOOR-2;c.down=true;}
    }
  }
  const CLOTH=['#ffd21f','#2f6fd0','#f4f1e6','#d8452f'];
  function item(c,t){
    ctx.save();ctx.translate(c.x,c.y);if(c.down)ctx.scale(1,.34);ctx.rotate(c.down?c.seed:c.turn);
    const wave=c.down?0:Math.sin(t*12+c.seed)*.22;ctx.scale(1,1+wave);ctx.fillStyle=CLOTH[c.tone];ctx.strokeStyle='rgba(18,20,28,.85)';ctx.lineWidth=1.6;ctx.beginPath();
    if(c.kind==='shirt'){ctx.moveTo(-7,-14);ctx.quadraticCurveTo(0,-9,7,-14);ctx.lineTo(20,-7);ctx.lineTo(15,3);ctx.lineTo(10,0);ctx.lineTo(11,16);ctx.lineTo(-11,16);ctx.lineTo(-10,0);ctx.lineTo(-15,3);ctx.lineTo(-20,-7);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='rgba(225,232,238,.9)';ctx.fillRect(-10,5,20,4);}
    else if(c.kind==='paper'){ctx.fillStyle='#fffdf4';ctx.rect(-12,-7,24,14);ctx.fill();ctx.stroke();ctx.fillStyle='#1c4f8f';ctx.fillRect(-12,-7,24,4);ctx.fillStyle='#7c8791';ctx.fillRect(-9,0,12,1.6);ctx.fillRect(-9,3,8,1.6);ctx.fillRect(7,-1,2,6);}
    else if(c.kind==='sock'){ctx.moveTo(-4,-12);ctx.lineTo(5,-12);ctx.lineTo(5,2);ctx.quadraticCurveTo(15,4,13,10);ctx.lineTo(-1,10);ctx.quadraticCurveTo(-5,7,-4,-12);ctx.fill();ctx.stroke();ctx.fillStyle='rgba(255,255,255,.75)';ctx.fillRect(-4,-9,9,3);}
    else if(c.kind==='cap'){ctx.arc(0,0,10,Math.PI,0);ctx.lineTo(20,2);ctx.lineTo(-10,3);ctx.closePath();ctx.fill();ctx.stroke();}
    else{ctx.moveTo(-17,-9);ctx.quadraticCurveTo(0,-14,17,-8);ctx.lineTo(16,9);ctx.quadraticCurveTo(0,4,-16,10);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='rgba(255,255,255,.55)';ctx.fillRect(-13,-6,3,13);ctx.fillRect(10,-6,3,13);}
    ctx.restore();
  }
  function draw(p,x,y,fade){
    const t=p.age;
    if(p.closed){
      ctx.save();ctx.fillStyle='rgba(0,0,0,.34)';ctx.beginPath();ctx.ellipse(x,FLOOR+3,44,6,0,0,6.29);ctx.fill();ctx.restore();
      p.trail.forEach((q,i)=>{if(i%2)stamp(q.x,q.y,q.a,.82,.20*(1-i/p.trail.length),1-i*.012);});
      // Air cut by the spinning case.
      ctx.save();ctx.translate(x,y);ctx.rotate(p.spin);ctx.lineCap='round';
      for(let i=0;i<3;i++){const g=(1-i*.28);ctx.globalAlpha=.55*g;ctx.strokeStyle=i?'#ffd9b0':'#ffffff';ctx.lineWidth=4.5-i*1.2;for(const s of [0,Math.PI]){ctx.beginPath();ctx.arc(0,0,62+i*8,s-.95+i*.2,s+.05);ctx.stroke();}}
      ctx.restore();
      stamp(x,y,p.spin,.86+.14*Math.cos(t*17),1);
    }else if(p.fall!==undefined){ // burst open: both halves drop where it hit
      const q=Math.min(1,(t-p.fall)/.34),oy=lerp(p.fallY,FLOOR-10,q*q);
      for(const s of [-1,1]){ctx.save();ctx.translate(p.fallX+s*(8+26*q),oy);ctx.rotate(s*(.5+q*1.15));ctx.fillStyle='#f0dcc0';ctx.strokeStyle='#2a0b05';ctx.lineWidth=2.4;ctx.beginPath();ctx.roundRect(-34,-8,68,16,6);ctx.fill();ctx.stroke();ctx.fillStyle='#d9481a';ctx.beginPath();ctx.roundRect(-36,0,72,13,5);ctx.fill();ctx.stroke();ctx.restore();}
    }
    ctx.globalAlpha=fade;p.items.forEach(c=>item(c,t));
  }
  return {spill,step,draw,REACH:400,OUT:.44};
})();

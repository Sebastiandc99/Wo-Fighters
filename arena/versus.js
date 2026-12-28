"use strict";
// Versus card of the 3D arena: both fighters in the foreground, cut out from
// their own portraits, over the arena where they are about to fight.
const versusCard = (() => {
  const LENGTH=3,FADE=.3;
  // Side each portrait looks to; 0 is a frontal one, which is never mirrored.
  const LOOK={angel:0,primitivo:0,peluche:1,tren:1,linares:0,gabriel:0,fernando:-1,german:-1,matias:0,dario:0};
  // Horizontal centre of the face inside the image, height of the figure on screen.
  const FACE={angel:.51,primitivo:.5,peluche:.49,tren:.47,linares:.5,gabriel:.5,fernando:.44,german:.56,matias:.49,dario:.48};
  const TONE={angel:'#ff9b1f',primitivo:'#4a86ff',peluche:'#9fb4c8',tren:'#55c8ff',linares:'#ffd02e',gabriel:'#3fe0c0',fernando:'#ff5a28',german:'#ff3b3b',matias:'#58d65a',dario:'#6f9bff'};
  const load=src=>{const image=new Image();image.decoding='async';image.src=src;return image;};
  const art=Object.fromEntries(Object.keys(LOOK).map(kind=>[kind,load('arena/vs-'+kind+'.webp')])),mark=load('arena/vs-mark.webp');
  let blurred=null,sceneryKey='';
  // The arena, enlarged and out of focus. Shrinking it first is the blur.
  function scenery(){
    const image=backdrop.image(),key=stageChoice+backdrop.index();if(!image?.complete||!image.naturalWidth)return null;
    if(sceneryKey===key)return blurred;if(artwork.waiting(image))return null;
    const c=document.createElement('canvas');c.width=320;c.height=180;const g=c.getContext('2d');
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(image,0,0,320,180);
    sceneryKey=key;return blurred=c;
  }
  function wash(x,y,rx,ry,color,alpha){
    ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);ctx.scale(rx,ry);const g=ctx.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  function fighter(f,side,t){
    const image=art[f.kind],q=smoothstep(t/.42),iw=image.naturalWidth||0,ih=image.naturalHeight||0;
    ctx.save();ctx.translate(side*((1-q)*620-t*7),0);
    wash(480+side*300,300,330,360,TONE[f.kind],.34);
    if(iw&&!artwork.waiting(image)){
      const h=ih/iw>.95?590:556,w=h*iw/ih,flip=LOOK[f.kind]&&LOOK[f.kind]===side?-1:1;
      // The face sits on the outer third, leaning slightly towards the rival.
      ctx.translate(480+side*292,540);ctx.rotate(side*-.035);ctx.scale(flip*(1+t*.012),1+t*.012);
      ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(image,-FACE[f.kind]*w,-h+26,w,h);
    }
    ctx.restore();
  }
  function title(f,side,t){
    const q=smoothstep((t-.45)/.3),name=stats[f.kind].name,size=name.length>12?39:name.length>9?46:56,x=480+side*446+side*(1-q)*300;
    ctx.save();ctx.globalAlpha*=q;ctx.textAlign=side<0?'left':'right';ctx.lineJoin='round';ctx.font='400 '+size+'px "KP Display", Impact, sans-serif';
    ctx.fillStyle=TONE[f.kind];ctx.fillRect(side<0?x:x-150,508,150,5);
    ctx.lineWidth=10;ctx.strokeStyle='#07060a';ctx.strokeText(name,x,498);
    const g=ctx.createLinearGradient(0,498-size*.75,0,500);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#d9c9a4');ctx.fillStyle=g;ctx.fillText(name,x,498);ctx.restore();
  }
  function draw(t){
    const out=smoothstep((t-LENGTH+FADE)/FADE);
    ctx.save();ctx.globalAlpha=1-out;ctx.fillStyle='#07060a';ctx.fillRect(0,0,VIEW_WIDTH,VIEW_HEIGHT);
    const arena=scenery();
    if(arena){const k=1.16+t*.02,w=960*k,h=540*k;ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(arena,480-w/2,270-h/2,w,h);}
    ctx.fillStyle='rgba(8,5,12,.60)';ctx.fillRect(0,0,VIEW_WIDTH,VIEW_HEIGHT);
    // Light behind the mark, with slow rays.
    ctx.save();ctx.globalCompositeOperation='lighter';const beat=1+.05*Math.sin(t*5);
    ctx.save();ctx.translate(480,300);ctx.rotate(t*.05);ctx.globalAlpha*=.10;ctx.fillStyle='#ffe9c0';
    for(let i=0;i<14;i++){const a=i*Math.PI/7,w=.05+.035*Math.sin(i*5);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(a-w)*700,Math.sin(a-w)*700);ctx.lineTo(Math.cos(a+w)*700,Math.sin(a+w)*700);ctx.fill();}
    ctx.restore();wash(480,320,360*beat,330*beat,'#ffdca0',.62*(1-out));wash(480,330,190*beat,200*beat,'#ffffff',.75*(1-out));ctx.restore();
    fighter(player,-1,t);fighter(cpu,1,t);
    // Sparks rising in front, then a dark lower edge for the names.
    ctx.save();ctx.globalCompositeOperation='lighter';
    for(let i=0;i<34;i++){const q=(t*(.16+i%5*.04)+i*.137)%1,x=480+Math.sin(i*12.9)*430+Math.sin(t*2+i)*12;ctx.globalAlpha=(1-out)*Math.sin(Math.PI*q)*.75;ctx.fillStyle=i%3?'#ffb04a':'#fff0c8';ctx.beginPath();ctx.arc(x,560-q*520,1+i%3*.8,0,6.29);ctx.fill();}
    ctx.restore();
    const low=ctx.createLinearGradient(0,350,0,540);low.addColorStop(0,'rgba(7,6,10,0)');low.addColorStop(1,'rgba(7,6,10,.92)');ctx.fillStyle=low;ctx.fillRect(0,350,960,190);
    title(player,-1,t);title(cpu,1,t);
    const p=smoothstep((t-.36)/.2);
    if(p>0){
      ctx.save();ctx.translate(480,322);ctx.scale(3.2-2.2*p,3.2-2.2*p);ctx.globalAlpha=p*(1-out);
      if(mark.naturalWidth&&!artwork.waiting(mark)){const h=300,w=h*mark.naturalWidth/mark.naturalHeight;ctx.imageSmoothingEnabled=true;ctx.drawImage(mark,-w/2,-h/2,w,h);}
      else{ctx.textAlign='center';ctx.font='400 150px "KP Display", Impact, sans-serif';ctx.lineWidth=18;ctx.strokeStyle='#fff';ctx.strokeText('VS',0,50);ctx.fillStyle='#f0a818';ctx.fillText('VS',0,50);}
      ctx.restore();
      const flash=1-(t-.54)/.22;if(t>.54&&flash>0){ctx.globalAlpha=flash*.7;ctx.fillStyle='#fff4d8';ctx.fillRect(0,0,960,540);}
    }
    ctx.restore();
  }
  const pictures=kinds=>[...kinds.filter(kind=>art[kind]).map(kind=>[art[kind]]),[mark]];
  // While the card is opaque nothing behind it can be seen.
  const covers=left=>left>FADE;
  return {LENGTH,draw,pictures,covers};
})();

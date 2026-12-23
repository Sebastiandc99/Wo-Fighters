// Orthographic 3D rig. World units in the existing 960x540 fight camera.
function buildArena(lite=false){
 const surface=document.createElement('canvas');
 surface.width=576;surface.height=576;
 const gl=!lite&&surface.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true});
 const idx=[];const program=gl&&gl.createProgram();
 if(gl){
 function shader(type,source){
   const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
   gl.attachShader(program,s);
 }
 shader(gl.VERTEX_SHADER,`#version 300 es
 layout(location=0) in vec3 p;
 layout(location=1) in vec4 a;
 layout(location=2) in vec4 b;
 layout(location=3) in vec4 ink;
 out vec3 norm, color, local;
 out float mode;
 void main(){
  vec3 d=b.xyz-a.xyz;
  vec3 y=normalize(d),x=normalize(cross(y,vec3(0.,0.,1.))),z=cross(x,y);
  float t=p.y*.5+.5;
  float r=mix(a.w,b.w,t);
  float bulge=ink.w==1.?1.:1.+.52*p.y*p.y;
  if(ink.w>=2.)bulge*=1.+.027*sin(17.*p.y+p.x*4.)+.011*sin(32.*p.y-p.x*7.);
  vec3 pos=a.xyz+d*t+(x*p.x+z*p.z)*r*bulge;
  norm=normalize((x*p.x+z*p.z)+y*p.y*min(1.5,r*2./length(d)));
  color=ink.rgb;mode=ink.w;local=p;
  gl_Position=vec4(pos.x/180.,(pos.y-140.)/180.,-pos.z/200.,1.);
 }`);
 shader(gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;
 in vec3 norm,color,local;
 in float mode;
 uniform sampler2D photo;
 uniform vec4 crop;
 out vec4 outColor;
 void main(){
  vec3 n=normalize(norm);
  float light=max(0.,dot(n,normalize(vec3(.52,.83,.55))));
  float rim=pow(1.-max(n.z,0.),3.);
  vec3 base=color;
  if(mode>1.5 && abs(local.y-.17)<.104)base=vec3(.78,.84,.91);
  if(mode>2.5 && local.y<-.34)base=vec3(.035,.15,.38);
  vec3 c=base*(vec3(.38,.43,.58)+vec3(.82,.74,.58)*light)+rim*vec3(.19,.29,.42)+pow(light,19.)*.09;
  if(mode>1.5){
    c*=.94+.055*sin(local.y*39.+local.x*8.)+.036*sin(local.y*80.)+.06*fract(sin(dot(gl_FragCoord.xy,vec2(11.,32.)))*3500.);
    if(abs(local.x+.63)<.022)c*=.68;
  }
  if(mode>.5 && mode<1.5 && n.z>0.){
    vec2 uv=crop.xy+vec2(local.x*.91-.14,-local.y)*crop.zw;
    c=mix(c,texture(photo,uv).rgb,smoothstep(.01,.34,n.z));
  }
  outColor=vec4(c,1.);
 }`);
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
 const mesh=[];
 for(let i=0;i<=14;i++)for(let j=0;j<=20;j++){
  const u=i*Math.PI/14,v=j*Math.PI/10;
  mesh.push(Math.sin(u)*Math.cos(v),-Math.cos(u),Math.sin(u)*Math.sin(v));
  let k=i*21+j;if(i<14&&j<20)idx.push(k,k+1,k+21,k+1,k+21,k+22);
 }
 function buffer(type,data){let b=gl.createBuffer();gl.bindBuffer(type,b);gl.bufferData(type,data,gl.STATIC_DRAW);return b}
 buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx));buffer(gl.ARRAY_BUFFER,new Float32Array(mesh));
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
 buffer(gl.ARRAY_BUFFER,new Float32Array(12*128));
 for(let i=1;i<=3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,48,16*(i-1));gl.vertexAttribDivisor(i,1)}
 }
 const crops={angel:[82,65,37,50],primitivo:[89,79,47,48],peluche:[93,68,39,49],fernando:[82,69,41,48],gabriel:[86,61,43,53],linares:[89,71,37,44],matias:[89,72,36,46],dario:[88,65,38,48],german:[100,64,36,40],tren:[84,68,34,39]};
 const textures={},crop=gl&&gl.getUniformLocation(program,'crop');
 const Y=0xffc211,B=0x12408a,N=0x10203c,D=0x171b25,W=0xfafaff,S=0xbe744a;
 let parts=[];
 function part(a,b,r,s,c,m=0){parts.push(...a,r,...b,s,(c>>16)/255,((c>>8)&255)/255,(c&255)/255,m)}
 function oval(x,y,z,r,h,c,m=0){part([x,y-h,z],[x,y+h,z],r,r,c,m)}
 function rig(kind,f,t,fan=-1){
  if(!gl||gl.isContextLost())return false;
  const im=towerPortraits[kind];if(!im?.naturalWidth)return false;
  if(!textures[kind]){
   gl.bindTexture(gl.TEXTURE_2D,textures[kind]=gl.createTexture());
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  }else gl.bindTexture(gl.TEXTURE_2D,textures[kind]);
  gl.uniform4fv(crop,crops[kind].map((x,i)=>x/(i%2?160:180)));
  parts=[];
  const crowd=fan>=0,k=crowd?'fan':kind,heavy=k==='primitivo'||k==='peluche',w=heavy?1.23:['german','dario'].includes(k)?1.12:1;
  const shirt=k==='angel'?0xc8ed26:k==='peluche'?B:k==='primitivo'?0xedff26:Y,pants=k==='angel'?D:B;
  const action=f.action,p=crowd?0:actionProgress(f),elapsed=f.actionDuration-f.actionTime;
  const ratio=elapsed/Math.max(.01,f.moveSpec?.startup||.22);
  const swing=Math.min(1,Math.max(0,(ratio-.35)/.65),Math.max(0,(1-p)*2.5));
  const hit=action==='hit',roll=action==='roll',block=f.guarding||action==='block',crouch=f.crouching||f.lowAttack||roll;
  const kick=action==='kick'?swing:0,punch=action==='punch'||action==='special'?swing:0,upper=action==='uppercut'?swing:0;
  const stride=f.grounded&&!block&&!crouch?Math.min(1,Math.abs(f.vx||0)/130):0;
  let bob=Math.sin(t*5)*2,hip=crowd?99+Math.sin(t*7)*3:crouch?52:95+bob-8*stride*Math.abs(Math.cos(t*13));
  const lean=crowd?4*Math.sin(t*4):hit?-25:roll?30:8+17*punch-27*kick;
  const shoulder=hip+(crouch?48:66)+upper*8,head=shoulder+26,thick=18*w;
  for(let side of [-1,1]){
    const front=side===1,ext=front?kick:0,walk=stride*Math.sin(t*13)*side;
    let x=side*(crowd?19:37)+walk*31, y=10+stride*Math.max(0,Math.cos(t*13)*side)*26;
    if(!f.grounded&&!crowd){x*=.8;y+=front?38:19}
    if(roll){x=side*25;y=15}
    x+=(116-x)*ext;y+=((f.lowAttack?16:f.kickStyle==='airKick'?24:125)-y)*ext;
    const z=-side*9,knee=[(x+side*9)*.5+12+(crouch?21:0)+ext*2,(hip+y)/2+ext*22,z];
    const joint=[side*10,hip,z];
    function limb(a,b,r1,r2,mode){
      const at=t=>a.map((v,i)=>v+t*(b[i]-v));
      part(at(-.18),at(1.18),r1,r2,pants,mode)
    }
    limb(joint,knee,15*w,12*w,0);oval(...knee,11*w,11,pants);
    limb([x,y,z],knee,9*w,12*w,2);
    oval(x,y+3,z,11,12,D);part([x-10,y-3,z],[x+22,y-2,z],8,7,D);
    part([x-9,y-8,z],[x+22,y-7.9,z],3,3,0x534536);
  }
  oval(0,hip+1,0,23*w,18,pants);
  part([0,hip-11,0],[lean,shoulder+14,0],23*w,27*w,shirt,k==='angel'?2:3);
  oval(0,hip+4,0,24*w,6,D);oval(4,hip+3,21*w,5,4,0x938d7d);
  if(k==='linares')for(let i=0;i<3;i++)oval(0,hip+7+i*5,0,25,4,D);
  for(let side of [-1,1]){
    const cx=lean*.82+side*10*w;
    part([cx-6,shoulder-18,21*w],[cx+6,shoulder-18.1,21*w],2,2,N);
    for(let l=0;l<3;l++)oval(cx+l*3-3,shoulder-22,21*w,1,1.2,W);
  }
  if(k==='dario')part([lean-12,shoulder-27,22],[lean-11,shoulder-6,22],6,5,D);
  oval(lean,shoulder+5,0,16,7,N);oval(lean,shoulder+11,0,10,11,S);
  const hx=lean+(crowd?0:6);
  if(k==='matias'){part([hx-7,head-24,-17],[hx,head+14,-17],26,15,Y);oval(hx-7,head-20,-16,21,3,0xff6514)}
  oval(hx,head,0,16.5,20,0x402719,1);
  if(crowd||['german','matias','primitivo'].includes(k)){
    oval(hx,head+14,0,18,11,W);oval(hx+3,head+13,0,21,2.4,W)
  }
  if(k==='tren'){part([hx,head+7,0],[hx,head+29,0],46,1,0xd79136);oval(hx,head+11,0,32,3,0xe6a345)}
  if(k==='linares'){oval(hx,head+14,0,17,8,Y);oval(hx+12,head+11,0,14,2,Y)}
  for(let side of [-1,1]){
    let front=side===1,z=-side*thick;
    let a=[lean+side*13,shoulder-2,z],e=[lean+(front?31:-19),shoulder-33,z*1.4],h=[lean+(front?50:17),shoulder+(front?7:4)+bob,z*1.32];
    if(block||roll){e=[lean+29,shoulder-20,z];h=[lean+21,head+5,z*.74]}
    if(hit){h=[lean+side*52,shoulder-9,z];e=[lean+side*27,shoulder-37,z]}
    if(front&&(punch||upper)){
     let q=punch+upper;
     h=[h[0]*(1-q)+(lean+98)*punch+(lean+37)*upper,h[1]*(1-q)+(shoulder+2)*punch+(shoulder+67)*upper,z];
     e=[(a[0]+h[0])/2+upper*16,(a[1]+h[1])/2-31*(1-q),z]
    }
    if(crowd){
      let beat=Math.sin(t*7+side*.5);
      if(fan%3===0){e=[side*33,shoulder-15,16];h=[side*(10+10*(1+Math.sin(t*9))),shoulder+10,35]}
      else {e=[side*36,shoulder+10+beat*12,5];h=[side*(39+beat*12),shoulder+48+beat*17,5];if(!front&&fan%3===1){e=[-33,shoulder-20,8];h=[-14,hip+15,19]}}
    }
    oval(...a,12*w,12,shirt);
    part(a,e,12*w,9*w,k==='angel'?D:shirt,2);oval(...e,10*w,10,k==='angel'?D:B);
    part(e,h,10*w,7,k==='german'?S:k==='angel'?D:B);
    oval(...h,10,10,k==='linares'?N:S);
    for(let j=0;j<4;j++)oval(h[0]+6,h[1]+j*3-4,h[2]+4,3.7,2.1,k==='linares'?N:0xcc855f);
    oval(h[0]+4,h[1]-4,h[2]+5,5,5,k==='linares'?Y:S);
  }
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.bufferSubData(gl.ARRAY_BUFFER,0,new Float32Array(parts));
  gl.drawElementsInstanced(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0,parts.length/12);
  return true;
 }

 const sheets=Object.fromEntries(roster.map(k=>[k,loadImage('arena/'+k+'-poses.webp')]));
 function baked(f){
   if(f.action==='roll')return 7;
   if(f.action==='hit')return 3;
   if(f.guarding||f.action==='block')return f.crouching?14:9;
   if(f.action==='kick')return f.lowAttack?5:f.grounded?2:11;
   if(f.action==='punch')return actionProgress(f)<.15?15:1;
   if(f.action==='uppercut')return 6;
   if(f.action==='special')return 4;
   if(f.crouching)return 8;
   if(!f.grounded)return 10;
   if(Math.abs(f.vx)>35)return 12+(Math.floor(stageTime*7)%2);
   return 0;
 }
 function cheer(){
   ctx.save();ctx.translate(-cameraX*.34,0);ctx.imageSmoothingEnabled=true;
   
   const positions=stageChoice==='generadores'?[5,48,94,167,208,254,309,357,403,885,926,970]:[2,47,94,158,203,248,290,675,718,761,827,872,917,960];
   positions.forEach((x,i)=>{
    const type=i%3,step=Math.floor(stageTime*(12+i%4)+i*7)%12;
    const img=sheets[['dario','angel','matias'][type]];
    if(!img?.naturalWidth)return;
    const tile=16+step;
    let y=stageChoice==='generadores'?369:384;
    y+=i%2*5;
    let s=.76+Math.sin(i*3.7)*.07;
    ctx.fillStyle='#15132265';ctx.beginPath();ctx.ellipse(x,y,27,4,0,0,Math.PI*2);ctx.fill();
    ctx.save();ctx.translate(x,y);ctx.scale(x>500?-s:s,s);
    ctx.drawImage(img,tile%4*240,Math.floor(tile/4)*256,240,256,-75,-166,156,166);ctx.restore();
   });
   ctx.restore();
 }
 function paint(frame,alpha,ghost,f){
   if(!crops[frame.kind])return false;
   f=f||fighters.find(o=>o.kind===frame.kind)||{grounded:true};
   const live=!ghost&&rig(frame.kind,f,stageTime);
   const sheet=sheets[frame.kind];
   if(!live&&!sheet?.naturalWidth)return false;
   let m=frame.motion,scale=stats[frame.kind].height*FIGHTER_SCALE/207;
   ctx.save();ctx.globalAlpha=alpha;ctx.imageSmoothingEnabled=true;
   if(ghost)ctx.globalCompositeOperation='screen';
   if(f.action==='roll'&&frame.kind!=='tren'){
     ctx.translate(frame.x,frame.y-55);ctx.rotate(actionProgress(f)*Math.PI*2*f.rollDirection);ctx.translate(0,55);scale*=.77;
   }else{
     ctx.translate(frame.x+m.dx,frame.y+m.dy);ctx.rotate(m.rotation);
     ctx.scale(m.scaleX,m.scaleY);
   }
   ctx.scale(frame.facing*scale,scale);
   if(live)ctx.drawImage(surface,-180,-320,360,360);
   else {const i=baked(f);ctx.drawImage(sheet,i%4*240,Math.floor(i/4)*256,240,256,-115,-252,240,256)}
   ctx.restore();return true;
 }
 return {paint,cheer};
}
var stadium;
try{stadium=buildArena(false)}catch(error){console.warn('Modo ligero',error);stadium=buildArena(true)}

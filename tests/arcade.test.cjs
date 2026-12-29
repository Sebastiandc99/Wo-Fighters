const {test}=require("node:test");
const assert=require("node:assert/strict");
const {game}=require("./engine-harness.cjs");
const KINDS=["angel","primitivo","peluche","tren","linares","gabriel","fernando","german","matias","dario"];
function arena(a="angel",b="german",x=400,y=470){
  const g=game(undefined,{arena3d:true});
  g.start=(p=a,c=b,px=x,cx=y)=>g.run(`gameMode="versus";aiEnabled=false;startGame("${p}","${c}");vsTime=0;state="playing";player.x=${px};cpu.x=${cx};player.power=cpu.power=100;clearHeld();`);
  g.start();return g;
}
const reload=(g,p,c,px,cx)=>g.start(p,c,px,cx);

test("a grab beats a standing guard and knocks the rival down",()=>{
  const g=arena();
  g.run('held2.guard=true;updateHuman(cpu,held2);performAction("ability")');
  g.tick(1);
  assert.ok(g.run("cpu.health")<95);assert.equal(g.run("grapple"),null);
});
test("answering a grab in time separates both fighters without damage",()=>{
  const g=arena();
  g.run('performAction("ability")');
  while(!g.run("!!grapple"))g.tick(1/120);
  g.run('performAction("ability",2)');g.tick(.4);
  assert.equal(g.run("cpu.health"),100);assert.equal(g.run("grapple"),null);assert.equal(g.run("cpu.action"),"idle");
});
test("punch and kick together grab, and a grab cannot catch a jump",()=>{
  const g=arena();
  g.run('performAction("punch");performAction("kick")');assert.equal(g.run("player.action"),"grab");
  g.start();g.run('jump(cpu)');g.tick(.1);g.run('performAction("ability")');g.tick(.3);
  assert.equal(g.run("grapple"),null);assert.equal(g.run("cpu.health"),100);
});
test("rolling needs a second before it can be used again",()=>{
  const g=arena("angel","german",200,900);
  assert.equal(g.run("evade(player)"),true);g.tick(.8);
  assert.equal(g.run("evade(player)"),false);g.tick(.7);assert.equal(g.run("evade(player)"),true);
});
test("hitting a rival during their own attack adds punish damage",()=>{
  const plain=arena("angel","angel");plain.run('attack(player,"punch")');plain.tick(.4);
  const hit=arena("angel","angel");hit.run('attack(cpu,"special");attack(player,"punch")');hit.tick(.4);
  const a=100-plain.run("cpu.health"),b=100-hit.run("cpu.health");
  assert.ok(a>0);assert.ok(Math.abs(b/a-1.2)<.02,`${a} ${b}`);
});
test("every fighter has a second power that costs 30 and works on both sides",()=>{
  const g=arena();
  for(const kind of KINDS)for(const side of [1,-1]){
    const gap={angel:80,primitivo:75,gabriel:70,fernando:70,german:70,dario:130,peluche:185}[kind]||200;
    reload(g,kind,"matias",480-side*gap/2,480+side*gap/2);
    g.run(`player.facing=${side};cpu.facing=${-side};held.${side>0?"right":"left"}=true;attack(player,"special");clearHeld()`);
    assert.equal(g.run("player.power"),70,kind);
    if(kind==="gabriel"){g.tick(.08);g.run('attack(cpu,"punch")');}
    g.tick(2.2);
    assert.ok(g.run("cpu.health")<100,kind+side);assert.equal(g.run("player.action"),"idle",kind);
    if(kind==="gabriel")assert.equal(g.run("player.health"),100);
  }
});
test("Germán kicks a barrier along the ground: it floors the rival, a guard stops it and a jump clears it",()=>{
  const kick=(side,setup)=>{
    const g=arena("german","tren",480-side*190,480+side*190);
    g.run(`player.facing=${side};cpu.facing=${-side};held.${side>0?"right":"left"}=true;attack(player,"special");clearHeld();${setup}`);
    let floored=false;for(let i=0;i<150;i++){g.tick(1/60);floored||=g.run("!!cpu.knockdown");}
    return {lost:100-g.run("cpu.health"),floored,left:g.run("projectiles.length")};
  };
  for(const side of [1,-1]){
    const open=kick(side,""),guard=kick(side,"held2.guard=true"),air=kick(side,"cpu.y-=150;cpu.vy=-620;cpu.grounded=false");
    assert.ok(open.lost>10,"open "+open.lost);assert.ok(open.floored);
    assert.ok(guard.lost<open.lost*.3,"guard "+guard.lost);assert.equal(guard.floored,false);
    assert.equal(air.lost,0);assert.equal(open.left+guard.left+air.left,0);
  }
});
test("forward and punch is a signature strike that still opens every punch combo",()=>{
  const g=arena();
  for(const kind of KINDS){
    reload(g,kind,"primitivo",400,462);
    const route=g.run(`MELEE_COMBOS.${kind}`).find(r=>r.tokens[0]==="P");
    if(!route)continue;
    for(const [i,token] of route.tokens.entries()){
      g.run(`held.right=${i===0};held.left=${token==="B"};held.down=${token==="U"||token==="D"};performAction("${["P","U"].includes(token)?"punch":"kick"}");clearHeld()`);
      if(i===0)assert.equal(g.run("player.moveSpec.step>0"),true,kind);
      g.tick(.06);
    }
    g.tick(1.4);assert.equal(g.run("player.comboName"),route.name,kind);
  }
});
test("a connected kick can be cancelled into a power",()=>{
  const g=arena("tren","german",400,480);
  g.run('attack(player,"kick")');while(!g.run("player.attackConnected"))g.tick(1/120);
  g.run('performAction("special")');g.tick(.2);assert.equal(g.run("player.action"),"special");
});
test("one extra hit may land on an uppercut, never two",()=>{
  const g=arena("angel","german",400,450);
  g.run('held.down=true;attack(player,"punch");held.down=false');while(!g.run("!!cpu.knockdown"))g.tick(1/120);
  g.tick(.35);
  assert.equal(g.run('hit(cpu,5,100,0,player,{attackType:"punch",x:cpu.x,y:300})'),true);
  g.tick(.4);assert.equal(g.run('hit(cpu,5,100,0,player,{attackType:"punch",x:cpu.x,y:300})'),false);
  g.tick(3);assert.equal(g.run("cpu.action"),"idle");
});
test("two quick taps dash",()=>{
  const g=arena("angel","german",200,900);
  g.key("KeyD");g.tick(.05);g.key("KeyD","keyup");g.tick(.05);g.key("KeyD");g.tick(.05);
  assert.ok(g.run("player.vx")>600);
});
test("the deciding K.O. opens a finisher; each one ends the match cleanly",()=>{
  for(const kind of KINDS){
    const g=arena(kind,"angel",400,470);
    g.run('match.playerWins=1;cpu.health=1;attack(player,"punch")');g.tick(3);
    assert.equal(g.run("finisher.phase"),"wait",kind);assert.equal(g.run("state"),"playing");
    g.run('performAction("punch")');assert.equal(g.run("finisher.phase"),"wait");
    g.run('performAction("special")');assert.equal(g.run("finisher.phase"),"act",kind);
    for(let i=0;i<110&&g.run("state")==="playing";i++){g.tick(.1);assert.doesNotThrow(()=>g.run("draw()"),kind);}
    assert.equal(g.run("state"),"finished",kind);assert.equal(g.run("match.winner"),0);
    g.tick(.5);g.run("draw()");
    g.run('startGame("angel","tren")');assert.equal(g.run("finisher"),null);
  }
});
test("ignoring the finisher prompt still ends in a fall",()=>{
  const g=arena();g.run('match.playerWins=1;cpu.health=1;attack(player,"punch")');g.tick(8.8);
  assert.equal(g.run("finisher?.phase"),"wait");g.tick(1.7);
  assert.equal(g.run("state"),"finished");assert.equal(g.run("finisher"),null);assert.ok(g.run("!!cpu.knockdown"));
});
test("a jab K.O. in an early round knocks the loser down and starts the next round",()=>{
  const g=arena();g.run('cpu.health=1;attack(player,"punch")');g.tick(1.6);
  assert.equal(g.run("state"),"roundOver");assert.equal(g.run("cpu.knockdown.phase"),"down");
  g.tick(2);assert.equal(g.run("match.round"),2);
});
test("practice never ends and refills both fighters",()=>{
  const g=arena();g.run('gameMode="training";cpu.health=1;attack(player,"punch")');g.tick(.5);
  assert.equal(g.run("state"),"playing");g.tick(3);
  assert.equal(g.run("cpu.health"),100);assert.equal(g.run("player.power"),100);assert.equal(g.run("roundTime"),90);
});
test("late tournament rivals keep human reflexes",()=>{
  const g=arena();
  for(const level of g.run("TOURNAMENT_DIFFICULTIES")){assert.ok(level.reaction>=.17);assert.ok(level.guard<=.75);}
});
test("long CPU fights of every fighter never lock or break the drawing",()=>{
  for(const [i,kind] of KINDS.entries()){
    const g=arena(kind,KINDS[(i+3)%10],300,650);
    g.run('gameMode="solo";aiEnabled=true');
    for(let n=0;n<160&&g.run('state')==="playing";n++){
      if(n%3===0)g.run(`clearHeld();${n%2?"held.right=true":"held.left=true"};performAction(${JSON.stringify(["punch","kick","special","ability","jump","evade"][n%6])})`);
      g.tick(.15);g.run("draw();updateHud()");
      assert.ok(g.run("fighters.every(f=>Number.isFinite(f.x+f.y+f.vx+f.vy+f.health)&&f.x>=FIGHTER_LEFT&&f.x<=FIGHTER_RIGHT)"),kind);
    }
  }
});
test("every second power plays its own recorded sound and its impact",()=>{
  const fs=require("node:fs"),path=require("node:path"),used=new Set();
  for(const kind of KINDS){
    const g=arena(kind,kind==="angel"?"german":"angel",400,{angel:480,primitivo:470,gabriel:470,peluche:585,dario:520,german:475}[kind]||490);
    g.run('var heard=[];const start=startCombatSound;startCombatSound=(name,at)=>{heard.push(name);return start(name,at)};held.right=true;attack(player,"special")');
    if(kind==="gabriel"){g.tick(.1);g.run('attack(cpu,"punch")');}
    g.tick(2.2);
    const cues=g.run("ALT_AUDIO")[kind],heard=[...g.run("heard")];
    assert.ok(heard.includes(cues[0]),kind+" launch: "+heard);assert.ok(!used.has(cues[0]));used.add(cues[0]);
    if(kind!=="primitivo")assert.ok(heard.includes(cues.at(-1)),kind+" impact: "+heard);
    for(const cue of cues)assert.ok(fs.existsSync(path.join(__dirname,"..",g.run(`COMBAT_AUDIO.${cue}.src`))),cue);
  }
});
test("a grabbed rival is carried on the hands and lands flat in front",()=>{
  for(const [i,kind] of KINDS.entries())for(const side of [1,-1]){
    const g=arena(kind,KINDS[(i+1)%10],480,480+70*side);g.tick(.05);
    g.run('performAction("ability")');while(!g.run("!!grapple"))g.tick(1/120);
    let top=0;
    while(g.run("!!grapple")){
      const b=g.run("grappleBody(grapple)");top=Math.max(top,g.run("FLOOR")-b.y);
      assert.ok(Number.isFinite(b.x+b.y+b.turn));assert.ok(g.run("FLOOR")-b.y>15);
      g.run("draw()");g.tick(1/120);
    }
    assert.ok(top>g.run("bodyHeight(player)"),kind+" lifts the rival above the head");
    assert.ok(g.run("(cpu.x-player.x)*player.facing>30&&!!cpu.knockdown"),kind);
    g.tick(1.6);assert.equal(g.run("cpu.action"),"idle");assert.equal(g.run("cpu.y===FLOOR"),true);
  }
});
test("the wet concrete slides the rival up to Peluche, open to the uppercut",()=>{
  for(const kind of KINDS.filter(k=>k!=="peluche")){
    const g=arena("peluche",kind,400,610);
    g.run('held.right=true;attack(player,"special");held.right=false');
    let slid=false;for(let i=0;i<150&&!g.run("cpu.slide&&cpu.slide.rest>.05");i++){g.tick(1/120);slid||=g.run("!!cpu.slide");g.run("draw()");}
    assert.ok(slid,kind);assert.ok(g.run("cpu.x-player.x")<110,kind+" ends in front");
    const hp=g.run("cpu.health");g.run('held.down=true;performAction("punch");held.down=false');g.tick(.35);
    assert.ok(g.run("cpu.health")<hp,kind+" takes the uppercut");assert.equal(g.run("cpu.slide"),null);
  }
  const g=arena("peluche","angel",400,610);g.run('held.right=true;attack(player,"special");held.right=false');g.tick(2.6);
  assert.equal(g.run("cpu.slide"),null);assert.equal(g.run("cpu.action"),"idle");
});
test("every 100% power opens with its cut-in, explodes with sound and gives control back",()=>{
  for(const [i,kind] of KINDS.entries())for(const side of [1,-1]){
    const g=arena(kind,KINDS[(i+3)%10],side>0?340:620,side>0?620:340);g.tick(.05);
    g.run('var heard=[];const start=startCombatSound;startCombatSound=(name,at)=>{heard.push(name);return start(name,at)};held.down=true;performAction("special");held.down=false');
    for(let n=0;n<200&&!g.run("!!workCinematic");n++)g.tick(1/120);
    assert.ok(g.run("workCinematic.prelude>0"),kind);g.run("draw()");assert.equal(g.run("cpu.health"),100);
    let blast=false;for(let n=0;n<160&&g.run("!!workCinematic");n++){g.tick(1/24);g.run("draw()");blast||=g.run('effects.some(e=>e.type==="blast"&&e.radius>=.8)');}
    assert.ok(blast,kind);assert.ok(g.run("cpu.health")<80,kind);
    const heard=[...g.run("heard")];assert.ok(heard.includes("superCharge")&&heard.includes(g.run(`superShow.SHOWS.${kind}[1]`)),kind+heard);
    g.tick(2.5);g.run("draw()");assert.equal(g.run("player.action"),"idle",kind);assert.equal(g.run("cpu.action"),"idle",kind);
    assert.equal(g.run("effects.some(e=>e.type==='blast')"),false);
  }
});
test("a power that holds the rival hurts less and the cable hurts more",()=>{
  const damage=(kind,rival="angel")=>{const g=arena(kind,rival,300,480);g.run('attack(player,"special")');let held=0;for(let i=0;i<320;i++){g.tick(1/120);held+=g.run("cpu.safetyHold>0")?1/120:0;g.run("i%9||draw()".replace("i",i));}return [100-g.run("cpu.health"),held];};
  const [chain,held]=damage("german"),[cable]=damage("linares"),[bolt]=damage("tren");
  assert.ok(chain<bolt*.5&&held>1.8&&held<2.1);assert.ok(cable>bolt*1.12&&cable<bolt*1.3);
});

test("down plus power at the finishing stage plays every fatality to a clean end, with and without blood",()=>{
  for(const kind of KINDS)for(const blood of [true,false]){
    const g=arena(kind,kind==="tren"?"angel":"tren",400,470);
    g.run(`fatality.setBlood(${blood});match.playerWins=1;cpu.health=1;attack(player,"punch")`);g.tick(3);
    g.run('held.down=true;performAction("special");held.down=false');
    assert.equal(g.run("finisher.fatal"),true,kind);assert.equal(g.run("finisher.phase"),"act");
    for(let i=0;i<110&&g.run("state")==="playing";i++){g.tick(.1);assert.doesNotThrow(()=>g.run("draw()"),kind);}
    assert.equal(g.run("state"),"finished",kind);assert.equal(g.run("match.winner"),0);assert.equal(g.run("match.playerWins"),2);
    g.tick(.5);g.run("draw()");
    g.run('startGame("angel","tren")');assert.equal(g.run("finisher"),null);
  }
});
test("every sound of both finishers exists and is loaded before the fight",()=>{
  for(const kind of KINDS)for(const fatal of [true,false]){
    const g=arena(kind,kind==="tren"?"angel":"tren",400,470);
    g.run('var heard=new Set(),ready=new Set();const load=loadCombatAudio;loadCombatAudio=n=>{ready.add(n);return load(n);};const play=startCombatSound;startCombatSound=(n,...a)=>{heard.add(n);return play(n,...a);};match.playerWins=1;cpu.health=1;attack(player,"punch")');g.tick(3);
    g.run(`held.down=${fatal};performAction("special");held.down=false`);
    for(let i=0;i<110&&g.run("state")==="playing";i++)g.tick(.1);
    const missing=g.run(`[...heard].filter(n=>!COMBAT_AUDIO[n]||![...fatality.cues("${kind}"),"punchHit","kickHit","uppercutHit","bodyFall","meleeSwing"].includes(n))`);
    assert.deepEqual([...missing],[],kind+(fatal?" fatality":" finisher"));
  }
});
test("the music of a finisher runs from the deciding blow and its last chord falls with the title",()=>{
  const open=kind=>{
    const g=arena(kind,kind==="tren"?"angel":"tren",400,470);
    g.run('var plays=[];let now=0;const play=startCombatSound;startCombatSound=(n,...a)=>{plays.push([n,now]);return play(n,...a);};const step=updateFinisher;updateFinisher=dt=>{now+=dt;return step(dt);};match.playerWins=1;cpu.health=1;attack(player,"punch")');
    for(let i=0;i<60&&!g.run("!!finisher");i++)g.tick(1/60);
    g.playing=n=>g.run(`[...combatSounds].filter(v=>v.name==="${n}").length`);g.at=n=>g.run("plays").filter(p=>p[0]===n).map(p=>p[1]);
    assert.equal(g.playing("fatalBed"),1,kind);assert.ok(g.at("fatalBed")[0]<.05,kind);return g;
  };
  for(const kind of KINDS)for(const fatal of [true,false]){
    const g=open(kind),what=kind+(fatal?" fatality":" finisher");
    // The slowest player: the option is taken when the time to choose runs out.
    for(let i=0;i<900&&g.run("finisher.age<fatality.WAIT-.1");i++)g.tick(1/60);
    g.run(`held.down=${fatal};performAction("special");held.down=false`);assert.equal(g.run("finisher.phase"),"act",what);assert.equal(g.playing("fatalBed"),1,what);
    for(let i=0;i<150&&g.run("state")==="playing";i++)g.tick(.1);
    assert.equal(g.at("fatalBed").length,1,what);assert.equal(g.at("fatalEnd").length,1,what);
    assert.equal(g.at("fatalEnd")[0],g.at("fatalTitle")[0],what);assert.ok(g.at("fatalEnd")[0]<23.6,what+": the music runs out first");
    assert.equal(g.playing("fatalBed"),0,what);assert.equal(g.playing("fatalEnd"),1,what+": the last chord is cut short");
    g.run('startGame("angel","tren")');assert.equal(g.playing("fatalEnd"),0,what);
  }
  const idle=open("angel");for(let i=0;i<150&&idle.run("state")==="playing";i++)idle.tick(.1);
  assert.equal(idle.run("finisher"),null);assert.equal(idle.playing("fatalBed"),0);assert.equal(idle.playing("fatalEnd"),1);
});
test("fatalities sound with recordings only: every file is there, takes alternate, and loud blows together are limited",()=>{
  const fs=require("node:fs"),path=require("node:path"),g=arena("german","tren",400,470);
  for(const src of g.run("Object.values(COMBAT_AUDIO).flatMap(c=>(c.takes||[c]).map(t=>t.src))"))assert.ok(fs.existsSync(path.join(__dirname,"..",src)),src);
  assert.equal(new Set(g.run('[1,2,3].map(()=>startCombatSound("goreSplat").take.src)')).size,3);
  for(const kind of KINDS)for(const fatal of [true,false]){
    const f=arena(kind,kind==="tren"?"angel":"tren",400,470);f.run('match.playerWins=1;cpu.health=1;attack(player,"punch")');f.tick(3);
    f.run(`var beeps=[];const beep=sfx;sfx=n=>{beeps.push(n);return beep(n);};held.down=${fatal};performAction("special");held.down=false`);
    for(let i=0;i<110&&f.run("finisher?.phase")==="act";i++)f.tick(.1);
    assert.deepEqual([...f.run("beeps")].filter(n=>n!=="win"),[],kind+(fatal?" fatality":" finisher"));
  }
  const node=()=>({gain:{},connect(to){return to;}});g.sandbox.stage={...node(),destination:{},createGain:node,createWaveShaper:node};
  const curve=[...g.run("audioCtx=stage;combatOutput();var shaper;stage.createWaveShaper=()=>shaper={connect(to){return to;}};combatBus=null;combatOutput();audioCtx=null;shaper.curve")];
  assert.ok(Math.max(...curve)<=.95&&Math.min(...curve)>=-.95);
  assert.ok(Math.abs(curve[2048+100]-6*100/2048)<1e-6,"a single sound passes untouched");
});
test("no oscillator is left in the 3D edition: moves, guards, bells and menus play recordings",()=>{
  for(const kind of KINDS){
    const g=arena(kind,kind==="tren"?"angel":"tren",400,560);
    g.run('var tones=0,played=[];tone=()=>{tones++;};const effect=playEffect;playEffect=n=>{played.push(n);return effect(n);};muted=false;');
    g.run('jump(player)');g.tick(1);g.run('cpu.guarding=true;cpu.power=100;attack(player,"kick")');g.tick(.6);
    for(const side of ["","held.right=true;"]){g.run('player.power=100;player.specialCooldown=0;player.action="idle";player.actionTime=0;'+side+'attack(player,"special");held.right=false');g.tick(2.5);}
    g.run('player.power=0;attack(player,"special");finishRound(cpu,"TIEMPO")');
    assert.equal(g.run("tones"),0,kind);assert.ok(["jump","uiDenied","ringBell"].every(n=>[...g.run("played")].includes(n)),kind+" "+g.run("played.join()"));
  }
  const g=arena();for(const name of g.run("Object.values(SFX_CUES).filter(Boolean)"))assert.ok(g.run(`!!COMBAT_AUDIO.${name}`),name);
});
test("the finishing stage freezes, goes dark and only then takes orders",()=>{
  const open=()=>{const g=arena("angel","tren",400,470);g.run('match.playerWins=1;cpu.health=1;attack(player,"punch")');for(let i=0;i<60&&!g.run("!!finisher");i++)g.tick(1/60);return g;};
  const g=open(),x=g.run("cpu.x");
  g.tick(.3);assert.equal(g.run("player.action"),"punch");assert.equal(g.run("cpu.x"),x);
  g.run('performAction("special")');assert.equal(g.run("finisher.phase"),"wait");
  g.tick(.6);assert.equal(g.run("player.action"),"idle");
  g.run('held.down=true;performAction("special");held.down=false');assert.equal(g.run("!!finisher.queued"),false);
  g.tick(.9);g.run('performAction("special")');assert.equal(g.run("finisher.phase"),"wait");
  g.tick(1);g.run('performAction("special")');assert.equal(g.run("finisher.phase"),"act");assert.ok(!g.run("finisher.fatal"));
  const early=open();early.tick(1.8);early.run('held.down=true;performAction("special");held.down=false');
  assert.equal(early.run("finisher.phase"),"wait");early.tick(1);assert.equal(early.run("finisher.fatal"),true);
});
test("letting go of down just before the power still counts as the fatality; much earlier does not",()=>{
  for(const [wait,fatal] of [[.2,true],[1,false]]){
    const g=arena("angel","tren",400,470);g.run('match.playerWins=1;cpu.health=1;attack(player,"punch")');g.tick(3);
    g.key("KeyS");g.tick(.1);g.key("KeyS","keyup");g.tick(wait);g.run('performAction("special")');assert.equal(g.run("finisher.fatal"),fatal);
  }
});
test("a super that decides the match also reaches the finishing stage",()=>{
  for(const kind of KINDS){
    const g=arena(kind,kind==="tren"?"angel":"tren",400,560);
    g.run('match.playerWins=1;player.power=100;cpu.health=1;held.down=true;performAction("special");held.down=false');
    for(let i=0;i<90&&!g.run("!!finisher");i++){g.tick(.1);g.run("draw()");}
    assert.equal(g.run("finisher?.phase"),"wait",kind);assert.equal(g.run("state"),"playing");assert.equal(g.run("match.playerWins"),1);
  }
});
test("powers reach a crouched rival who does not guard; guarding low stops them",()=>{
  for(const kind of KINDS)for(const alt of [false,true]){
    if(alt&&["gabriel","peluche","primitivo","fernando"].includes(kind))continue; // stance, floor, grab and smoke
    const gap=alt?90:200,play=guard=>{
      const g=arena(kind,kind==="tren"?"angel":"tren",380,380+gap);
      g.run(`held2.down=true;held2.guard=${guard}`);g.tick(.2);
      g.run(`held.right=${alt};attack(player,"special");held.right=false`);
      let hurt=false;for(let i=0;i<150;i++){g.tick(.02);hurt||=g.run('cpu.action==="hit"||!!cpu.knockdown');}
      return {lost:100-g.run("cpu.health"),hurt};
    };
    const open=play(false),low=play(true);
    assert.ok(open.lost>1,`${kind} ${alt} ${open.lost}`);assert.ok(open.hurt,kind);
    assert.equal(low.hurt,false,kind);assert.ok(low.lost<open.lost,`${kind} ${alt} ${low.lost}/${open.lost}`);
  }
});
test("the versus card is drawn for every fighter and ends in the round intro",()=>{
  for(const kind of KINDS){
    const g=arena();g.run(`startGame("${kind}","angel")`);assert.ok(g.run("vsTime")>2);
    for(let i=0;i<8;i++){g.tick(.4);assert.doesNotThrow(()=>g.run("draw()"),kind);}
    assert.equal(g.run("vsTime"),0);assert.equal(g.run("state"),"intro");
  }
});

test("Darío calls by radio before the bus comes in, and a hit during the call cancels it",()=>{
  let g=arena("dario","angel",380,600);g.run('attack(player,"special")');assert.equal(g.run("player.specialStyle"),"personnelBus");
  g.tick(.3);g.run("draw()");assert.equal(g.run("projectiles.length"),0);assert.equal(g.run("player.action"),"special");
  g.tick(.2);assert.ok(g.run("projectiles[0].x<player.x-100"));assert.equal(g.run("cpu.health"),100);
  g.tick(.9);g.run("draw()");assert.ok(g.run("cpu.health")<90);g.tick(3);assert.equal(g.run("projectiles.length"),0);
  g=arena("dario","angel",400,470);g.run('attack(player,"special")');g.tick(.2);g.run('attack(cpu,"punch")');g.tick(1.5);
  assert.ok(g.run("player.health")<100);assert.equal(g.run("projectiles.length"),0);assert.equal(g.run("cpu.health"),100);
});
test("the travel case is not a bus: it hits going out and coming back, and guarding stops both",()=>{
  for(const [guard,low] of [[false,false],[false,true],[true,false],[true,true]]){
    const g=arena("dario","angel",360,600);g.run(`held2.guard=${guard};held2.down=${low}`);g.tick(.1);
    g.run('held.right=true;attack(player,"special");held.right=false');assert.equal(g.run("player.specialStyle"),"alt");
    const steps=new Set([100]);let near=999;for(let i=0;i<110;i++){g.tick(.02);if(i%5===0)g.run("draw()");steps.add(g.run("cpu.health"));near=Math.min(near,g.run("cpu.x"));}
    assert.equal(steps.size,3,`${guard} ${low}`);
    if(guard)assert.ok(g.run("cpu.health")>97);else{assert.ok(g.run("cpu.health")<91);assert.ok(near<560,"brings the rival closer");}
    g.tick(2);assert.equal(g.run("projectiles.length"),0);
  }
  const g=arena("dario","angel",360,900);g.run('held.right=true;attack(player,"special");held.right=false');g.tick(1.6);
  assert.equal(g.run("cpu.health"),100);assert.equal(g.run("projectiles.length"),0,"caught when it misses");
});
test("electric powers use the recorded lightning and Tren sounds like a bolt when he dashes away",()=>{
  const fs=require("node:fs"),path=require("node:path"),listen='var heard=[];const start=startCombatSound;startCombatSound=(name,at)=>{heard.push(name);return start(name,at)};';
  for(const cue of ["cable","voltaic","voltaicImpact","arcShot","arcWhip","arcBody","arcStorm","superThunder","stormSuper","transformerSuper","altTren","altLinares","boltDash","boltLand","terminalo","versusGong"])
    assert.ok(fs.existsSync(path.join(__dirname,"..",arena().run(`COMBAT_AUDIO.${cue}.src`))),cue);
  const g=arena("tren","angel",400,700);g.run(listen+'attack(player,"roll")');g.tick(.8);
  const heard=[...g.run("heard")];assert.ok(heard.includes("boltDash")&&heard.includes("boltLand"),String(heard));
  for(const [kind,cue] of [["tren","arcShot"],["linares","arcWhip"]]){const p=arena(kind,"angel",400,700);p.run(listen+'attack(player,"special")');p.tick(.5);assert.ok([...p.run("heard")].includes(cue),kind);}
});
test("the versus card opens with the gong and the order to finish is spoken",()=>{
  const listen='var heard=[];const start=startCombatSound;startCombatSound=(name,at)=>{heard.push(name);return start(name,at)};';
  const g=arena("angel","tren",400,470);g.run(listen+'startGame("angel","tren")');assert.deepEqual([...g.run("heard")],["versusGong"]);
  g.run('vsTime=0;state="playing";player.x=400;cpu.x=470;match.playerWins=1;cpu.health=1;attack(player,"punch")');g.tick(1.2);
  assert.ok(!g.run("heard").includes("terminalo"));g.tick(1);assert.equal(g.run('heard.filter(n=>n==="terminalo").length'),1);
});
test("a special must be covered while the portrait crosses the screen; later is too late",()=>{
  for(const kind of KINDS){
    const lost=(raise,drop=99)=>{
      const g=arena(kind,kind==="angel"?"german":"angel",340,620);g.run('held.down=true;performAction("special");held.down=false');
      for(let i=0;i<60&&!g.run("!!workCinematic");i++)g.tick(1/120);
      let t=0;while(g.run("!!workCinematic")&&t<6){g.run(`held2.guard=${t>=raise&&t<drop}`);g.tick(1/60);t+=1/60;if(Math.round(t*60)%6===0)g.run("draw()");}
      return 100-g.run("cpu.health");
    };
    const covered=lost(.2),late=lost(.7),dropped=lost(.2,.8);
    assert.ok(covered>0&&covered<late*.5,`${kind} ${covered} ${late}`);assert.ok(Math.abs(dropped-late)<.01,`${kind} keeps holding`);
  }
});
test("only the time to cover is short: every special keeps its full length after the portrait",()=>{
  const LENGTH={angel:1.85,primitivo:1.85,peluche:2.65,tren:2.8,linares:3.1,gabriel:2.85,german:3.25,matias:4.15,dario:3.65,fernando:4.9};
  for(const kind of KINDS){
    const g=arena(kind,kind==="angel"?"german":"angel",340,620);g.run('held.down=true;performAction("special");held.down=false');
    for(let i=0;i<60&&!g.run("!!workCinematic");i++)g.tick(1/120);
    let t=0;while(g.run("!!workCinematic")&&t<8){g.tick(1/60);t+=1/60;}
    assert.ok(Math.abs(t-LENGTH[kind]-g.run("superShow.PRELUDE"))<.06,`${kind} ${t}`);
  }
});
test("Ángel's wrecking ball comes down and sweeps the stage: any distance hits, guarding stops it, a jump clears it",()=>{
  for(const side of [1,-1])for(const gap of [90,300,620]){
    const x=side>0?160:800,g=arena("angel","german",x,x+gap*side);g.run('held.right=true;held.left=false;player.facing=Math.sign(cpu.x-player.x)');
    g.run(`held.right=${side>0};held.left=${side<0};performAction("special");clearHeld()`);assert.equal(g.run("player.specialStyle"),"alt");
    let lowest=0;for(let i=0;i<240;i++){g.tick(1/120);g.run("draw()");lowest=Math.max(lowest,g.run('projectiles.find(p=>p.alt==="angel")?.y??0'));}
    assert.ok(lowest>g.run("FLOOR")-110&&lowest<g.run("FLOOR")-60);assert.ok(g.run("cpu.health")<90,side+" "+gap);
    g.tick(1.5);assert.equal(g.run("projectiles.length"),0);
  }
  const at=(before,during="")=>{const g=arena("angel","german",300,640);g.run(before);g.tick(.05);g.run('held.right=true;performAction("special");held.right=false');for(let i=0;i<260;i++){if(during)g.run(during);g.tick(1/120);}return g.run("cpu.health");};
  assert.ok(at("held2.guard=true")>95,"guarded");assert.ok(at("held2.down=true")<90,"crouched");
  assert.equal(at("",'{const p=projectiles.find(p=>p.alt==="angel");if(p&&p.age>.2&&cpu.x-p.x<280&&cpu.grounded&&!cpu.jumped){cpu.jumped=true;jump(cpu);}}'),100,"jumped");
});
test("Matías's lizard leaps and bites, and lets go; a low guard sends it back",()=>{
  for(const guard of [false,true]){
    const g=arena("matias","german",300,560);g.run(`held2.guard=held2.down=${guard}`);g.tick(.1);g.run('held.right=true;performAction("special");held.right=false');
    let bitten=false;for(let i=0;i<300;i++){g.tick(1/120);g.run("draw()");bitten||=g.run('projectiles.some(p=>p.bite!==undefined)');}
    assert.equal(bitten,!guard);assert.ok(guard?g.run("cpu.health")>95:g.run("cpu.health")<92);assert.equal(g.run("projectiles.length"),0);
  }
});
test("each arena has three ambients that take turns from one fight to the next, and all of them draw",()=>{
  const fs=require("node:fs"),path=require("node:path"),g=arena(),names=new Set();
  for(const stage of ["generadores","planta","salinas"]){
    const seen=[];g.run(`stageChoice="${stage}"`);
    for(let fight=0;fight<4;fight++){
      const next=g.run(`backdrop.upcoming("${stage}").name`);g.start();seen.push(g.run("backdrop.index()"));names.add(next);
      assert.equal(next,g.run(`backdrop.AMBIENTS["${stage}"][backdrop.index()].name`));
      const file=g.run("backdrop.image().src");assert.ok(fs.existsSync(path.join(__dirname,"..",file)),file);
      for(let i=0;i<40;i++){g.tick(.9);g.run("roundTime=60;draw()");}
      assert.equal(g.run("player.health+cpu.health"),200);
    }
    assert.deepEqual([...seen].sort().slice(0,1).concat(new Set(seen).size),[0,3]);assert.equal(seen[3],seen[0]);
  }
  assert.equal(names.size,9);
});
test("in the tournament every rival waits in another arena, and the menu goes back to the one picked",()=>{
  const g=arena();g.run('gameMode="solo";playerChoice="gabriel";openStageSelection();chooseStage("planta",false);beginGame()');
  const seen=[g.run("stageChoice")];
  for(let fight=0;fight<4;fight++){g.run("match.nextOpponent=true;nextOpponent()");seen.push(g.run("stageChoice"));}
  assert.deepEqual(seen,["planta","salinas","generadores","planta","salinas"]);
  g.run("openStageSelection()");assert.equal(g.run("stageChoice"),"planta");
});
test("the artwork of a fight is unpacked beforehand, and every tile and slice of it is painted from the ready copy",async()=>{
  const vm=require("node:vm"),fs=require("node:fs"),path=require("node:path");
  const drawn=[],closed=[],unpacked=[];
  class Context{drawImage(...a){drawn.push(a);}}
  const bitmap=(name,width,height)=>({name,width,height,close(){closed.push(name);}});
  const sandbox=vm.createContext({CanvasRenderingContext2D:Context,
    fetch:async url=>({ok:!url.includes("missing"),blob:async()=>url}),
    createImageBitmap:async(source,x,y,w,h)=>{const name=(source.name||source)+(w?"#"+[x,y,w,h]:"");unpacked.push(name);return bitmap(name,w||500,h||500);}});
  vm.runInContext(fs.readFileSync(path.join(__dirname,"..","arena","artwork.js"),"utf8")+";globalThis.artwork=artwork",sandbox);
  const {artwork}=sandbox,g=new Context(),sheet={src:"sheet"},portrait={src:"portrait"},missing={src:"missing"},tiles=[[2,2,100,200],[110,2,50,60]];
  g.drawImage(sheet,2,2,100,200,0,0,10,20);assert.equal(drawn.pop()[0],sheet);
  const work=artwork.keep([[sheet,tiles],[portrait],[missing]]);
  assert.equal(artwork.pending(),true);assert.equal(artwork.waiting(sheet),true);await work;
  assert.equal(artwork.pending(),false);assert.deepEqual(closed.splice(0),["sheet"]);
  g.drawImage(sheet,110,2,50,60,7,8,25,30);assert.deepEqual(drawn.pop().map(v=>v.name||v),["sheet#110,2,50,60",7,8,25,30]);
  g.drawImage(sheet,2,101.5,100,101,7,8,25,30);assert.deepEqual(drawn.pop().map(v=>v.name||v),["sheet#2,2,100,200",0,99,100,101,7,8,25,30]);
  g.drawImage(portrait,1,2,3,4);assert.equal(drawn.pop()[0].name,"portrait");
  g.drawImage(missing,1,2);assert.equal(drawn.pop()[0],missing); // the browser paints it as always
  await artwork.keep([[portrait]]);
  assert.deepEqual(closed.sort(),["sheet#110,2,50,60","sheet#2,2,100,200"]);assert.equal(unpacked.filter(n=>n==="portrait").length,1);
  g.drawImage(sheet,2,2,100,200,0,0,10,20);assert.equal(drawn.pop()[0],sheet);
});
test("both fighters are ready before the first blow, and nothing is painted behind the opaque versus card",()=>{
  const g=arena();g.run('gameMode="versus";startGame("matias","dario");var scenes=0;const paint=drawFight;drawFight=()=>{scenes++;paint();};draw()');
  assert.equal(g.run("scenes"),0);
  g.run("while(renderWarmQueue.length)warmRenderFrame();draw();draw();draw()");assert.equal(g.run("scenes"),1);
  g.run('vsTime=.2;draw();draw()');assert.equal(g.run("scenes"),3);
  let surfaces=0;const create=g.sandbox.document.createElement;g.sandbox.document.createElement=tag=>{if(tag==="canvas")surfaces++;return create(tag);};
  g.run('vsTime=0;state="playing";introElapsed=9;for(const f of fighters)for(let pose=0;pose<16;pose++){const p=renderedFighter(f);p.pose=pose;edition.draw(p,1,false,f);}');
  assert.equal(surfaces,0);
});

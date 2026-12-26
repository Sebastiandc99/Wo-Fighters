const {test}=require("node:test");
const assert=require("node:assert/strict");
const {game}=require("./engine-harness.cjs");

function arena(){
  const g=game(undefined,{arena3d:true});
  g.run('gameMode="versus"; aiEnabled=false;');
  return g;
}

test("3D common powers reach the most distant rival on either side at 60 and 120 Hz",()=>{
  const g=arena();
  for(const kind of g.run("roster"))for(const direction of [-1,1])for(const fps of [60,120]){
    const out=g.run(`(()=>{
      startGame("${kind}","angel");state="playing";
      player.power=100;player.facing=${direction};cpu.facing=-player.facing;
      player.x=480-player.facing*MAX_FIGHTER_DISTANCE/2;
      cpu.x=480+player.facing*MAX_FIGHTER_DISTANCE/2;
      attack(player,"special");
      const spent=100-player.power;
      for(let n=0;n<${fps}*3;n++)update(1/${fps});
      return [spent,100-cpu.health,projectiles.length];
    })()`);
    const msg=[kind,direction,fps].join("/");
    assert.equal(out[0],30,msg);
    assert.ok(out[1]>0,msg);
    assert.equal(out[2],0,msg);
  }
});

test("the two newest fighters have complete routes that finish on the correct hit",()=>{
  const g=arena();
  for(const kind of ["matias","dario"])for(const route of g.run(`MELEE_COMBOS.${kind}`)){
    g.run(`startGame("${kind}","primitivo");state="playing";player.x=400;cpu.x=458;`);
    for(const token of route.tokens){
      g.run(`held.left=${token==="B"};held.down=${token==="U"||token==="D"};
        performAction("${["P","U"].includes(token)?"punch":"kick"}");
        held.down=held.left=false`);
      g.tick(.05);
    }
    g.tick(.72);
    assert.equal(g.run("player.comboName"),route.name);
    assert.equal(g.run("player.combo"),route.tokens.length);
    assert.equal(g.run("player.meleeChain"),null);
  }
});

test("direction and super modifiers survive releasing the stick during recovery",()=>{
  const g=arena();
  for(const who of ["player","cpu"])for(const [modifier,button,check] of [
    ["down","kick","f.lowAttack"],["down","punch","f.action==='uppercut'"],
    ["back","kick","f.kickStyle==='volley'"],["down","special","workCinematic?.owner===f"]
  ]){
    const ok=g.run(`(()=>{
      startGame("angel","german");state="playing";player.x=350;cpu.x=710;
      const f=${who},input=fighterInput(f);f.power=100;attack(f,"punch");
      while(f.actionTime>.09)update(STEP);
      input["${modifier==="back"?(who==="player"?"left":"right"):modifier}"]=true;
      attack(f,"${button}");input.left=input.right=input.down=false;
      for(let n=0;n<15;n++)update(STEP);
      return ${check};
    })()`);
    assert.equal(ok,true,[who,modifier,button].join("/"));
  }
});

test("a mirror match keeps the original trail while the other fighter changes stance",()=>{
  const g=arena();
  g.run('startGame("german","german");state="playing";cpu.action="special";cpu.actionTime=.5;cpu.actionDuration=1;addAfterimage(cpu)');
  assert.equal(g.run("afterimages[0].trailPose.pose"),4);
  g.run('cpu.action="idle";player.action="roll"');
  assert.equal(g.run("afterimages[0].trailPose.pose"),4);
});

"""Build the finishing stage, the fatalities and the big impacts of the 3D
edition from real recordings (scripts/grabaciones/CREDITOS.md): fruit, meat and
bones worked by hand, dynamite, crashes, glass, stones, animals.
Usage: python scripts/build-gore-audio.py [name …]
"""
import sys
from foley import cut,mix,save,shape
only=sys.argv[1:]
def write(name,x,drive=1,*a,**k):
    if not only or name.rsplit('-v',1)[0] in only:save(name,x,drive*1.6,*a,**k)
def deep(length=.9,speed=1):return cut('impacto-hondo',.06,length,speed,fall=.3)
def blast(length=2,speed=1):return cut('dinamita',0,length,speed,fall=.4)

def rubble(n,length,speed=1):return cut(n,.03,length,speed,fall=.4)

# --- Finishing stage ---------------------------------------------------------
# The final blow rings out, then two far thumps while the arena holds its breath.
write('finishHush-v2',mix(1.5,(0,1,deep(1.4,.9)),(0,.55,cut('explosion-montana',.06,1.4,.8,fall=.5)),(0,.5,cut('estallido-metal',.04,.9,.7,fall=.3)),
  (.74,.5,cut('golpe-cuerpo',0,.4,.7)),(.92,.4,cut('golpe-cuerpo',0,.4,.62)),(1.2,.3,cut('golpe-cuerpo',0,.3,.6))))
# «¡TERMINALO!» slams down; the voice comes right on top, so this one is short.
write('finishHim-v2',mix(1.3,(0,1,blast(1.2,.8)),(0,.9,deep(1,.9)),(0,.5,cut('choque-chapa',.03,1,.65,fall=.5)),(.05,.3,rubble('escombro-1',1.1,.8))))
# Air sucked in, then the blow that opens the scene.
write('fatalStart-v2',mix(1.6,(0,.75,shape(cut('aire-pesado-2',.5,.62,1),(0,.1),(.45,1),(.6,0))),(.5,1,blast(1.1,.85)),(.5,.8,deep(1,1)),(.5,.6,cut('choque-chapa',.03,1,.7,fall=.4))))
# «FATALITY»: a real gong an octave down over an open-mine blast.
write('fatalTitle-v2',mix(2.6,(0,.9,cut('gong',.02,2.6,.62,fall=1)),(0,.9,cut('explosion-mina',.14,2.4,.8,fall=.8)),(0,.8,deep(1.8,.85)),(0,.5,cut('choque-auto',.08,1.2,.7,fall=.6))),1.2,.5)

# --- Flesh -------------------------------------------------------------------
write('goreSplat-a-v2',mix(.66,(0,1,cut('impacto-carne-1',.012)),(0,.7,cut('golpe-grave',0,.3)),(0,.9,cut('pomelo-2',.03)),(.03,.8,cut('salpicon-2',.07,.5)),(.14,.35,cut('chorro-1',.05,.45,fall=.2))))
write('goreSplat-b-v2',mix(.66,(0,1,cut('impacto-carne-2',.012)),(0,.7,cut('bofetada',.02,.3,.8)),(.01,.95,cut('pomelo-1',.03,.4,.85)),(.05,.8,cut('salpicon-1',.12,.5)),(.2,.3,cut('chorro-2',.66,.4,fall=.2))))
write('goreSplat-c-v2',mix(.66,(0,.9,cut('toalla',.06,.35,.8)),(0,.7,cut('golpe-cuerpo',.01,.3)),(0,.8,cut('pomelo-3',.38,.35)),(.02,.8,cut('salpicon-3',.19,.24)),(.1,.6,cut('pomelo-4',.09,.35)),(.24,.3,cut('chorro-1',.62,.4,fall=.2))))
write('goreCrush-a-v2',mix(1.1,(0,1,cut('melon-1',.02)),(0,.7,cut('hueso-1',.08,.6)),(0,.95,cut('corazon',.01,.95,.9,fall=.3)),(.10,.5,cut('salpicon-2',.07,.6)),(.36,.32,cut('chorro-1',.05,.7,fall=.35))))
write('goreCrush-b-v2',mix(1.1,(0,1,cut('melon-2',.03)),(0,.75,cut('hueso-2',.2,.38)),(0,.8,cut('pomelo-2',.03,.5,.8)),(.05,.75,cut('visceras',.5,.7,fall=.3)),(.22,.6,cut('salpicon-1',.12,.6)),(.45,.3,cut('chorro-2',.66,.6,fall=.3))))
write('goreCrush-c-v2',mix(1.1,(0,1,cut('melon-3')),(0,.8,cut('morron',0,.45,.8)),(.02,.8,cut('pomelo-3',.37,.4,.8)),(.12,.8,cut('corazon',.18,.7,.85,fall=.3)),(.4,.35,cut('visceras',1.7,.6,fall=.3))))
write('goreSlice-a-v2',mix(.74,(0,.7,cut('espada',.03,.35,1.15)),(.04,.9,cut('tajo-2',.07,.4)),(.08,1,cut('cuchillo-melon',.02,.3)),(.09,.6,cut('impacto-carne-1',.012,.2)),(.16,.6,cut('salpicon-3',.19,.24)),(.24,.35,cut('chorro-1',.05,.45,fall=.2))))
write('goreSlice-b-v2',mix(.74,(0,.6,cut('espada',.03,.35,1.3)),(.03,1,cut('tajo-1',.06,.4)),(.08,.9,cut('cuchillo-saca',.01,.4)),(.13,.8,cut('pomelo-1',.03,.3)),(.22,.4,cut('chorro-2',.66,.5,fall=.25))))
write('gorePeel-a-v2',mix(1,(0,.9,cut('desgarro-1',0,.6,.72)),(.1,.8,cut('visceras',.42,.75,fall=.2)),(.36,.8,cut('desgarro-2',.12,.4,.8)),(.55,.6,cut('pollo',0,.45,.9)),(.6,.5,cut('salpicon-3',.19,.24))))
write('gorePeel-b-v2',mix(1,(0,.9,cut('desgarro-2',0,.6,.72)),(.12,.8,cut('visceras',1.5,.8,fall=.2)),(.42,.9,cut('desgarro-1',.12,.4,.85)),(.5,.5,cut('pollo',.05,.4)),(.62,.6,cut('pomelo-4',.09,.35))))

# --- Bones, jaws and beasts --------------------------------------------------
def cracks(*order):return [(at,g,cut(n,s,.3,v,fall=.08)) for at,g,n,s,v in order]
write('goreBones-a-v2',mix(1.15,(0,1,cut('hueso-1',.08,.7,.9)),(0,.5,cut('melon-1',.02,.2)),*cracks((.12,.8,'hueso-3',.02,.8),(.24,.8,'hueso-2',.2,.95),(.36,.6,'hueso-6',0,.75),(.47,.55,'hueso-5',.18,.85),(.60,.45,'hueso-4',.22,.9),(.74,.36,'hueso-3',.02,1.1),(.86,.25,'hueso-6',0,1),(.97,.18,'hueso-4',.22,1.1))))
write('goreBones-b-v2',mix(1.15,(0,1,cut('hueso-2',.17,.4,1)),(0,.8,cut('hueso-3',.02,.3,.7)),(.02,.7,cut('morron',0,.45,.85)),*cracks((.16,.8,'hueso-5',.18,.75),(.27,.8,'hueso-1',.38,.9),(.42,.6,'hueso-3',.02,.75),(.52,.5,'hueso-4',.22,.8),(.66,.42,'hueso-6',0,.9),(.79,.3,'hueso-5',.45,.9),(.92,.2,'hueso-3',.02,1.2))))
write('goreCrunch-a-v2',mix(.75,(0,.9,cut('melon-2',.03,.25)),(0,1,cut('pomelo-2',.03,.45,.75)),(.02,.7,cut('hueso-1',.08,.4,.85)),(.18,.8,cut('morron',0,.45,.75)),(.34,.7,cut('pollo',0,.4,.8)),(.4,.5,cut('hueso-3',.02,.3,.8))))
write('goreCrunch-b-v2',mix(.75,(0,.9,cut('melon-3',0,.25)),(0,.9,cut('morron',0,.45,.7)),(.05,.8,cut('hueso-5',.18,.4,.75)),(.22,.9,cut('pomelo-2',.03,.45,.8)),(.36,.6,cut('hueso-2',.2,.35,.9)),(.45,.5,cut('pollo',.05,.3,.8))))
write('beastRoar-v2',mix(1.75,(0,1,shape(cut('tiranosaurio',1.45,1.7,.86,fall=.25),(0,.5),(.2,1),(1.7,1))),(.02,.8,cut('troll',.03,1.5,.72,fall=.5))))
write('beastBurp-v2',mix(1.25,(0,1,cut('eructo',.02,1.1,.86,fall=.15)),(.03,.6,cut('eructo-2',.02,.6,.8)),(.62,.4,cut('eructo-2',.05,.5,.72)),(.85,.3,cut('salpicon-3',.05,.4,.9))),1.4)
# Engine at idle, full revs through the cut, then away.
write('propeller-v2',mix(3.6,(0,.8,shape(cut('motor-avion',1,1.3,1.15,fall=.4),(0,.4),(.7,1),(1.3,1))),(.55,1,shape(cut('helice',.3,3.05,1.05,rise=.4,fall=.5),(0,.4),(.6,1),(2.2,1),(3,.2)))),1.2,.4)

# --- Blasts and heavy blows --------------------------------------------------
write('superCrush-v2',mix(2.1,(0,1,blast(1.9,.9)),(0,.8,deep(1.4)),(0,.65,cut('choque-chapa',.03,1.2,.8,fall=.5)),(.03,.75,rubble('escombro-1',1.5,.85)),(.30,.45,rubble('escombro-2',1.5,.9)),(.7,.22,rubble('escombro-3',1.2))),1.3,.5)
write('superFire-v2',mix(2.4,(0,1,cut('explosion-bosque',.01,2.4,.9,fall=.8)),(0,.9,blast(1.8,.75)),(0,.7,deep(1.4,.9)),(.02,.7,cut('llama-golpe',.08,1.6,1,fall=.7)),(.12,.6,cut('explosion-fuego',.75,1.4,1,rise=.05,fall=.6)),(.35,.3,rubble('escombro-3',1.4))),1.3,.6)
write('superTech-v2',mix(2.1,(0,1,blast(1.6,1)),(0,.7,deep(1.2,1.1)),(0,.8,cut('choque-vidrio',.02,1.7,.95,fall=.5)),(.08,.55,cut('vidrio-3',.05,1.9,1,fall=.6)),(.05,.4,cut('chapa-1',.01,.7,.8)),(.35,.3,rubble('escombro-2',1.4))),1.3,.5)
write('superToxic-v2',mix(1.9,(0,1,blast(1.5,.95)),(0,.7,deep(1.1)),(0,.9,cut('corazon',.01,.95,.75,fall=.3)),(.05,.8,cut('chorro-2',.6,1.1,.85,fall=.4)),(.12,.6,cut('salpicon-1',.12,.7,.8)),(.35,.4,cut('chorro-1',.62,1,.9,fall=.4)),(.3,.25,rubble('escombro-1',1.3))),1.3,.5)
# Air gathers under the portrait and closes on a metal accent.
write('superCharge-v2',mix(.95,(0,.8,shape(cut('aire-pesado-1',.22,.66,1.35),(0,.1),(.5,1),(.62,.2))),(.56,.9,cut('chapa-1',.01,.38,.85)),(.56,.6,cut('golpe-grave',0,.35)),(.56,.45,cut('metal-anillo',.03,.38,.8))))
write('powerHit-v2',mix(.75,(0,1,cut('patada-3',0,.45)),(0,.7,cut('bofetada',.02,.35,.85)),(0,.8,blast(.7,1.1)),(.02,.3,rubble('escombro-2',.6))),1.2,.2)
write('forkliftImpact-v2',mix(.8,(0,1,cut('chapa-1',.005,.72,.85)),(0,.8,cut('patada-3',0,.4)),(0,.7,cut('metal-golpe',.09,.7,.9)),(.16,.3,cut('chapa-cruje',.45,.5))),1.1)
write('beamImpact-v2',mix(.95,(0,1,cut('golpe-metal-hondo',.06,.95,.9,fall=.3)),(0,.8,cut('chapa-3',.01,.75,.8)),(0,.6,cut('golpe-grave',0,.35)),(.15,.3,cut('metal-anillo',.03,.7,.7)),(.3,.25,cut('chapa-2',.05,.5,1.1))),1.1,.2)
write('concreteImpact-v2',mix(.7,(0,1,cut('barro',.06,.4,.9)),(0,.8,cut('piedra-1',.005,.33,.85)),(0,.6,cut('toalla',.06,.35,.7)),(.08,.6,cut('salpicon-3',.05,.4,.85)),(.2,.25,cut('piedra-2',.2,.4))))
write('glassSmash-v1',mix(1.7,(0,1,cut('vidrio-1',0,1.45,.9,fall=.4)),(0,.9,cut('vidrio-2',.04,1.6,.9,fall=.4)),(0,.7,cut('melon-1',.02,.25)),(.05,.6,cut('vidrio-3',.05,1.6,1,fall=.5)),(0,.5,cut('estallido-metal',.04,.8,.8))),1.1,.4)

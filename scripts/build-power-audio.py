"""Build the sounds of the powers of the 3D edition, and the props its
fatalities handle, from real recordings (scripts/grabaciones/CREDITOS.md).
Every cue keeps the length and the hits of the animation it belongs to.
Usage: python scripts/build-power-audio.py [name …]
"""
import sys
from foley import cut,mix,save,shape
only=sys.argv[1:]
def write(name,x,drive=1.7,tail=.12,**k):
    if not only or name.rsplit('-v',1)[0] in only:save(name,x,drive,tail,**k)
def deep(length=.9,speed=1):return cut('impacto-hondo',.06,length,speed,fall=.3)
def blast(length=1.2,speed=1):return cut('dinamita',0,length,speed,fall=.4)
def rubble(n,length=1,speed=1):return cut(f'escombro-{n}',.03,length,speed,fall=.4)
def swing(n=2,length=.62,speed=1):
    """A heavy pass through the air; it peaks about .35 s in."""
    return cut(f'aire-pesado-{n}',.62/speed,length,speed,rise=.05,fall=.12)

# --- Props of the fatalities -------------------------------------------------
write('chainRun-v1',mix(1.3,(0,.9,cut('enganche-1',0,.5)),(.08,1,cut('cadena',0,1.1,1.05,rise=.08,fall=.25)),(.08,.35,cut('hidraulico',.2,1.15,.9,rise=.1,fall=.2)),(1.02,.6,cut('enganche-2',0,.28))))
# Something heavy comes down: it lands .48 s in.
write('airFall-v1',mix(.62,(0,1,shape(swing(2,.6,1.05),(0,.4),(.3,1),(.48,1),(.56,.1)))),1.4)
write('woodHit-a-v1',mix(.6,(0,1,cut('madera-1',0,.3,.9)),(0,.9,cut('madera-2',0,.5,.85)),(0,.4,cut('golpe-grave',0,.3)),(.05,.3,cut('arrastre-cajon',.28,.2,1.1))))
write('woodHit-b-v1',mix(.6,(0,.9,cut('madera-2',0,.55,.75)),(0,.8,cut('madera-1',0,.3,1.1)),(0,.4,cut('golpe-cuerpo',.01,.25)),(.03,.35,cut('hueso-3',.02,.25,1.2))))
write('woodBreak-v1',mix(1.1,(0,1,cut('madera-1',0,.3,.7)),(0,.9,cut('madera-2',0,.6,.7)),(0,.6,deep(.8)),(0,.9,cut('hueso-1',.08,.7,.7)),(.06,.8,cut('hueso-3',.02,.3,.6)),(.15,.7,cut('hueso-5',.18,.4,.65)),(.28,.5,cut('madera-2',0,.4,1.15)),(.40,.4,cut('madera-1',0,.3,1.3)),(.1,.35,rubble(1,.9))))
write('heavyStep-a-v1',mix(.65,(0,1,cut('golpe-grave',0,.45,.65)),(0,.7,deep(.55,.9)),(0,.5,cut('barro',.06,.35,.8)),(.03,.4,cut('piedra-2',0,.5,.8))))
write('heavyStep-b-v1',mix(.65,(0,1,cut('golpe-cuerpo',0,.45,.65)),(0,.7,deep(.55,.8)),(0,.5,cut('patada-3',0,.35,.8)),(.04,.4,cut('piedra-3',0,.5,.75))))
write('fireWhoosh-a-v1',mix(1.35,(0,.8,cut('llama-calma',0,1.2,.95,fall=.5)),(.02,.9,cut('llama-golpe',.04,1.3,1,rise=.05,fall=.6)),(.05,.5,cut('vapor',.3,.9,.8,rise=.1,fall=.4)),(.15,.7,cut('brasa-1',0,.7)),(.45,.6,cut('brasa-2',0,.7)),(.3,.4,cut('chamusco',0,.8,fall=.3))))
write('fireWhoosh-b-v1',mix(1.35,(0,.9,cut('llamarada',.24,1,.9,rise=.05,fall=.3)),(0,.8,cut('llama-calma',.05,1.1,1.1,fall=.5)),(.08,.6,cut('soplete',.05,1.1,.8,fall=.4)),(.2,.7,cut('brasa-2',0,.7)),(.55,.6,cut('brasa-1',0,.7))))
write('rocketLift-v1',mix(1.5,(0,.7,cut('llamarada',.24,1,.9,rise=.05,fall=.3)),(0,.8,shape(cut('soplete',.05,1.4,.65),(0,.6),(.25,1),(1.4,.4))),(.1,1,shape(cut('explosion-fuego',.55,1.4,.9,rise=.1,fall=.4),(0,.3),(.2,1),(1.4,.5))),(.22,.7,cut('vapor',.35,.9,.9,rise=.1,fall=.4))))
write('lighter-v1',mix(.5,(0,1,cut('encendedor',.06,.18,.8)),(.12,.7,cut('soplete',.04,.35,1.1,fall=.2)),(.14,.4,cut('llama-calma',0,.35,1.4,fall=.2))))
write('binSlam-v1',mix(.75,(0,1,cut('plastico-golpe',0,.6,.8)),(0,1,cut('plastico-hueco',.1,.5,.8)),(0,.7,cut('patada-3',0,.4)),(.02,.5,cut('enganche-2',0,.45)),(.16,.35,cut('plastico-seco',0,.4,.9))))
write('tapeWrap-a-v1',mix(.5,(0,1,cut('cinta-1',0,.42,1.05)),(0,.7,cut('desgarro-1',.1,.3,1.5)),(.02,.5,cut('tela-2',.08,.35,1.2))),1.4)
write('tapeWrap-b-v1',mix(.5,(0,1,cut('cinta-2',0,.42,1.05)),(.05,.7,cut('desgarro-2',.14,.3,1.5)),(.02,.5,cut('tela-1',.12,.35,1.2))),1.4)
write('click-v1',mix(.22,(0,1,cut('llave',0,.2)),(.004,.5,cut('encendedor',.09,.06,1.3))),1.2,.05)
write('bell-v1',mix(1.7,(0,1,cut('campana',0,1.7,1.5,fall=.6)),(0,.5,cut('campana',0,1.7,2.25,fall=.6))),1.1,.4)
write('breaker-v1',mix(.55,(0,1,cut('enganche-2',0,.45,1.25)),(0,.8,cut('llave',0,.2,.8)),(.01,.6,cut('metal-anillo',.01,.4,1.1))))
# The mixer truck backs in: two blasts of the horn, the engine under load, gravel
# under the tyres; it brakes at .92 s and the air of the brakes escapes.
write('mixerTruck-v1',mix(2.1,(0,.75,cut('bocina',0,.24,.8)),(.32,.8,cut('bocina',0,.3,.8)),(0,1,shape(cut('motor-ralenti',.2,2,.82,rise=.1,fall=.7),(0,.5),(.8,1),(1.0,.55),(2,.25))),(.1,.6,shape(cut('arrastre-grava',.1,1.1,.75,rise=.15,fall=.2),(0,.3),(.8,1),(1.05,.3))),
  (.92,1,cut('golpe-metal-hondo',.06,.8,.8,fall=.3)),(.92,.8,cut('choque-chapa',.03,.7,.75,fall=.3)),(.92,.7,cut('enganche-1',0,.5,.85)),(1.0,.8,cut('vapor',.1,.95,1.05,fall=.4))),1.6,.3)
# The drum turns with somebody inside: engine, stones and flesh rolling, and bones that
# give way at .40, .80, 1.18 and 1.54 s, when the blades catch him.
def tumble(n,every,g,v=1):return [(i*every,g*(.75+.25*((i*7)%4)/3),cut(('visceras','barro','arrastre-grava','escombro-3','pollo')[i%5],(.42,0,.3,.1,.02)[i%5]+.05*(i%3),every*2.1,v*(.75+.06*((i*5)%4)),rise=.04,fall=every)) for i in range(n)]
write('mixerGrind-v1',mix(2.35,(0,.9,cut('motor-ralenti',.1,2.35,.68,rise=.05,fall=.3)),(0,.30,cut('arrastre-metal',.1,1.4,.55,rise=.2,fall=.4)),(1.0,.28,cut('arrastre-metal',0,1.3,.6,rise=.3,fall=.4)),*tumble(15,.145,.62),
  *[(at,g,cut(n,a,.5,v,fall=.2)) for at,g,n,a,v in ((.40,1,'golpe-metal-hondo',.06,1.1),(.41,.9,'hueso-1',.08,.85),(.80,1,'chapa-3',.01,.8),(.81,.9,'hueso-2',.2,.8),(.84,.7,'melon-2',.03,.9),(1.18,1,'golpe-metal-hondo',.06,.95),(1.19,1,'hueso-3',.02,.7),(1.22,.8,'melon-3',0,.85),(1.54,1,'chapa-1',.01,.75),(1.55,1,'hueso-1',.08,.7),(1.58,.9,'corazon',.01,.85),(1.80,.6,'hueso-5',.18,.8),(1.98,.5,'hueso-6',0,.8))]),1.7,.25)
# The drum runs backwards and lets it all go down the chute, stones and pieces included.
write('mixerPour-v1',mix(2.3,(0,1,cut('enganche-2',0,.45,.85)),(0,.8,cut('metal-golpe',.05,.6,.8)),(0,.55,cut('motor-ralenti',.3,2.3,.75,rise=.05,fall=.6)),(.22,.45,cut('arrastre-grava',.2,1.9,.9,rise=.1,fall=.5)),
  *[(.25+i*.17,.75-.03*i,cut(n,a,.42,v,rise=.03,fall=.16)) for i,(n,a,v) in enumerate((('volcado',0,.6),('visceras',.42,.7),('barro',0,.75),('chorro-1',.05,.75),('volcado-2',0,.6),('visceras',1.0,.65),('barro',.03,.65),('chorro-1',.62,.7),('volcado',.2,.6),('visceras',1.7,.7)))],
  *[(at,.5,cut(n,.02,.25,v,fall=.1)) for at,n,v in ((.5,'hueso-3',.9),(.78,'piedra-2',.9),(1.05,'hueso-6',.8),(1.3,'piedra-3',.8),(1.52,'hueso-3',1.1))]),1.6,.4)

# --- The two finishers of Primitivo -------------------------------------------
# The slings take the weight: webbing and steel complain, and the crane pulls.
write('craneLift-v1',mix(1.05,(0,1,cut('enganche-2',0,.45,.8)),(.02,.8,cut('soga-cruje',0,.3,.6)),(.06,.5,cut('chapa-cruje',.45,.5,.75)),(.08,.55,shape(cut('hidraulico',.2,.95,.8,rise=.1,fall=.3),(0,.4),(.4,1),(.95,.3))),(.10,.5,cut('cadena',.2,.8,.8,rise=.1,fall=.3)),(.42,.5,cut('soga-cruje',0,.3,.75))))
# Three tons flat on the ground: the slam, the sheet steel folding, and what settles.
for k,(a,b,v) in {'a':('chapa-1','choque-chapa',.8),'b':('chapa-3','choque-auto',.72),'c':('chapa-2','choque-chapa',.66)}.items():
    write(f'containerDrop-{k}-v1',mix(1.5,(0,1.1,cut('choque-chapa',.03,1,v,fall=.5)),(0,1,cut('golpe-metal-hondo',.06,.8,v,fall=.3)),(0,1,blast(1,v+.1)),(0,.9,deep(.9,v+.15)),(.03,.8,cut(b,.06,.9,v,fall=.5)),(.10,.6,cut('chapa-cruje',.45,.55,v)),(.16,.5,cut(a,.01,.6,v+.1)),(.30,.4,rubble(1,.9,.9)),(.52,.3,cut('metal-anillo',.03,.7,v))),2,.3)
# The forklift lifts: horn off, hydraulics under load, chains over the pulleys.
write('forkLift-v1',mix(1.25,(0,.8,cut('enganche-1',0,.4,.9)),(0,1,shape(cut('motor-ralenti',.2,1.2,1.35,rise=.05,fall=.3),(0,.5),(.5,1),(1.2,.5))),(.04,.9,shape(cut('hidraulico',.15,1.15,1.05,rise=.06,fall=.15),(0,.6),(.9,1),(1.1,.7))),(.05,.45,cut('cadena',0,1,1.2,rise=.1,fall=.2)),(.95,.7,cut('metal-golpe',.05,.3,1))))
# One notch of the forks closing on him: rams, steel under strain, ribs.
write('forkSqueeze-a-v1',mix(.55,(0,.9,cut('hidraulico',.3,.5,1.15,rise=.02,fall=.15)),(0,.8,cut('chapa-cruje',.48,.4,1)),(.05,1,cut('hueso-3',.02,.3,.7)),(.09,.8,cut('visceras',.42,.45,.8,fall=.2)),(.12,.7,cut('hueso-5',.18,.3,.8))),1.5)
write('forkSqueeze-b-v1',mix(.55,(0,.9,cut('hidraulico',.5,.5,1,rise=.02,fall=.15)),(0,.8,cut('soga-cruje',0,.3,.7)),(.04,1,cut('hueso-1',.08,.4,.8)),(.08,.9,cut('melon-2',.03,.4,.8,fall=.2)),(.14,.7,cut('hueso-6',0,.3,.7))),1.5)
# Engine flat out, and the wheels over flesh and bone at .30, .52 and .78 s.
write('forkRun-v1',mix(1.45,(0,1,shape(cut('motor-ralenti',.2,1.4,1.75,rise=.03,fall=.4),(0,.5),(.3,1),(.9,.9),(1.4,.3))),(0,.4,cut('arrastre-grava',.2,1.2,.9,rise=.1,fall=.3)),*[(at,g,cut(n,a,.45,v,fall=.18)) for at,g,n,a,v in ((.30,1,'melon-1',.03,.75),(.31,.9,'hueso-1',.08,.8),(.33,.8,'visceras',.42,.75),(.52,1,'hueso-2',.2,.75),(.54,.8,'melon-3',.03,.75),(.78,1,'hueso-4',.02,.7),(.80,.9,'visceras',1.0,.7),(.82,.7,'golpe-grave',0,.7))]),1.7,.3)

# --- Shared by powers and fatalities -----------------------------------------
write('meleeSwing-a-v2',mix(.24,(0,1,cut('golpe-aire-1',0,.21))),1.2,.05)
write('meleeSwing-b-v2',mix(.24,(0,1,cut('golpe-aire-2',0,.24))),1.2,.05)
# Links whirl through the air and the chain cracks taut at .27 s.
write('safetyChain-v2',mix(.82,(0,.6,cut('golpe-aire-2',0,.24,.8)),(.02,.55,shape(cut('cadena',.1,.3,1.35),(0,.2),(.24,1),(.3,.6))),(.27,1,cut('metal-anillo',0,.5,1.1)),(.27,.9,cut('bofetada',.02,.25,1.1)),(.27,.7,cut('metal-golpe',.05,.5,1.3)),(.31,.45,shape(cut('cadena',.6,.5,1.2),(0,1),(.5,.1)))))
# A real officer on a real radio: two clipped words and the key let go.
write('radioCall-v2',mix(.72,(0,.5,cut('llave',0,.1,1.2)),(.03,1,cut('radio',.24,.36,1,rise=.01,fall=.03)),(.38,.9,cut('radio',.68,.20,1,rise=.01,fall=.03)),(.57,.6,cut('radio',1.62,.11,1,rise=.005,fall=.03))),1.5,.04,low=250)
# The sling runs out over the pulley, stops dead, and the load lands at 1.12 s.
write('hookSuper-v3',mix(1.95,(0,1,cut('enganche-1',0,.5)),(0,.5,cut('metal-anillo',.01,.4,.9)),(.18,.55,shape(cut('cadena',0,.95,1.1,rise=.06),(0,.5),(.9,1),(.95,.7))),(.18,.2,cut('hidraulico',.2,.95,.9,rise=.1,fall=.1)),(.60,.6,swing(1,.6)),
  (1.12,1.1,cut('metal-golpe',.05,.8,.85,fall=.3)),(1.12,.9,cut('choque-chapa',.03,.8,.9,fall=.3)),(1.12,.9,blast(.8)),(1.12,.7,deep(.8)),(1.12,.35,cut('golpe-metal-hondo',.06,.8,.9,fall=.3)),(1.32,.5,cut('chapa-2',.03,.5)),(1.50,.35,cut('metal-anillo',.01,.45,.8))),2)
write('containerSuper-v3',mix(2.05,(0,1,cut('enganche-2',0,.5)),(.12,.6,cut('chapa-cruje',.45,.5,.9)),(.50,.8,swing(2,.7,.95)),
  (1.12,1.1,cut('choque-chapa',.03,.9,.8,fall=.4)),(1.12,.8,cut('metal-golpe',.05,.9,.7,fall=.3)),(1.12,.9,blast(.9,.9)),(1.12,.8,deep(.9,.9)),(1.30,.5,rubble(1,.75)),(1.42,.4,cut('chapa-1',.01,.6)),(1.60,.25,cut('chapa-cruje',.45,.4,1.2))),2,.25)
# Wet mix out of the hose, the crust cracking faster and faster, and the break.
wet=[(.45+i*.15,.75,cut(n,a,.34,v,rise=.03,fall=.12)) for i,(n,a,v) in enumerate((('visceras',.42,.7),('barro',0,.8),('chorro-1',.05,.8),('visceras',1.0,.65),('barro',.03,.7),('chorro-1',.62,.75)))]
crust=[(at,g,cut(n,.0 if n.startswith('piedra') else .02,.2,v,fall=.08)) for at,g,n,v in ((1.36,.45,'piedra-2',1.2),(1.47,.5,'hueso-3',.7),(1.56,.55,'piedra-3',1.1),(1.63,.6,'hueso-6',.7),(1.70,.65,'piedra-2',1),(1.76,.7,'hueso-3',.8),(1.81,.75,'piedra-3',.9),(1.86,.8,'hueso-6',.9))]
write('concreteSuper-v3',mix(2.75,(0,1,cut('enganche-1',0,.45)),(.36,.7,cut('golpe-aire-2',0,.24,.8)),(.42,.55,cut('arrastre-grava',.2,.95,.85,rise=.08,fall=.2)),(.45,.5,cut('volcado',0,.72,.7)),*wet,*crust,
  (1.90,1,blast(.85,.95)),(1.90,1,cut('piedra-1',.005,.33,.7)),(1.90,.8,deep(.8)),(1.92,.7,rubble(2,.8,.8)),(2.02,.6,rubble(1,.7)),(2.28,.8,cut('golpe-grave',0,.35,.8)),(2.28,.5,cut('piedra-2',0,.4,.9))),2,.25)
# Lighter, flame, and a long breath of smoke let go.
write('altFernando-v2',mix(1.3,(0,.9,cut('encendedor',.06,.18,.85)),(.09,.8,cut('soplete',.05,.45,.9,fall=.25)),(.10,.9,cut('llama-calma',0,1,1,fall=.5)),(.30,.8,shape(cut('vapor',.1,1,.62,rise=.15,fall=.4,high=4200),(0,.4),(.35,1),(1,.3))),(.25,.5,cut('brasa-1',0,.7))))
# The steel sign planted on the ground, and swung back.
write('altGerman-v2',mix(.85,(0,1,cut('chapa-3',.01,.75,.95)),(0,.9,cut('metal-golpe',.05,.8,.95)),(0,.7,cut('golpe-grave',0,.35)),(0,.5,cut('piedra-1',.005,.3)),(.12,.3,cut('metal-anillo',.03,.6,.9))))
write('altGermanBack-v2',mix(.9,(0,1,cut('metal-golpe',.05,.85,1.15)),(0,.8,cut('chapa-2',.03,.7,1.05)),(0,.6,cut('metal-anillo',0,.8,.85)),(.05,.7,cut('golpe-aire-2',0,.24,.7)),(.18,.3,cut('chapa-cruje',.5,.4,1.1))))

# --- First powers ------------------------------------------------------------
write('beam-v2',mix(.95,(0,1,cut('soga-cruje',0,.3,.8)),(.02,.6,cut('metal-anillo',.03,.4,1.2)),(.06,.4,cut('cadena',.2,.3,1.1,fall=.12)),(.22,1,shape(swing(1,.62,1),(0,.4),(.35,1),(.6,.2)))),1.5)
write('forklift-v2',mix(1.55,(0,.7,cut('bocina',0,.42)),(0,1,shape(cut('motor-ralenti',.2,1.5,1.45,rise=.03,fall=.35),(0,.5),(.35,1),(1.1,1),(1.5,.5))),(0,.6,shape(cut('motor-ralenti',1.2,1.5,2.05,rise=.2,fall=.4),(0,.1),(.5,1),(1.5,.4))),(.05,.35,cut('arrastre-metal',0,1.4,.9,rise=.1,fall=.4)),(.3,.3,cut('enganche-1',0,.5))),1.5,.3)
write('concrete-v2',mix(1,(0,1,cut('chorro-2',.12,.35,.75)),(0,.8,cut('barro',0,.3,.75)),(.12,.7,cut('golpe-aire-2',0,.24,.7)),(.16,.8,cut('salpicon-1',.10,.55,.7)),(.3,.6,cut('visceras',.42,.65,.7,fall=.25)),(.42,.4,cut('chorro-1',.05,.5,.75,fall=.25))),1.5)
flares=[layer for at,v in ((.12,1.25),(.25,1.4),(.38,1.1)) for layer in ((at,.8,cut('soplete',.05,.24,v,rise=.02,fall=.12)),(at,.7,cut('llama-calma',.06,.26,v,rise=.01,fall=.1)),(at,.5,cut('golpe-aire-1',0,.2,v)))]
write('cigarettes-v3',mix(1,(0,.7,cut('encendedor',.06,.18,.9)),*flares,(.42,.8,cut('brasa-1',0,.55)),(.50,.7,cut('brasa-2',0,.5)),(.45,.5,cut('chamusco',0,.5,fall=.3))),1.7,.15)
write('emberImpact-v3',mix(.6,(0,.9,cut('soplete',.05,.45,.95,fall=.25)),(0,.6,cut('llama-calma',.08,.5,1.2,fall=.25)),(0,.6,cut('bofetada',.02,.3,.9)),(0,.4,cut('golpe-cuerpo',0,.35)),(.03,.9,cut('brasa-3',.98,.55,1,fall=.2)),(.06,.7,cut('chamusco',0,.5,fall=.3))))
# A row of planks clapped down: the task that cannot slip.
write('critical-v2',mix(1,(0,1,cut('espada',.03,.4,.75)),(0,.8,cut('golpe-aire-2',0,.24,.6)),(.04,.9,cut('metal-anillo',.0,.7,1.25)),(.10,.5,cut('aire-hondo',.18,.7,1.2,rise=.03,fall=.25)),(.12,.4,cut('chapa-cruje',.48,.3,1.3))),1.4)

# --- Second powers -----------------------------------------------------------
# The sling runs out, two tons stop dead at .20 s, and the ball sweeps past.
write('altAngel-v3',mix(1.35,(0,.8,cut('cadena',.1,.22,1.3,fall=.03)),(.18,1,cut('metal-golpe',.05,.8,.75)),(.18,.9,cut('chapa-2',.03,.7,.8)),(.18,.6,deep(.6)),(.18,.4,cut('cadena',.5,.4,1,fall=.3)),(.30,.9,shape(cut('aire-hondo',.15,1,.95),(0,.3),(.35,1),(1,.3))),(.36,.6,swing(1,.9,.9)),(.45,.5,cut('soga-cruje',0,.6,.7))))
# Cloth strains and joints crack on the seven squeezes of the hug.
write('altPrimitivo-v2',mix(1.1,(0,.7,cut('cuero-2',0,.55,.7)),(.5,.7,cut('cuero',0,.55,.7)),*[(i/7,.75+.04*i,cut(('guardia-1','ropa-2','guardia-3')[i%3],0,.2,.75)) for i in range(7)],
  *[(i/7+.02,.55+.07*i,cut(f'hueso-{(3,6,5,4)[i%4]}',(.02,0,.18,.22)[i%4],.22,.8+.03*i,fall=.08)) for i in range(7)]))
write('altPeluche-v2',mix(1.1,(0,.5,cut('golpe-aire-2',0,.2,.8)),(.05,1,cut('barro',0,.45,.7)),(.05,1,cut('toalla',.05,.4,.65)),(.06,.7,cut('salpicon-2',.07,.5,.75)),(.22,.7,cut('visceras',.42,.8,.65,fall=.35)),(.45,.5,cut('chorro-1',.6,.6,.7,fall=.3))))
write('altPelucheHit-v2',mix(.5,(0,1,cut('barro',.04,.35,.95)),(0,.7,cut('golpe-cuerpo',.01,.3)),(.08,.7,cut('salpicon-3',.05,.35,.8)),(.16,.5,cut('visceras',1.5,.3,.8,fall=.15))))
# A stopwatch arms the stance; the answer is a ruler crack and a stamp.
write('altGabriel-v2',mix(.6,(0,.5,cut('ropa-1',.05,.35,1.1)),*[(.06+i*.12,.95 if i%2 else 1,cut('llave',0,.09,1.5 if i%2 else 1.9)) for i in range(4)],*[(.06+i*.12,.4,cut('encendedor',.09,.05,1.6)) for i in range(4)]),1.4,.06)
write('altGabrielHit-v2',mix(.72,(0,1,cut('bofetada',.02,.3,1.25)),(0,.9,cut('madera-2',0,.4,1.5)),(0,.5,cut('metal-anillo',0,.6,1.1)),(.10,1,cut('patada-2',0,.4)),(.10,.7,cut('golpe-grave',0,.35))))
# Claws over the ground after a short hiss.
write('altMatias-v2',mix(1.2,(0,.7,cut('vapor',.35,.45,1.1,rise=.02,fall=.3)),*[(.10+i*.05,(.95 if i%2 else .75)*(1-i*.03),cut(f'paso-{("pasto-1","piedra-1","pasto-3","piedra-2")[i%4]}',(0,.05,.05,.05)[i%4],.09,2+.1*(i%3),fall=.05)) for i in range(20)],(.5,.35,cut('arrastre-grava',.5,.6,1.5,rise=.1,fall=.3))))
# A hard case whirls out and back; then it bursts open and the clothes fly.
turns=[(i*.0825,1 if i%2 else .22) for i in range(17)]
write('altDario-v2',mix(1.35,(0,.7,cut('plastico-seco',0,.3,1.1)),(.03,.5,cut('llave',0,.12,.9)),(.02,1,shape(cut('aire-pesado-2',.62,1.3,.95,rise=.1,fall=.25),*turns)),(.02,.6,shape(cut('aire-pesado-1',.75,1.3,.8,rise=.1,fall=.25),*turns)),*[(.10+i*.33,.2,cut('enganche-2',.02,.18,1.7,fall=.1)) for i in range(3)]),1.5)
write('altDarioHit-v2',mix(.85,(0,1,cut('plastico-golpe',0,.6,.95)),(0,.8,cut('patada-3',0,.4)),(.01,.6,cut('plastico-seco',0,.3,.9)),(.06,.7,cut('desgarro-1',.12,.25,1.9)),(.12,.8,cut('tela-2',.04,.4,.9)),(.25,.7,cut('ropa-1',0,.45)),(.42,.5,cut('ropa-2',0,.35,.9)),(.55,.4,cut('tela-1',.1,.3))))

# --- Specials ----------------------------------------------------------------
# Boots, the can poured out and dropped, the lighter, the flick, and at 3.35 s it all goes up.
steps=[(at,.6,cut(f'paso-piedra-{1+i%2}',.04,.28)) for i,at in enumerate((.02,.24,.42,.60,.78,2.00,2.18))]
write('fireSuper-v5',mix(5,*steps,(1.10,.35,cut('plastico-hueco',.08,.4,.8)),(1.14,.8,cut('volcado',0,.7,.85)),(1.42,.75,cut('volcado-2',0,.5,.8)),(1.62,.6,cut('volcado',.1,.5,.75)),(2.14,.9,cut('chapa-1',.005,.4,1.2)),(2.33,.5,cut('chapa-3',.01,.35,1.4)),
  (2.36,1,cut('encendedor',.06,.18,.85)),(2.42,.5,cut('soplete',.05,.4,1,fall=.25)),(2.92,.7,cut('golpe-aire-2',0,.24,.7)),(3.0,.4,cut('llama-calma',.05,.4,1.4)),
  (3.35,1.2,cut('explosion-fuego',.62,1.6,1,rise=.01,fall=.8)),(3.35,1.1,cut('llama-golpe',.04,1.6,.9,fall=.8)),(3.35,.9,deep(1)),(3.35,1.1,shape(cut('soplete',.05,1.6,.75),(0,1),(1.6,.35))),(3.4,.7,cut('vapor',.45,.8,.75,fall=.5)),(3.35,.8,cut('explosion-bosque',.01,1.5,1.1,fall=.7)),(3.6,.9,cut('brasa-3',.2,1.4,1,fall=.4)),(3.9,.6,cut('llama-calma',0,1.1,.7,fall=.5))),1.9,.35)
# The siren warns until the closure slams down at 2.10 s.
write('safetySuper-v2',mix(3.3,(0,.62,shape(cut('sirena',0,2.2,1,rise=.05,fall=.15),(0,1),(1.95,1),(2.1,.2))),(0,.35,cut('alarma',.05,1.4,.8,fall=.5)),(1.62,.7,swing(2,.6,1)),
  (2.10,1.1,cut('choque-chapa',.03,1.1,.8,fall=.5)),(2.10,1,cut('metal-golpe',.05,.9,.8)),(2.10,.9,blast(1,.9)),(2.10,.8,deep(.9)),(2.28,.4,cut('chapa-1',.01,.6)),(2.35,.35,rubble(1,.9)),(2.55,.25,cut('metal-anillo',.03,.7,.7))),2,.3)
# Three tasks slammed one after another, and the critical one (.55, .85, 1.15, 1.45 s).
write('crash-v2',mix(2.2,(0,.5,cut('llave',0,.12,1.4)),*[(at-.17,.6,cut('golpe-aire-2',0,.24,.75)) for at in (.55,.85,1.15)],(.98,.6,swing(1,.6,.95)),*[(at,1,cut('tablas',.17,.4,v,fall=.15)) for at,v in ((.55,1.1),(.85,1),(1.15,.9))],*[(at,.9,cut(n,0,.35,v)) for at,n,v in ((.55,'patada-2',1.1),(.85,'patada-3',1.05),(1.15,'patada-2',.9))],*[(at,.35,cut('choque-chapa',.03,.3,1.2,fall=.2)) for at in (.55,.85,1.15)],
  (1.45,1.1,cut('choque-chapa',.03,.7,.85,fall=.4)),(1.45,.9,cut('metal-golpe',.05,.7,.85)),(1.45,.8,deep(.7))),1.7,.3)

# --- Body and menus ----------------------------------------------------------
for i in range(3):write(f'guardHit-{"abc"[i]}-v1',mix(.35,(0,1,cut(f'guardia-{i+1}',0,.25,.9)),(0,.8,cut(('patada-2','golpe-cuerpo','patada-3')[i],0,.25,1.2)),(0,.4,cut('ropa-2',0,.25,1.1))),1.4,.08)
write('jump-a-v1',mix(.45,(0,1,cut('paso-piedra-1',.04,.25)),(.03,.8,cut('tela-1',.12,.4,1.2))),1.2)
write('jump-b-v1',mix(.45,(0,1,cut('paso-piedra-2',.04,.25,.95)),(.03,.8,cut('tela-2',.08,.35,1.2))),1.2)
write('bodyRoll-v1',mix(.55,(0,.9,cut('ropa-1',0,.45)),(.08,.8,cut('golpe-cuerpo',0,.3,.9)),(.16,.6,cut('arrastre-cajon',0,.3,1.2,fall=.15)),(.3,.6,cut('ropa-2',0,.25))),1.3)
write('bodySlam-v1',mix(.8,(0,1,cut('golpe-cuerpo',0,.45,.75)),(0,.8,cut('patada-3',0,.4,.8)),(0,.7,deep(.6)),(.04,.4,rubble(1,.7,.9))))
write('uiMove-v1',mix(.14,(0,1,cut('llave',0,.13,1.3))),1,.04)
write('uiConfirm-v1',mix(.5,(0,1,cut('enganche-2',0,.4,1.4)),(0,.8,cut('metal-anillo',0,.42,1.5)),(0,.6,cut('llave',0,.15,.9))),1.3)
write('uiDenied-v1',mix(.2,(0,1,cut('madera-1',0,.18,1.6))),1.1,.06)
write('ringBell-v1',mix(1.5,(0,1,cut('campana',0,1.4,1.75,fall=.7))),1.2,.5)
write('winBell-v1',mix(2.1,*[(i*.24,.9,cut('campana',0,1.5,1.75,fall=.7)) for i in range(3)]),1.2,.6)
write('loseBell-v1',mix(2.2,(0,1,cut('campana',0,2,.62,fall=1.2)),(0,.7,deep(1.2,.8))),1.2,.7)
write('towerPan-v1',mix(.75,(0,1,shape(cut('aire-hondo',.15,.7,1.4),(0,.3),(.3,1),(.7,.1))),(.05,.35,cut('cadena',.2,.5,1.3,rise=.05,fall=.25))),1.1)
write('towerStop-v1',mix(.7,(0,1,cut('enganche-1',0,.55)),(0,.8,cut('metal-golpe',.05,.55,1)),(0,.5,deep(.4))),1.3)

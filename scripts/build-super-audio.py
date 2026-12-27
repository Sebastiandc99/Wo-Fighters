"""Build the explosions of the special powers for the 3D edition.
Usage: python scripts/build-super-audio.py
Layers the recorded blast already used by Darío's super with synthesized sub
bass, cracks and falling debris. Shares its helpers with build-alt-audio.py.
"""
from pathlib import Path
import numpy as np
source=(Path(__file__).with_name('build-alt-audio.py')).read_text(encoding='utf8')
exec(source.split('# Ángel:')[0],globals())  # helpers only, not the other sounds

def boom(length,start,end,decay):
    """Sub bass with harmonics, so it is also heard on phone speakers."""
    x=thump(length,start,end,decay)
    return np.tanh(x*2.6)*.75+np.tanh(np.abs(x)*3-1)*.25*np.exp(-seconds(length)*decay)
def rumble(length,low,high,decay):
    t=seconds(length)
    return noise(length,low,high)*np.exp(-t*decay)*(.7+.3*np.sin(t*31+np.sin(t*7)*3))
def debris(length,count,low,high,first=.18):
    out=np.zeros(int(length*RATE))
    for i in range(count):
        at=first+(length-first-.12)*(i/count)**1.25+rng.uniform(0,.03);n=rng.uniform(.03,.09)
        hit=noise(n,low,high)*np.exp(-seconds(n)*60)*(1-i/count*.8)*rng.uniform(.4,1)
        k=int(at*RATE);hit=hit[:len(out)-k];out[k:k+len(hit)]+=hit
    return out
recorded=clip('wo-flightSuper-v2.mp3',2.40,1.25)
crack=noise(.07,1200,11000)*np.exp(-seconds(.07)*48)

# Presentation: power gathers, then snaps with a metallic accent.
write('superCharge',mix(.86,(0,.8,whoosh(.62,220,5200,.88)),(0,.55,sweep(.60,70,430,2.2)*np.linspace(.05,1,int(.60*RATE))),(.56,1,boom(.28,150,45,14)),(.56,.55,ring(.3,[740,1110,1865,2790],11)),(.56,.6,crack)),1.9)
write('superFire',mix(2.3,(0,1.1,crack),(0,1.1,recorded),(0,1,boom(.9,105,26,4.2)),(.02,.85,rumble(2.2,60,900,1.7)),(.16,.7,boom(.6,85,28,6)),(.05,.45,whoosh(1.4,400,3400,.12)),(.1,.4,debris(2.0,26,700,6000))),2.5)
arcs=noise(1.1,1500,10000)*(rng.random(int(1.1*RATE)//140+1).repeat(140)[:int(1.1*RATE)]>.6)*np.exp(-seconds(1.1)*3)
write('superThunder',mix(2.3,(0,1.3,crack),(0,.9,clip('poder-rayo.mp3',.035,1.5,.82)),(0,1,boom(.9,120,28,4.5)),(.04,.6,arcs),(.10,.9,rumble(2.1,45,520,1.5)),(.34,.55,boom(.7,70,26,5))),2.5)
write('superCrush',mix(2.1,(0,1,crack),(0,1,clip('wo-concreteImpact-v1.mp3',0,None,.78)),(0,.75,recorded),(0,1,boom(.8,95,30,5)),(0,.45,ring(.9,[196,331,512,871,1490],4.5)),(.03,.7,rumble(1.7,90,1400,2.6)),(.05,.75,debris(1.9,34,350,4200))),2.4)
fall=sweep(.9,900,60,.6)*np.exp(-seconds(.9)*3)
write('superTech',mix(2.1,(0,1.1,crack),(0,.9,recorded),(0,1,boom(.8,130,30,5)),(0,.35,np.sign(fall)*np.abs(fall)**.6),(.02,.35,ring(1.1,[587,880,1175,1760],4)),(.05,.6,rumble(1.7,70,1100,2.3)),(.1,.5,debris(1.9,24,900,7000))),2.4)
squish=[(i*.055,.5,fade(sweep(.09,rng.uniform(130,240),rng.uniform(320,600)),.008,.05)) for i in range(9)]
write('superToxic',mix(1.8,(0,.9,crack),(0,.8,recorded),(0,1,boom(.7,110,34,6)),(0,.8,noise(.9,250,2400)*np.exp(-seconds(.9)*5)),*squish,(.1,.4,rumble(1.4,80,900,2.8))),2.3)
# A shorter blast under every ordinary special that connects.
write('powerHit',mix(.72,(0,1,crack),(0,.75,clip('wo-flightSuper-v2.mp3',2.40,.6)),(0,1,boom(.45,135,40,9)),(.02,.45,rumble(.6,100,1500,6)),(.05,.3,debris(.62,8,800,5000,.08))),2.3)

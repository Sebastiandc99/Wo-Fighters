"""Build the sounds of Germán's second power, a road barrier kicked along the
ground, from real recordings (scripts/grabaciones/CREDITOS.md).
Usage: python scripts/build-barrier-audio.py
"""
from foley import cut,mix,save,shape
def knock(speed,length=.4):
    """Hollow plastic struck once: a dry contact and the body ringing after it."""
    hollow=shape(cut('plastico-hueco',.115,length,speed),(0,1),(.05/speed,1),(.16/speed,.45),(length,0))
    return mix(length,(0,.75,cut('plastico-seco',0,length,speed*1.1)),(0,.8,hollow))
def scrape(length):
    crate=mix(length,*[(i*.42/.8,1 if i%2 else .85,cut('arrastre-cajon',0,.6,.8,.08,.12)) for i in range(3)])
    return shape(crate+cut('arrastre-grava',.35,length,1,.05,.2,low=400)[:len(crate)]*.7,(0,.2),(.06,1),(length*.7,.7),(length,0))
# Boot against hollow plastic, then the barrier sliding with cones bouncing off it.
save('barrierPush-v1',mix(1.05,(0,1,cut('patada',.02,.4)),(.005,1,knock(.62,.5)),(.01,.5,cut('plastico-golpe',0,.12,.85)),
  (.06,.26,scrape(.95)),(.21,.42,knock(1.15)),(.39,.30,knock(1.35)),(.61,.22,knock(1.2))),1.3)
# The barrier takes the legs away: body, plastic and the cones coming down.
save('barrierHit-v1',mix(.95,(0,1.1,cut('golpe-cuerpo',.01,.4,.9)),(0,.7,cut('patada',.02,.4,.9)),(0,1,knock(.55,.5)),(0,.6,cut('plastico-chasquido',.01,.3,.8)),
  (.19,.42,knock(1.05)),(.33,.32,knock(1.3)),(.49,.22,knock(1.15)),(.64,.14,knock(1.4))),1.3)

"""Build the sounds of the finishing stage and the fatalities (3D edition).
Usage: python scripts/build-fatality-audio.py
"""
from pathlib import Path
import numpy as np
source=(Path(__file__).with_name('build-super-audio.py')).read_text(encoding='utf8')
exec(source.split('# Presentation: power gathers')[0],globals())

def wet(length,count,low=110,high=620):
    """Overlapping gurgles and slaps."""
    x=np.zeros(int(length*RATE))
    for i in range(count):
        n=rng.uniform(.04,.13);a,b=rng.uniform(low,high*.5),rng.uniform(high*.4,high)
        g=fade(sweep(n,a,b) if i%2 else sweep(n,b,a),.004,n*.5)*.5+noise(n,250,2800)*np.exp(-seconds(n)*26)*.8
        k=int(rng.uniform(0,length-n)*RATE*.8);x[k:k+len(g)]+=g*rng.uniform(.4,1)*(1-i/count*.4)
    return x
def snaps(length,times,low=900,high=7000):
    x=np.zeros(int(length*RATE))
    for at in times:
        g=noise(.045,low,high)*np.exp(-seconds(.045)*95)+thump(.045,420,160,60)*.7;k=int(at*RATE);x[k:k+len(g)]+=g[:len(x)-k]*rng.uniform(.6,1)
    return x
bell=ring(2.4,[98,147,233,294,392,523,784],1.5)
drone=sum(np.sin(2*np.pi*f*seconds(2.6)+i) for i,f in enumerate((49,49.6,73.5,98.4,116.5)))/5
write('finishHim',mix(2.6,(0,1,bell),(0,1,boom(.9,90,30,4)),(.05,.6,drone*np.linspace(1,.2,len(drone))),*[(at,.85,boom(.32,70,36,13)) for at in (.9,1.12,1.75,1.97)]),2.0)
write('fatalStart',mix(1.5,(0,.7,whoosh(.55,150,4200,.92)),(.5,1.1,boom(.9,120,26,4)),(.5,.7,ring(.9,[73,110,155,220,311],3)),(.5,.5,crack)),2.2)
write('fatalTitle',mix(2.4,(0,1.1,boom(1.2,110,24,3)),(0,.9,ring(2.3,[55,82,110,131,165,220,262],1.7)),(0,.7,crack),(.05,.5,rumble(2.0,45,480,1.8)),(.3,.55,ring(1.9,[65.4,98,130.8,155.6,196],1.8))),2.3)
write('goreSplat',mix(.62,(0,1,crack*.5),(0,1,boom(.26,170,55,13)),(0,1,noise(.34,260,3400)*np.exp(-seconds(.34)*14)),(.03,.9,wet(.55,9))),2.3)
write('goreCrush',mix(1.05,(0,1,boom(.5,120,34,7)),(0,.9,noise(.4,220,3000)*np.exp(-seconds(.4)*10)),(0,.9,snaps(.6,[0,.03,.075,.11,.17,.26])),(.05,1,wet(.95,18))),2.4)
write('goreSlice',mix(.72,(0,.8,whoosh(.16,1800,9000,.7)),(.08,.75,ring(.4,[1480,2210,3170,4390],10)),(.09,.9,noise(.3,300,4200)*np.exp(-seconds(.3)*15)),(.12,.8,wet(.55,8))),2.1)
write('gorePeel',mix(.95,(0,1,noise(.9,350,3600)*(.35+.65*(np.sin(np.cumsum(np.linspace(40,150,int(.9*RATE)))*2*np.pi/RATE)>.2))*np.linspace(.4,1,int(.9*RATE))),(.1,.7,wet(.8,10))),2.0)
write('goreBones',mix(1.15,(0,1,snaps(1.1,[0,.05,.09,.16,.22,.31,.38,.5,.63,.79,.93],1300,6800)),*[(rng.uniform(0,.9),.35,ring(.09,[rng.uniform(900,1700),rng.uniform(2100,3300)],48)) for _ in range(14)]),2.0)
write('goreCrunch',mix(.7,(0,1,snaps(.6,[0,.04,.07,.13,.21,.24,.33],600,5200)),(0,.8,boom(.2,150,60,16)),(.05,.8,wet(.6,9))),2.3)
t=seconds(1.5);growl=np.tanh(3*np.sin(2*np.pi*np.cumsum(72+26*np.sin(2*np.pi*.7*t)+9*np.sin(2*np.pi*27*t))/RATE))*.7+noise(1.5,160,1700)*(.5+.5*np.sin(2*np.pi*31*t))
write('beastRoar',mix(1.6,(0,1,fade(growl*np.sin(np.pi*np.clip(t/1.5,0,1))**.6,.04,.4)),(0,.6,rumble(1.5,40,300,1))),2.2)
t=seconds(.95);burp=np.tanh(4*np.sin(2*np.pi*np.cumsum(95-34*t/.95+8*np.sin(2*np.pi*19*t))/RATE))*(.55+.45*np.sin(2*np.pi*23*t))
write('beastBurp',mix(1.1,(0,1,fade(burp,.03,.3)),(0,.45,fade(noise(.95,200,1500),.05,.4)),(.1,.6,wet(.9,10))),2.0)
t=seconds(3.4);rev=np.interp(t,[0,1.1,2.7,3.4],[38,64,58,82]);blade=np.sin(2*np.pi*np.cumsum(rev)/RATE)
prop=(np.tanh(blade*4)*.6+noise(3.4,120,1500)*(.35+.65*np.clip(blade,0,1)))
write('propeller',mix(3.5,(0,1,fade(prop*np.interp(t,[0,.9,2.8,3.4],[.25,1,1,.2]),.1,.5)),(1.15,.8,noise(1.55,500,5200)*(.4+.6*np.clip(blade[:int(1.55*RATE)],0,1)))),1.9)
# Kept last: the noise generator is shared, so a new sound here leaves the others as they were.
hush=np.sin(2*np.pi*np.cumsum(np.interp(seconds(1.0),[0,.5,1],[150,46,30]))/RATE)*np.exp(-seconds(1.0)*3)
write('finishHush',mix(1.45,(0,1,hush),(0,.5,crack),(0,.45,noise(.7,90,700)*np.exp(-seconds(.7)*5)),*[(at,.9,boom(.30,74,38,14)) for at in (.72,.90,1.22)]),2.2)

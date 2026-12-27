"""Build the second-power sounds of the 3D edition from the project's own clips
plus synthesized layers. No downloads: only numpy and ffmpeg are needed.
Usage: python scripts/build-alt-audio.py
"""
from pathlib import Path
import subprocess
import numpy as np
ROOT=Path(__file__).resolve().parents[1]
RATE=32000
rng=np.random.default_rng(7)

def clip(name,start=0,length=None,speed=1):
    """Decode a project clip; speed changes pitch and length together."""
    raw=subprocess.check_output(['ffmpeg','-v','error','-i',str(ROOT/'assets'/name),'-ac','1','-ar',str(RATE),'-f','f32le','-'])
    x=np.frombuffer(raw,dtype='<f4').astype(float)[int(start*RATE):]
    x=np.interp(np.arange(0,len(x)-1,speed),np.arange(len(x)),x)
    if length:x=x[:int(length*RATE)]
    return fade(x/max(.001,np.abs(x).max()),.002,.04)
def seconds(length):return np.arange(int(length*RATE))/RATE
def fade(x,rise,fall):
    x=x.copy();a,b=min(len(x),int(rise*RATE)),min(len(x),int(fall*RATE))
    if a:x[:a]*=np.linspace(0,1,a)
    if b:x[-b:]*=np.linspace(1,0,b)
    return x
def noise(length,low,high):
    """Noise limited to a band with soft edges, peak 1."""
    n=int(length*RATE);f=np.fft.rfftfreq(n,1/RATE)
    gain=1/np.sqrt(1+(low/np.maximum(f,1))**6)/np.sqrt(1+(f/high)**6)
    x=np.fft.irfft(np.fft.rfft(rng.standard_normal(n))*gain,n)
    return x/np.abs(x).max()
def sweep(length,start,end,shape=1):
    """Sine gliding from start to end Hz."""
    t=seconds(length);f=start+(end-start)*(t/length)**shape
    return np.sin(2*np.pi*np.cumsum(f)/RATE)
def ring(length,partials,decay):
    """Struck metal: inharmonic partials, the higher ones die first."""
    t=seconds(length)
    return fade(sum(np.sin(2*np.pi*f*t+i)*np.exp(-t*decay*(1+i*.45))/(1+i*.5) for i,f in enumerate(partials)),.001,.03)
def thump(length,start,end,decay):
    return sweep(length,start,end,.4)*np.exp(-seconds(length)*decay)
def whoosh(length,low,high,peak=.5):
    t=seconds(length)/length
    return noise(length,low,high)*np.where(t<peak,(t/peak)**2,((1-t)/(1-peak))**1.5)
def mix(length,*layers):
    out=np.zeros(int(length*RATE))
    for at,gain,x in layers:
        i=int(at*RATE);x=x[:max(0,len(out)-i)];out[i:i+len(x)]+=x*gain
    return out
def write(name,x,drive=1.6):
    x=np.tanh(x/np.abs(x).max()*drive);x=fade(x*.84/np.abs(x).max(),.001,.05)
    target=ROOT/'assets'/f'wo-{name}-v1.mp3'
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(RATE),'-ac','1','-i','-','-codec:a','libmp3lame','-b:a','112k',str(target)],input=x.astype('<f4').tobytes(),check=True)
    print(f'{name}: {len(x)/RATE:.2f} s, RMS {20*np.log10(np.sqrt(np.mean(x*x))):.1f} dB')

# Ángel: the sling whips upwards, its chain runs and the hook locks.
write('altAngel',mix(.78,(0,.9,whoosh(.42,350,3200,.6)),(0,.75,clip('wo-safetyChain-v1.wav',0,.5,1.25)),
    (.30,.8,ring(.45,[640,1015,1710,2630],9)),(.30,.6,thump(.2,150,60,16))))
# Primitivo: cloth strains and joints crack on the three squeezes of the hug.
def squeeze(pitch):return mix(.24,(0,.9,thump(.24,pitch,48,14)),(.01,.65,noise(.05,900,5200)*np.exp(-seconds(.05)*70)),(.045,.5,noise(.04,1200,6000)*np.exp(-seconds(.04)*90)))
strain=noise(.95,140,900)*(.35+.65*np.abs(np.sin(seconds(.95)*np.pi*3.5)))*np.linspace(.3,1,int(.95*RATE))
write('altPrimitivo',mix(1.0,(0,.45,strain),*[(i/7,.75+.05*i,squeeze(120+12*i)) for i in range(7)]))
# Peluche: a heavy wet splat that keeps bubbling.
bubbles=[(.30+i*.075+rng.uniform(0,.03),.42-i*.03,fade(sweep(.06,rng.uniform(170,280),rng.uniform(430,720)),.008,.03)) for i in range(8)]
write('altPeluche',mix(1.0,(0,.75,clip('wo-concrete-v1.mp3',0,.6,.85)),(.05,1,thump(.3,140,45,11)),(.05,.7,noise(.28,250,2600)*np.exp(-seconds(.28)*13)),*bubbles))
write('altPelucheHit',mix(.42,(0,1,thump(.22,180,60,14)),(0,.7,noise(.3,300,2200)*np.exp(-seconds(.3)*15)),(.13,.55,fade(sweep(.1,190,520),.01,.05)),(.23,.4,fade(sweep(.09,240,640),.01,.05))))
# Tren: an electric rush with a train horn that drops as it goes past.
t=seconds(.62);bend=1-.10*np.clip((t-.25)/.3,0,1)
horn=sum(np.tanh(2*np.sin(2*np.pi*np.cumsum(f*bend)/RATE)) for f in (311,370,466,554))/4
write('altTren',mix(.95,(0,.75,clip('wo-voltaic-v1.mp3',0,.8,1.1)),(0,.8,whoosh(.6,180,2600,.35)),(.02,.62,fade(horn,.03,.22))))
# Linares: the discharge hits the ground and crackles outwards.
crackle=noise(.75,1400,9000)*(rng.random(int(.75*RATE)//160+1).repeat(160)[:int(.75*RATE)]>.55)*np.exp(-seconds(.75)*4)
write('altLinares',mix(1.0,(0,1,thump(.5,110,34,7)),(0,.85,clip('poder-rayo.mp3',.035,.95)),(.04,.5,crackle)))
# Gabriel: a stopwatch arms the stance; the answer is a ruler crack and a stamp.
tick=lambda f:ring(.07,[f,f*1.51,f*2.4],55)
write('altGabriel',mix(.56,(0,.6,whoosh(.2,900,5000,.4)),*[(.06+i*.12,.9,tick(2100 if i%2 else 2600)) for i in range(4)],(0,.35,fade(sweep(.5,180,420),.05,.12))))
write('altGabrielHit',mix(.62,(0,.8,noise(.09,1300,7500)*np.exp(-seconds(.09)*45)),(0,.5,ring(.45,[880,1320,1980,2970],8)),(.10,1,thump(.3,170,50,12)),(.10,.7,clip('wo-uppercutPunch-v1.wav',0,.35))))
# Heraldo: lighter flick, ignition, then a long breath of smoke.
write('altFernando',mix(1.25,(0,.8,tick(3100)),(.05,.6,noise(.05,2000,9000)*np.exp(-seconds(.05)*60)),(.09,.9,thump(.25,130,55,13)),
    (.10,.95,whoosh(1.1,260,2400,.22)),(.10,.45,whoosh(.8,2500,8000,.18))))
# Germán: a referee-style whistle and the steel sign hitting the floor.
t=seconds(.26);pea=np.sin(2*np.pi*np.cumsum(2750+130*np.sin(2*np.pi*38*t))/RATE)*(.7+.3*np.sin(2*np.pi*38*t))
write('altGerman',mix(.82,(0,1,ring(.6,[415,693,1130,1874,2890],6)),(0,.8,thump(.2,140,55,15)),(.08,.5,fade(pea,.012,.05))))
write('altGermanBack',mix(.85,(0,1,ring(.8,[523,871,1420,2350,3310],5)),(0,.6,noise(.05,1500,8000)*np.exp(-seconds(.05)*60)),(.03,.75,whoosh(.45,500,4200,.3))))
# Matías: claws scurry over the ground after a short hiss.
claws=[(.10+i*.048+rng.uniform(0,.01),.9*(1-i*.035),noise(.022,1100,5200)*np.exp(-seconds(.022)*150)) for i in range(20)]
write('altMatias',mix(1.15,(0,.7,whoosh(.3,2200,7500,.25)),*claws,*[(at,.42,thump(.05,240,130,40)) for at in np.arange(.1,1.05,.096)]),2.2)
# Darío: a hard case whirls through the air and comes back; then it bursts open.
turns=[(.02+i*.105,.62+.38*np.sin(np.pi*min(1,i/9)),whoosh(.15,260,2300,.5)) for i in range(10)]
latch=lambda f:ring(.09,[f,f*1.62,f*2.7],42)
write('altDario',mix(1.25,(0,.55,latch(1500)),(.05,.5,latch(1900)),(0,.5,whoosh(.4,180,1500,.3)),*turns,*[(.10+i*.21,.20,ring(.12,[720,1180,1840],26)) for i in range(5)]))
zip_=noise(.24,1800,7000)*(.4+.6*(np.sin(2*np.pi*np.cumsum(np.linspace(60,210,int(.24*RATE)))/RATE)>0))
write('altDarioHit',mix(.72,(0,1,thump(.24,210,62,12)),(0,.85,noise(.09,500,4200)*np.exp(-seconds(.09)*34)),(.01,.45,latch(980)),(.07,.45,fade(zip_,.01,.08)),(.12,.6,whoosh(.4,500,3600,.25)),*[(.24+i*.09,.34,thump(.07,190-i*18,80,30)) for i in range(4)]))
# Darío's radio: key click, squelch, a garbled order and the closing beep.
def radio_voice(length,base,vowels):
    t=seconds(length);pitch=base*(1+.10*np.sin(2*np.pi*3.1*t)-.12*t/length)
    buzz=np.sign(np.sin(2*np.pi*np.cumsum(pitch)/RATE))*.5+noise(length,300,3000)*.12
    x=np.zeros(len(t));step=len(t)//len(vowels)
    for i,(a,b) in enumerate(vowels):
        part=buzz[i*step:(i+1)*step];f=np.fft.rfftfreq(len(part),1/RATE);gain=np.exp(-((f-a)/170)**2)+.8*np.exp(-((f-b)/260)**2)
        x[i*step:(i+1)*step]=fade(np.fft.irfft(np.fft.rfft(part)*gain,len(part)),.008,.022)*(1 if i%3 else .8)
    x/=np.abs(x).max();return np.tanh(2.6*x)
squelch=lambda n:fade(noise(n,900,4200),.002,.02)
write('radioCall',mix(.66,(0,.8,ring(.03,[2400,3900],160)),(.015,.45,squelch(.05)),(.06,.95,radio_voice(.40,138,[(700,1250),(450,2000),(720,1300),(520,1900),(480,950),(560,1750),(430,900)])),
    (.06,.10,noise(.42,900,3600)),(.475,.5,squelch(.06)),(.53,.55,fade(np.sin(2*np.pi*1180*seconds(.09)),.004,.02))))

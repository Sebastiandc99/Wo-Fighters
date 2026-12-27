"""Build every electric sound of the 3D edition from real recordings of
lightning and high-voltage arcs (scripts/rayos, all CC0: see CREDITOS.md).
Usage: python scripts/build-lightning-audio.py
A microphone far enough to survive a strike loses the treble of the crack, so
each strike gets it back from a recorded arc that follows its own envelope.
"""
from pathlib import Path
import subprocess
import numpy as np
ROOT=Path(__file__).resolve().parents[1]
RATE=44100

def load(path):
    raw=subprocess.check_output(['ffmpeg','-v','error','-i',str(path),'-ac','1','-ar',str(RATE),'-f','f32le','-'])
    x=np.frombuffer(raw,dtype='<f4').astype(float);return x/np.abs(x).max()
def seconds(length):return np.arange(int(length*RATE))/RATE
def fade(x,rise,fall):
    x=x.copy();a,b=min(len(x),int(rise*RATE)),min(len(x),int(fall*RATE))
    if a:x[:a]*=np.linspace(0,1,a)
    if b:x[-b:]*=np.linspace(1,0,b)
    return x
def cut(x,start,length,speed=1):
    x=x[int(start*RATE):];x=np.interp(np.arange(0,len(x)-1,speed),np.arange(len(x)),x)[:int(length*RATE)]
    return x/np.abs(x).max()
def tone(x,low=0,high=0,cut_low=30):
    """Shelves in dB below 160 Hz and above 1.4 kHz."""
    f=np.fft.rfftfreq(len(x),1/RATE)
    gain=10**(low/20/(1+(f/160)**2))*10**(high/20*(f/1400)**2/(1+(f/1400)**2))/np.sqrt(1+(cut_low/np.maximum(f,1))**4)
    y=np.fft.irfft(np.fft.rfft(x)*gain,len(x));return y/np.abs(y).max()
def envelope(x,release=.012):
    n=int(.0015*RATE);e=np.sqrt(np.convolve(x*x,np.ones(n)/n,'same'));k=np.exp(-1/(release*RATE));out=np.empty(len(e));v=0.
    for i,s in enumerate(e):v=s if s>v else v*k;out[i]=v
    return out/out.max()
def mix(length,*layers):
    out=np.zeros(int(length*RATE))
    for at,gain,x in layers:
        i=int(at*RATE);x=x[:max(0,len(out)-i)];out[i:i+len(x)]+=x*gain
    return out
def write(name,x,drive=1.7,tail=.12,version=1):
    x=np.tanh(x/np.abs(x).max()*drive);x=fade(x*.9/np.abs(x).max(),.0005,tail)
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(RATE),'-ac','1','-i','-','-codec:a','libmp3lame','-b:a','128k',str(ROOT/'assets'/f'wo-{name}-v{version}.mp3')],input=x.astype('<f4').tobytes(),check=True)
    print(f'{name}: {len(x)/RATE:.2f} s, RMS {20*np.log10(np.sqrt(np.mean(x*x))):.1f} dB')

def sub(length,start=95,end=32,decay=5):
    t=seconds(length);return np.sin(2*np.pi*np.cumsum(end+(start-end)*np.exp(-t*9))/RATE)*np.exp(-t*decay)

SRC={p.stem:load(p) for p in (Path(__file__).parent/'rayos').glob('*.mp3')}
arc=tone(SRC['arco'],high=2);sparks=tone(SRC['chispas'],high=3);zap=SRC['zap'];coil=SRC['tesla']
def quiet_whine(x):
    """The coil sings one shrill note; keep its crackle and drop the note."""
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/RATE);p=np.convolve(np.abs(X)**2,np.ones(200),'same');p[f<3000]=0;top=f[np.argmax(p)]
    y=np.fft.irfft(X*(1-.93*np.exp(-((f-top)/(top*.045))**2)),len(x));return y/np.abs(y).max()
coil=quiet_whine(coil)
def strike(name,length,start=0,speed=1,decay=1.2,snap=.9,offset=0):
    """One bolt: the recorded crack, its missing treble and a chest thump."""
    x=tone(cut(SRC[name],start,length,speed),low=2,high=15)
    e=envelope(x);t=seconds(length)[:len(x)];hiss=cut(arc,offset,min(length,3.0-offset))
    hiss=np.resize(hiss,len(x))*e**1.4
    first=np.exp(-t*160)*np.resize(cut(arc,offset+.3,.6),len(x))
    return fade((x*.9+hiss*snap*(.35+.65*np.exp(-t*4))+first*1.3)*np.exp(-t*decay)+sub(length,decay=max(5,decay*2.4))[:len(x)]*.55,.0005,.15)
def swell(x,points):return x*np.interp(np.linspace(0,1,len(x)),np.linspace(0,1,len(points)),points)

near=strike('cerca',2.4,.05,1.06,1.4);torn=strike('rasgado',2.4,.0,1.12,1.3,offset=.6);wide=strike('tormenta',2.3,0,1.0,1.1,offset=1.1)
# Ordinary powers: the coil loads while the arm goes out, then sizzles in flight.
write('voltaicBolt',mix(1.5,(0,.75,swell(cut(coil,.2,.24,1.25),[.1,1,.6])),(.17,.8,swell(cut(arc,.4,1.3),[1,.85,.7,.6,.45,.25,0])),(.17,.35,swell(cut(coil,1,1.3,1.1),[1,.8,.5,.2,0]))),1.5)
write('cableBolt',mix(1.5,(0,.7,swell(cut(sparks,2.15,.24),[.1,1,.7])),(.17,.9,swell(cut(sparks,.10,1.3,.94),[1,1,.8,.8,.6,.3,0])),(.17,.45,swell(cut(arc,1.7,1.3,.8),[1,.7,.5,.3,0]))),4.2)
# The discharge itself: Tren throws a dry close strike, Linares a torn one.
write('arcShot',mix(1.7,(0,1,near),(0,.5,cut(zap,0,.30,1.1)),(.13,.35,strike('cerca',.7,.30,1.2,5))),1.9,.45,version=2)
write('arcWhip',mix(1.7,(0,1,torn),(0,.45,cut(zap,.2,.35,.9)),(.16,.4,strike('rasgado',.7,.55,1.25,5))),1.9,.45)
# A body taking the current: the strike and the arc biting again and again.
bites=[(at,g,fade(cut(arc,.1+at,d),.001,.03)) for at,g,d in ((.05,.8,.13),(.23,.75,.09),(.36,.65,.15),(.57,.55,.08),(.70,.5,.13),(.90,.3,.12))]
write('arcBody',mix(1.4,(0,.85,strike('cerca',1.3,.0,1.22,2.6)),*bites,(.04,.3,swell(cut(coil,1.4,1.2,1.15),[1,.9,.7,.5,.2,0]))),1.8,.25,version=2)
write('boltHit',mix(1.0,(0,1,strike('tormenta',.95,.03,1.2,3.4)),(.02,.55,swell(cut(arc,2.2,.5),[1,.7,.3,0]))),1.8,.2)
# Valencia becomes the bolt: a snap when leaving, the rush, a snap on arrival.
write('boltDash',mix(.80,(0,.95,strike('cerca',.75,.03,1.35,5.5)),(.02,.75,swell(cut(zap,.05,.42,1.15),[1,.9,1,.5,0])),(.03,.5,swell(cut(arc,.9,.42,1.2),[.4,1,1,.6,0]))),1.8)
write('boltLand',mix(.60,(0,1,strike('rasgado',.55,.02,1.5,8)),(0,.5,swell(cut(arc,2.0,.22,1.1),[1,.5,0]))),1.7)
horn=load(Path(__file__).parent/'rayos'/'bocina.mp3')
write('altTren',mix(1.5,(0,.55,fade(horn,.01,.2)),(0,1,strike('cerca',1.4,.02,1.18,2.6)),(.04,.7,swell(cut(zap,0,.6,1.0),[1,1,1,.6,0])),(.05,.45,swell(cut(arc,1.2,.7,1.1),[.4,1,.9,.5,0]))),1.8,.3,version=2)
write('altLinares',mix(1.6,(0,1,strike('tormenta',1.5,.02,.92,2.0)),(.05,.7,swell(cut(sparks,.10,1.2),[1,.9,.8,.6,.4,0])),(0,.6,sub(.6,120,34,6)),(.30,.45,strike('rasgado',.8,.75,1.2,4))),1.9,.3,version=2)
# The storm of the supers: the coil grows and the strikes get closer together.
write('arcStorm',mix(2.6,(0,.8,swell(cut(coil,0,2.3,1.0),[.08,.2,.35,.5,.75,1,1])),(.2,.5,swell(cut(arc,.3,2.1),[0,.15,.3,.45,.7,1,.9])),
    *[(at,g,strike(n,.9,s,v,4)) for at,g,n,s,v in ((.32,.35,'rasgado',.1,1.0),(.82,.5,'cerca',.0,1.1),(1.22,.6,'tormenta',.0,1.1),(1.55,.75,'cerca',.35,1.2),(1.82,.9,'rasgado',.4,1.2),(2.02,.9,'cerca',.05,1.3))]),1.8,.15,version=2)
write('superThunder',mix(3.0,(0,1,strike('cerca',2.9,.03,.92,.75)),(.015,.9,strike('tormenta',2.4,.0,.90,.9)),(.09,.8,strike('rasgado',2.8,.0,.95,.8)),(0,.9,sub(1.4,110,28,3)),(.05,.5,swell(cut(arc,.2,1.4),[1,.8,.5,.3,.1,0]))),2.3,.7,version=2)
def show(length,charge,events):
    return mix(length,(0,.55,swell(cut(coil,0,min(2.4,charge)),[.1,.3,.5,.7,1,.6])),(charge*.4,.35,swell(cut(arc,.2,charge*.6),[0,.4,.7,1,.4])),*[(at,g,strike(n,min(2.2,length-at),s,v,d)) for at,g,n,s,v,d in events])
write('stormSuper',show(3.0,1.9,[(.65,.55,'rasgado',.05,1.1,3),(.95,.65,'cerca',.05,1.12,3),(1.25,.8,'tormenta',0,1.05,2.6),(1.95,1.25,'cerca',.03,.95,1.1),(1.96,.8,'rasgado',0,1,1.2)]),2.1,.4,version=2)
write('transformerSuper',show(3.3,2.0,[(.65,.5,'tormenta',0,1.1,3),(1.1,.6,'cerca',.3,1.15,3),(1.5,.75,'rasgado',.4,1.1,3),(2.05,1.25,'tormenta',0,.92,1.1),(2.06,.9,'cerca',.03,1,1.3),(2.65,.5,'rasgado',.9,1,2.5)]),2.1,.4,version=2)

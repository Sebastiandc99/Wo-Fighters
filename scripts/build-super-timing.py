"""Cut the sounds of the 100% powers to the quicker wind-up of the 3D edition.
Usage: python scripts/build-super-timing.py
Each power runs TEMPO times faster until it lands (arena/supers.js). Only that
part is shortened, keeping its pitch; from the impact on the sound is untouched.
"""
from pathlib import Path
import re,subprocess
import numpy as np
ROOT=Path(__file__).resolve().parents[1];RATE=44100
TEMPO={k:float(v) for k,v in re.findall(r"(\w+):([\d.]+)",re.search(r"const TEMPO=\{(.*?)\}",(ROOT/'arena/supers.js').read_text(encoding='utf8')).group(1))}
# kind: (sound, file of origin, second of the impact in it)
POWERS={'angel':('hookSuper','wo-hookSuper-v2.mp3',1.12),'primitivo':('containerSuper','wo-containerSuper-v2.mp3',1.12),
 'peluche':('concreteSuper','wo-concreteSuper-v2.mp3',1.90),'tren':('stormSuper','wo-stormSuper-v2.mp3',1.95),
 'linares':('transformerSuper','wo-transformerSuper-v2.mp3',2.05),'german':('safetySuper','wo-safetySuper-v1.wav',2.10),
 'matias':('lizardRain','wo-lizardRain-v1.mp3',3.30),'dario':('flightSuper','wo-flightSuper-v2.mp3',2.40),
 'fernando':('fireSuper','wo-fireSuper-v3.mp3',3.35)}
def read(*args):return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error',*args,'-ac','1','-ar',str(RATE),'-f','f32le','-']),'<f4').copy()
def fade(x,a,b):
    a,b=int(a*RATE),int(b*RATE);x=x.copy()
    if a:x[:a]*=np.linspace(0,1,a)
    if b:x[-b:]*=np.linspace(1,0,b)
    return x
def put(out,at,x):at=int(at*RATE);out[at:at+len(x)]+=x[:len(out)-at]
for kind,(name,source,impact) in POWERS.items():
    tempo=TEMPO[kind];path=str(ROOT/'assets'/source);whole=read('-i',path);cut=int(impact*RATE);land=impact/tempo
    out=np.zeros(int(land*RATE)+len(whole)-cut+RATE//50)
    if kind=='fernando':
        # New order of the scene: run, pour, can on the floor, lighter, flick.
        take=lambda a,b:whole[int(a*RATE):int(b*RATE)]
        for at,a,b in [(0,0,.20),(.24,.24,.40),(.42,.42,.58),(.60,.60,.76),(.78,.78,.92),(2.00,.24,.40),(2.16,.42,.58),(2.36,2.24,2.32),(2.42,2.32,2.42),(2.92,2.88,3.28)]:put(out,at/tempo,fade(take(a,b),.003,.02))
        put(out,1.16/tempo,fade(take(1.10,1.10+.72/tempo),.02,.10))
        t=np.arange(int(.32*RATE))/RATE;clank=(np.sin(2*np.pi*410*t)+.6*np.sin(2*np.pi*1130*t)+.4*np.sin(2*np.pi*190*t))*np.exp(-t*17)*.20
        put(out,2.14/tempo,clank);put(out,2.35/tempo,clank*.45)
    else:
        lead=read('-i',path,'-t',f'{impact:.3f}','-af',f'atempo={tempo}')[:int(land*RATE)+RATE//100];put(out,0,fade(lead,0,.012))
    put(out,land,fade(whole[cut:],.002 if kind!='fernando' else 0,.01))
    out*=min(1,.95/np.abs(out).max())
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(RATE),'-ac','1','-i','-','-codec:a','libmp3lame','-b:a','128k',str(ROOT/'assets'/f'wo-{name}-fast-v1.mp3')],input=out.astype('<f4').tobytes(),check=True)
    print(f'{name}: lands at {land:.2f} s, {len(out)/RATE:.2f} s')

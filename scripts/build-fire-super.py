"""Lay out the sound of Heraldo's 100% power for the 3D edition.
Usage: python scripts/build-fire-super.py
Its scene goes run, pour, can on the floor, lighter, flick: the same recording
as wo-fireSuper-v3.mp3 in that order. From the impact on it is untouched.
"""
from pathlib import Path
import subprocess
import numpy as np
ROOT=Path(__file__).resolve().parents[1];RATE=44100;IMPACT=3.35
def read(*args):return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error',*args,'-ac','1','-ar',str(RATE),'-f','f32le','-']),'<f4').copy()
def fade(x,a,b):
    a,b=int(a*RATE),int(b*RATE);x=x.copy()
    if a:x[:a]*=np.linspace(0,1,a)
    if b:x[-b:]*=np.linspace(1,0,b)
    return x
def put(out,at,x):at=int(at*RATE);out[at:at+len(x)]+=x[:len(out)-at]
whole=read('-i',str(ROOT/'assets/wo-fireSuper-v3.mp3'))
take=lambda a,b:whole[int(a*RATE):int(b*RATE)]
out=np.zeros(len(whole)+RATE//50)
for at,a,b in [(0,0,.20),(.24,.24,.40),(.42,.42,.58),(.60,.60,.76),(.78,.78,.92),(2.00,.24,.40),(2.16,.42,.58),(2.36,2.24,2.32),(2.42,2.32,2.42),(2.92,2.88,3.28)]:put(out,at,fade(take(a,b),.003,.02))
put(out,1.16,fade(take(1.10,1.82),.02,.10))
t=np.arange(int(.32*RATE))/RATE;clank=(np.sin(2*np.pi*410*t)+.6*np.sin(2*np.pi*1130*t)+.4*np.sin(2*np.pi*190*t))*np.exp(-t*17)*.20
put(out,2.14,clank);put(out,2.35,clank*.45)
put(out,IMPACT,fade(take(IMPACT,len(whole)/RATE),0,.01))
out*=min(1,.95/np.abs(out).max())
subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(RATE),'-ac','1','-i','-','-codec:a','libmp3lame','-b:a','128k',str(ROOT/'assets/wo-fireSuper-v4.mp3')],input=out.astype('<f4').tobytes(),check=True)

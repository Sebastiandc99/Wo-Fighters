"""Shared helpers to layer real recordings into game sounds (no oscillators).
The clips live in scripts/grabaciones; CREDITOS.md there lists every source.
"""
from pathlib import Path
import subprocess
import numpy as np
ROOT=Path(__file__).resolve().parents[1]
CLIPS={p.stem:p for p in (Path(__file__).parent/'grabaciones').iterdir() if p.suffix in ('.mp3','.ogg','.wav','.flac')}
CLIPS['gong']=Path(__file__).parent/'voz'/'gong.mp3'
RATE=44100
_loaded={}

def load(name):
    if name not in _loaded:
        raw=subprocess.check_output(['ffmpeg','-v','error','-i',str(CLIPS[name]),'-ac','1','-ar',str(RATE),'-f','f32le','-'])
        x=np.frombuffer(raw,dtype='<f4').astype(float);_loaded[name]=x/np.abs(x).max()
    return _loaded[name]
def cut(name,start=0,length=9,speed=1,rise=.002,fall=.05,low=0,high=0):
    """A slice of a clip, slower and deeper when speed is under 1."""
    x=load(name)[int(start*RATE):];x=np.interp(np.arange(0,len(x)-1,speed),np.arange(len(x)),x)[:int(length*RATE)]
    a,b=min(len(x),int(rise*RATE)),min(len(x),int(fall*RATE));x[:a]*=np.linspace(0,1,a);x[-b:]*=np.linspace(1,0,b)
    return band(x,low,high) if low or high else x/np.abs(x).max()
def band(x,low=0,high=0):
    f=np.fft.rfftfreq(len(x),1/RATE);gain=np.ones(len(f))
    if low:gain/=np.sqrt(1+(low/np.maximum(f,1))**4)
    if high:gain/=np.sqrt(1+(f/high)**4)
    x=np.fft.irfft(np.fft.rfft(x)*gain,len(x));return x/np.abs(x).max()
def shape(x,*points):
    """Follow a volume curve given as (second, gain) pairs."""
    return x*np.interp(np.arange(len(x))/RATE,*zip(*points))
def mix(length,*layers):
    out=np.zeros(int(length*RATE))
    for at,gain,x in layers:
        i=int(at*RATE);x=x[:max(0,len(out)-i)];out[i:i+len(x)]+=x*gain
    return out
def save(name,x,drive=.9,tail=.1,low=45):
    """Below 45 Hz a phone only distorts; the limiter just rounds the peaks."""
    x=band(x,low);x=np.tanh(x*drive);n=int(tail*RATE);x[-n:]*=np.linspace(1,0,n);x*=.9/np.abs(x).max()
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(RATE),'-ac','1','-i','-','-codec:a','libmp3lame','-b:a','128k',str(ROOT/'assets'/f'wo-{name}.mp3')],input=x.astype('<f4').tobytes(),check=True)
    e=np.sqrt(np.convolve(x*x,np.ones(3528)/3528,'same')).max();print(f'{name}: {len(x)/RATE:.2f} s, {20*np.log10(e):.1f} dB')

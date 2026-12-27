"""Build the three body falls of the 3D edition from real recordings of people
hitting the ground (scripts/caidas, all CC0: see CREDITOS.md).
Usage: python scripts/build-fall-audio.py
Every take is the same fall, body first and limbs a moment later, at another
pitch and pace. A heavier recording adds only its lows under the first contact.
"""
from pathlib import Path
import subprocess
import wave
import numpy as np
ROOT=Path(__file__).resolve().parents[1]
RATE=44100
LENGTH=.78

def load(name):
    raw=subprocess.check_output(['ffmpeg','-v','error','-i',str(ROOT/'scripts/caidas'/(name+'.mp3')),'-ac','1','-ar',str(RATE),'-f','f32le','-'])
    x=np.frombuffer(raw,dtype='<f4').astype(float);return x/np.abs(x).max()
def cut(x,start,length,speed=1,rise=.002,fall=.08):
    """A slice, slower (deeper) when speed is under 1, that starts at its contact."""
    x=x[int(start*RATE):];x=np.interp(np.arange(0,len(x)-1,speed),np.arange(len(x)),x)[:int(length*RATE)]
    a,b=int(rise*RATE),min(len(x),int(fall*RATE));x[:a]*=np.linspace(0,1,a);x[-b:]*=np.linspace(1,0,b)
    return x/np.abs(x).max()
def band(x,low=0,high=0):
    f=np.fft.rfftfreq(len(x),1/RATE);gain=np.ones(len(f))
    if low:gain/=np.sqrt(1+(low/np.maximum(f,1))**4)
    if high:gain/=np.sqrt(1+(f/high)**4)
    x=np.fft.irfft(np.fft.rfft(x)*gain,len(x));return x/np.abs(x).max()
def build(name,*layers):
    out=np.zeros(int(LENGTH*RATE))
    for at,gain,x in layers:
        i=int(at*RATE);x=x[:len(out)-i];out[i:i+len(x)]+=x*gain
    # Below 45 Hz a phone or a laptop only distorts; the limiter just rounds the peaks.
    out=band(out,45);out=np.tanh(out/np.abs(out).max()*.7)
    n=int(.1*RATE);out[-n:]*=np.linspace(1,0,n);out*=.9/np.abs(out).max()
    with wave.open(str(ROOT/'assets'/f'wo-{name}.wav'),'wb') as audio:
        audio.setnchannels(1);audio.setsampwidth(2);audio.setframerate(RATE)
        audio.writeframes((out*32767).astype('<i2').tobytes())

pesado,cuerpo=load('pesado'),load('cuerpo')
def body(speed,length=.6):return cut(cuerpo,.006,length,speed)
def limbs(speed):return cut(cuerpo,.295,.3,speed)
def weight(speed):return band(cut(pesado,.02,.5,speed),high=190)
build('bodyDrop-a-v1',(0,1,body(.94)),(0,.3,weight(.94)))
build('bodyDrop-b-v1',(0,1,body(1)),(0,.3,weight(1)))
build('bodyDrop-c-v1',(0,1,body(.94,.27)),(0,.3,weight(.94)),(.2,.5,limbs(.88)),(.42,.22,cut(pesado,.32,.25)))

"""Build the announcer's «Terminalo» and the gong of the versus card.
Usage: python scripts/build-announcer-audio.py
Sources and licences: scripts/voz/CREDITOS.md. Helpers: build-lightning-audio.py.
"""
from pathlib import Path
import numpy as np
exec((Path(__file__).with_name('build-lightning-audio.py')).read_text(encoding='utf8').split("SRC={")[0],globals())
VOICE=Path(__file__).parent/'voz';rng=np.random.default_rng(5)

def hall(x,length,seconds_decay,low,high):
    """Large dark room: a decaying noise tail convolved with the voice."""
    n=int(length*RATE);t=np.arange(n)/RATE;tail=rng.standard_normal(n)*np.exp(-t*6.9/seconds_decay);tail[:int(.018*RATE)]=0
    f=np.fft.rfftfreq(n,1/RATE);tail=np.fft.irfft(np.fft.rfft(tail)/np.sqrt(1+(low/np.maximum(f,1))**4)/np.sqrt(1+(f/high)**4),n)
    size=len(x)+n;y=np.fft.irfft(np.fft.rfft(x,size)*np.fft.rfft(tail,size),size);return y/np.abs(y).max()
# The word stays as it was spoken: no change of pitch, no doubling and no
# distortion. Only a little clarity and the short echo of a real room.
dry=load(VOICE/'terminalo.mp3');first=int(np.argmax(np.abs(dry)>.03));dry=tone(dry[max(0,first-int(.04*RATE)):],low=-1,high=5,cut_low=65)
dry=dry/np.abs(dry).max()
write('terminalo',mix(1.7,(0,1,dry),(0,.09,hall(dry,.9,.55,250,5000))),.5,.35,2)

gong=load(VOICE/'gong.mp3');close=load(VOICE/'gong-cerca.mp3')
first=int(np.argmax(np.abs(gong)>.2)-.004*RATE)
write('versusGong',mix(4.4,(0,1,tone(gong[max(0,first):],low=5,high=4)),(0,.45,cut(close,.0,3,.72)*np.exp(-seconds(3)[:len(cut(close,.0,3,.72))]*1.2)),(0,.8,sub(1.6,120,52,3.2))),1.7,1.4)

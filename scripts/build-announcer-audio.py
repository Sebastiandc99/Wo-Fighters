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
def level(x,amount=.4):
    """Even out the syllables so the whole word is shouted, not only its start."""
    e=envelope(x,.09);return x/(e+.05)**amount
dry=load(VOICE/'terminalo.mp3');dry=dry[int(.10*RATE):]
word=lambda speed:tone(level(cut(dry,0,3,speed)),low=2,high=10,cut_low=70)
main=np.tanh(word(.90)*1.3);under=np.tanh(word(.80)*1.3)
voice=mix(3.0,(0,1,main),(.012,.2,under))
write('terminalo',mix(3.0,(0,1,voice/np.abs(voice).max()),(0,.2,hall(voice,1.6,1.4,200,5200))),1.4,.5)

gong=load(VOICE/'gong.mp3');close=load(VOICE/'gong-cerca.mp3')
first=int(np.argmax(np.abs(gong)>.2)-.004*RATE)
write('versusGong',mix(4.4,(0,1,tone(gong[max(0,first):],low=5,high=4)),(0,.45,cut(close,.0,3,.72)*np.exp(-seconds(3)[:len(cut(close,.0,3,.72))]*1.2)),(0,.8,sub(1.6,120,52,3.2))),1.7,1.4)

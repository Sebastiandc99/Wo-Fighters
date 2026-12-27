"""Build the gong of the versus card.
Usage: python scripts/build-announcer-audio.py
Sources and licences: scripts/voz/CREDITOS.md. Helpers: build-lightning-audio.py.
"""
from pathlib import Path
import numpy as np
exec((Path(__file__).with_name('build-lightning-audio.py')).read_text(encoding='utf8').split("SRC={")[0],globals())
VOICE=Path(__file__).parent/'voz'

gong=load(VOICE/'gong.mp3');close=load(VOICE/'gong-cerca.mp3')
first=int(np.argmax(np.abs(gong)>.2)-.004*RATE)
write('versusGong',mix(4.4,(0,1,tone(gong[max(0,first):],low=5,high=4)),(0,.45,cut(close,.0,3,.72)*np.exp(-seconds(3)[:len(cut(close,.0,3,.72))]*1.2)),(0,.8,sub(1.6,120,52,3.2))),1.7,1.4)

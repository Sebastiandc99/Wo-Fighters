"""Music of the fatalities and short finishers of the 3D edition: «Persecución».
An original piece played by the recorded instruments of MuseScore_General (see
scripts/grabaciones/CREDITOS.md). The bed starts with the deciding blow, runs
through «¡TERMINALO!» and the scene, and the ending falls with the title. It is
24 s long: 9.1 to choose, half a second of lead and the longest scene.
Needs: pip install mido numpy · apt install fluidsynth musescore-general-soundfont ffmpeg
Usage: python scripts/build-fatality-music.py
"""
from pathlib import Path
import subprocess,tempfile
import mido
import numpy as np
FONT='/usr/share/sounds/sf3/MuseScore_General_Full.sf3';ROOT=Path(__file__).resolve().parents[1];RATE=44100
BASS,STRINGS,TREMOLO,PIANO,BELLS,TIMPANI,TROMBONE=43,48,44,0,14,47,57
def key(n):
    """'Eb3' -> number of the MIDI note."""
    v={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}[n[0]];i=1
    while n[i] in '#b':v+=1 if n[i]=='#' else -1;i+=1
    return v+12*(int(n[i:])+1)
class Score:
    def __init__(self):self.events=[];self.parts=[]
    def part(self,program,volume=100,pan=64):
        c=len(self.parts);self.parts.append((program,volume,pan));assert c<9 # channel 9 is the percussion
        def play(at,notes,length,force=90):
            for n in notes.split() if isinstance(notes,str) else notes:
                n=key(n) if isinstance(n,str) else n;self.events+=[(at,1,c,n,force),(at+length,0,c,n,0)]
        return play
    def crash(self,at,force):self.events+=[(at,1,9,49,force),(at+.5,0,9,49,0)]
    def render(self,seconds):
        song=mido.MidiFile(ticks_per_beat=1000);t=mido.MidiTrack();song.tracks.append(t);t.append(mido.MetaMessage('set_tempo',tempo=1000000));now=0
        for c,(program,volume,pan) in enumerate(self.parts):
            t.append(mido.Message('program_change',channel=c,program=program))
            for control,value in ((7,volume),(10,pan),(91,90)):t.append(mido.Message('control_change',channel=c,control=control,value=value))
        for at,on,c,n,force in sorted(self.events,key=lambda e:(round(e[0]*1000),e[1])):
            at=round(at*1000);t.append(mido.Message('note_on' if on else 'note_off',channel=c,note=n,velocity=force,time=at-now));now=at
        with tempfile.TemporaryDirectory() as d:
            song.save(f'{d}/x.mid');subprocess.run(['fluidsynth','-ni','-g','.45','-r',str(RATE),'-o','synth.reverb.room-size=0.85','-o','synth.reverb.damp=0.35','-o','synth.reverb.level=0.75','-o','synth.reverb.width=60','-T','raw','-O','s16','-F',f'{d}/x.raw',FONT,f'{d}/x.mid'],check=True,capture_output=True)
            x=np.fromfile(f'{d}/x.raw','<i2').reshape(-1,2)/32768
        n=int(seconds*RATE);return np.vstack([x,np.zeros((max(0,n-len(x)),2))])[:n]
BARS=14;SHOUT=1.45 # when «¡TERMINALO!» is heard (SLAM in arena/fatality.js)
def bed():
    # Low strings that never let go, a cluster that climbs by semitones, and a bell.
    s=Score();strings=s.part(STRINGS,118,72);bass=s.part(BASS,118,60);mid=s.part(TREMOLO,96,48);high=s.part(TREMOLO,80,86);bell=s.part(BELLS,85,30);piano=s.part(PIANO,100,64);bone=s.part(TROMBONE,86,74);q=.215
    figure=['D3','D3','Eb3','D3','D3','Ab3','G3','Eb3']
    for i in range(8*BARS):
        bar,at=i//8,.05+i*q;n=key(figure[i%8])-(bar%4>1);strings(at,[n,n-12],q*.7,112 if i%4==0 else 84)
        if i%8==0:low='C#1 C#2' if bar%4>1 else 'D1 D2';bass(at,low,q*7.5,110);piano(at,low,q*8,100);bell(at,['D4','Ab3'][bar%2],3,95)
        if i%16==12:bone(at,'Ab2 D3',q*4,92)
    for bar in range(BARS): # two climbs of seven bars; the second starts higher and louder
        j,at=bar%7,.05+bar*8*q;up=j+3*(bar//7);force=j+2*(bar//7)
        mid(at,[key('D5')+up,key('Eb5')+up,key('Ab4')+up],8*q,min(118,60+force*9));high(at,[key('A5')+up,key('Bb5')+up],8*q,min(108,40+force*10))
    return s.render(BARS*8*q+.4)
def hush(x):
    """Steps back while the voice shouts the order."""
    t=np.arange(len(x))/RATE;return x*np.interp(t,[SHOUT-.15,SHOUT,SHOUT+1.1,SHOUT+1.6],[1,.45,.45,1])[:,None]
def ending():
    s=Score();s.part(STRINGS,124)(0,'D2 D3 Eb4 A4 Ab5',.9,124);s.part(TREMOLO,110)(0,'D5 Eb5 E5 Ab5',2.4,96);s.part(PIANO,120)(0,'D1 Eb1 D2 A1',4,122)
    s.part(TIMPANI,120)(0,'D2',2,120);s.part(TROMBONE,110)(0,'D2 Ab2 D3',1.6,112);s.part(BELLS,100)(0,'D4 Ab3',4,110);s.crash(0,90);return s.render(4.2)
def clear(x):
    """Less boom, so that a phone speaker can tell the notes apart."""
    f=np.maximum(np.fft.rfftfreq(len(x),1/RATE),1);gain=(.42+.58/(1+(170/f)**2.5))/np.sqrt(1+(50/f)**4);return np.fft.irfft(np.fft.rfft(x,axis=0)*gain[:,None],len(x),axis=0)
def save(name,x,tail):
    n=int(tail*RATE);x=np.tanh(x/.8)*.8;x[-n:]*=np.linspace(1,0,n)[:,None];subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(RATE),'-ac','2','-i','-','-b:a','160k',str(ROOT/'assets'/f'wo-{name}.mp3')],input=x.astype('<f4').tobytes(),check=True)
    print(name,f'{len(x)/RATE:.1f} s, {20*np.log10(np.sqrt((x[:2*RATE]**2).mean())):.1f} dB, peak {np.abs(x).max():.2f}')
a,b=clear(bed()),clear(ending());k=.165/np.sqrt((a[:int(8.2*RATE)]**2).mean())
save('fatalBed-v2',hush(a*k),.4);save('fatalEnd-v1',b*k*.9,1.4)

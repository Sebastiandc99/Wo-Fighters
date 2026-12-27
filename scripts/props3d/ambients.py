"""The two other lights of every arena, made from its own picture.
Usage: python masks.py <folder> && python ambients.py <folder>
Writes arena/stage{0,1,2}{b,c}.webp. Coordinates are those of the screen."""
import sys
from pathlib import Path
import cv2,numpy as np
from PIL import Image
ROOT=Path(__file__).resolve().parents[2]/'arena';MASK=Path(sys.argv[1]);only=sys.argv[2:]
F=np.float32
class Stage:
    def __init__(self,i):
        im=np.asarray(Image.open(ROOT/f'stage{i}.webp').convert('RGB'));H,W=im.shape[:2];s=max(1120/W,550/H);ox,oy=(W-1120/s)/2,(H-550/s)*.6
        self.i,self.im,self.H,self.W,self.k=i,im.astype(F)/255,H,W,1/s
        yy,xx=np.mgrid[0:H,0:W].astype(F);self.x=(xx-ox)*s-80;self.y=(yy-oy)*s-5;self.to=lambda x,y:((x+80)/s+ox,(y+5)/s+oy)
        self.sky=(cv2.imread(str(MASK/f'sky{i}.png'),0).astype(F)/255)[...,None];self.lum=(self.im@np.array([.2126,.7152,.0722],F))[...,None]
    def inside(self,*polygons,soft=1.2):
        m=np.zeros((self.H,self.W),np.uint8)
        for p in polygons:cv2.fillPoly(m,[np.array([self.to(*q) for q in p],np.int32)],255)
        return (cv2.GaussianBlur(m,(0,0),soft).astype(F)/255)[...,None]
    def pool(self,x,y,rx,ry=None,power=2.):
        d=((self.x-x)/rx)**2+((self.y-y)/(ry or rx))**2;return (1/(1+d*power)**2)[...,None]
    def glow(self,a,r):
        h,w=a.shape[:2];q=cv2.GaussianBlur(cv2.resize(a,(w//4,h//4),interpolation=cv2.INTER_AREA),(0,0),r*self.k/4);return cv2.resize(q,(w,h)).reshape(h,w,-1)
    def save(self,a,letter,quality=84):
        rng=np.random.default_rng(5);a=a+rng.normal(0,.006,(self.H,self.W,1)).astype(F) # keeps the gradients from banding
        f=ROOT/f'stage{self.i}{letter}.webp';Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(f,quality=quality,method=6);print(f.name,round(f.stat().st_size/1024),'KB')
def ramp(v,*stops):
    p=[s[0] for s in stops];return np.stack([np.interp(v,p,[s[1][c] for s in stops]) for c in range(3)],-1).astype(F)
def smooth(a,b,v):t=np.clip((v-a)/(b-a),0,1);return t*t*(3-2*t)
def cloudy(W,H,scale,stretch=1,seed=1,octaves=6):
    rng=np.random.default_rng(seed);out=np.zeros((H,W),F);amp=total=1.
    for o in range(octaves):
        n=max(2,int(H/scale*2**o)),max(2,int(W/scale/stretch*2**o));out+=amp*cv2.resize(rng.random(n).astype(F),(W,H),interpolation=cv2.INTER_CUBIC);total+=amp;amp*=.52
    out-=out.min();return out/out.max()
def starfield(s,count,seed,way=None):
    """Stars of several sizes and, when asked, the Milky Way along a line (x0,y0)-(x1,y1)."""
    rng=np.random.default_rng(seed);sky=np.zeros((s.H,s.W,3),F);x0,y0=0,0
    band=None
    if way:
        (ax,ay),(bx,by),width=way;L=np.hypot(bx-ax,by-ay);d=((s.x-ax)*(by-ay)-(s.y-ay)*(bx-ax))/L;n=cloudy(s.W,s.H,90,1,seed);f=cloudy(s.W,s.H,26,1,seed+1)
        band=np.exp(-(d/width)**2)*(.35+.9*n);rift=smooth(.48,.70,f*.6+n*.4)*np.exp(-((d+4)/(width*.34))**2);core=np.exp(-(d/(width*.45))**2)*n
        sky+=band[...,None]*np.array([.20,.24,.40],F)+core[...,None]*np.array([.30,.22,.20],F);sky*=(1-.72*rift[...,None])
        dust=rng.random((s.H,s.W)).astype(F);sky+=(cv2.GaussianBlur((dust>.972).astype(F),(0,0),.55)*band*1.1)[...,None]
    pts=np.zeros((s.H,s.W,3),F)
    for _ in range(count):
        x,y=rng.integers(1,s.W-1),rng.integers(1,int(s.H*.55));b=rng.random()**3.2;tone=np.array([[1,.86,.70],[1,1,1],[.72,.84,1]][rng.integers(3)],F);pts[y,x]+=tone*(.35+1.1*b)
        if b>.55:
            for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):pts[y+dy,x+dx]+=tone*b*.5
    return sky+cv2.GaussianBlur(pts,(0,0),.62)*1.5
def disc(s,x,y,r):
    d=np.hypot(s.x-x,s.y-y);return smooth(r+.8,r-.8,d)[...,None],d[...,None]
def cut(s,base,add):return base*(1-s.sky)+add*s.sky
want=lambda n:not only or n in only
# --- Generators -------------------------------------------------------------
SHED=[(402,131),(480,103),(486,95),(556,86),(612,102),(612,110),(602,114),(602,330),(402,318)];GENSET=[(606,250),(606,185),(614,168),(640,163),(676,163),(700,178),(838,172),(850,158),(884,170),(944,178),(944,335),(842,350),(690,344),(606,330)]
PANELS=[(434,322),(528,232),(780,229),(700,380),(665,346)];STACK=[(990,-5),(1040,-5),(1040,345),(955,345),(955,232),(992,228),(990,92)];MAST=[(384,-5),(424,0),(420,56),(402,62),(402,250),(386,250)];ANT=[(473,-5),(483,-5),(483,110),(473,110)]
def front(s):return s.inside(SHED,GENSET,PANELS,STACK,MAST,ANT)
if want('0b'):
    s=Stage(0);f=front(s);t=np.clip(s.y,0,540);dust=cloudy(s.W,s.H,150,2.6,3);fine=cloudy(s.W,s.H,34,5,4)
    sky=ramp(t,(0,(.47,.36,.27)),(70,(.63,.47,.32)),(135,(.83,.62,.40)),(200,(.90,.70,.47)))*(.84+.22*dust+.12*fine)[...,None]+(s.lum-.45)*.10
    a=cut(s,s.im,sky);sel=f*smooth(.02,.12,s.im[...,2]-s.im[...,0])[...,None]*(1-s.inside(PANELS))*(1-s.sky)*(t<235)[...,None]*(1-s.inside([(620,100),(990,90),(990,190),(950,170),(620,160)]));a=a+(s.lum*np.array([1.0,.90,.76],F)-a)*sel;grey=(a@np.array([.3,.59,.11],F))[...,None];a=a+(grey-a)*.30*(1-s.sky)
    a=a*np.array([1.0,.86,.70],F)*.94+np.array([.035,.022,.008],F)
    # Dust hides what is far: mountains, plain, and only a little of what stands close.
    far=(1-s.sky[...,0])*(1-f[...,0]);depth=np.where(t<196,.66,np.interp(t,[196,320,360,540],[.60,.30,.16,.04]))*far+(f[...,0]*np.interp(t,[80,340],[.14,.10]))
    depth=np.clip(depth*(.72+.5*dust+.18*fine),0,.86)*(1-s.sky[...,0]);tone=ramp(t,(60,(.80,.60,.39)),(200,(.87,.67,.45)),(420,(.72,.50,.31)))
    a=a+(tone-a)*depth[...,None];s.save(a,'b',82)
if want('0c'):
    s=Stage(0);f=front(s);t=np.clip(s.y,-5,540);sky=ramp(t,(-5,(.012,.020,.060)),(70,(.030,.050,.130)),(140,(.085,.120,.235)),(200,(.12,.15,.26)))+starfield(s,900,8,((-80,150),(560,-90),70))*np.interp(t,[0,120,150],[1,.75,.2])[...,None]
    m,d=disc(s,716,104,10.5);craters=cloudy(s.W,s.H,18,1,9)[...,None];sky=sky*(1-m)+m*np.array([.98,.95,.86],F)*(.76+.34*craters)+np.exp(-(d/36)**2)*np.array([.30,.32,.36],F)*.55+np.exp(-(d/130)**2)*np.array([.10,.13,.20],F)
    veil=smooth(.52,.80,s.lum)*np.interp(t,[0,150],[.5,1])[...,None];sky=sky*(1-.35*veil)+veil*np.array([.075,.090,.150],F) # the clouds, barely lit by the moon
    lit=s.im*1.05;land=(s.lum*.45+s.im*.55)**1.18*np.array([.17,.235,.41],F)*1.02
    far=(1-f)*(t[...,None]<205);land=land*(1-.34*far)+far*np.array([.030,.042,.085],F)*.8
    warm=np.array([1.12,.88,.56],F);white=np.array([.95,1.0,1.02],F);wall=s.inside(SHED)
    light=s.pool(330,330,210,120,1.6)*.86*white+s.pool(549,128,70,92,1.1)*1.05*warm*np.clip(wall+.25,0,1)+s.pool(590,300,150,70,1.5)*.55*warm
    light+=s.pool(800,300,170,120,1.4)*.50*warm+s.pool(470,440,470,95,1.0)*.62*np.array([1.0,.93,.80],F)*(t[...,None]>330)
    behind=(1-f)*(t[...,None]<196);a=land+lit*light*(1-behind*.96);a=cut(s,a,sky)
    s.save(a+s.glow(np.clip(a-.75,0,1),10)*.5,'c',84)
# --- Process plant ------------------------------------------------------------
def warmth(s):return smooth(.16,.46,(s.im[...,0]-s.im[...,2]))[...,None]*smooth(.42,.80,s.im.max(-1))[...,None]
if want('1b'):
    s=Stage(1);t=np.clip(s.y,-5,540);c=smooth(.36,.86,s.im[...,0]*.7+s.im[...,1]*.5)[...,None];sky=ramp(t,(-5,(.31,.51,.77)),(90,(.48,.66,.85)),(170,(.70,.82,.90)));sky=sky+(np.array([.97,.97,.95],F)*(.80+.22*s.lum)-sky)*c*.86
    w=warmth(s);a=s.im+(s.lum*1.05-s.im)*np.clip(.36+.30*w,0,.7);a=np.clip(a,0,1)**.86*np.array([1.02,1.06,1.14],F)*1.13
    yellow=smooth(.10,.30,s.im[...,1]-s.im[...,2])[...,None]*smooth(.0,.2,s.im[...,0]-s.im[...,2])[...,None]*(1-w*.8);a=a+(s.im*np.array([1.16,1.18,.80],F)-a)*yellow*.55 # the railings keep their paint
    hills=(1-s.sky)*s.inside([(205,130),(300,70),(430,70),(556,120),(556,205),(385,205),(330,166),(262,175),(250,150)]);a=a+(np.array([.62,.74,.88],F)-a)*hills*.30
    floor=smooth(352,372,t)[...,None];a=a*(1-floor)+floor*(a*.80+ramp(t,(360,(.16,.19,.22)),(540,(.03,.04,.05)))*.8);s.save(cut(s,a,sky),'b',84)
if want('1c'):
    s=Stage(1);t=np.clip(s.y,-5,540);n=cloudy(s.W,s.H,210,1.7,12)[...,None];n2=cloudy(s.W,s.H,70,1.8,13)[...,None];sky=ramp(t,(-5,(.030,.038,.066)),(110,(.070,.082,.125)),(180,(.105,.115,.150)))*(.45+1.0*n+.35*n2)+np.exp(-((s.x-925)/170)**2-((s.y-88)/80)**2)[...,None]*np.array([.42,.19,.05],F)*(.4+.8*n)
    w=warmth(s)*(1-s.inside([(205,130),(300,70),(430,70),(556,120),(556,175),(385,205),(330,166),(262,160),(250,150)],soft=3)*(1-s.pool(248,168,26,26,1.2))*(1-s.pool(485,176,30,26,1.2)));land=(s.lum*.6+s.im*.4)**1.25*np.array([.21,.27,.42],F);keep=s.im**1.12*np.array([1.10,.92,.70],F)
    near=np.zeros((s.H,s.W,1),F)
    for x,y in ((25,20),(28,53),(218,220),(248,168),(320,223),(424,205),(471,222),(485,173),(701,221),(810,218),(767,120),(898,127),(150,255),(555,130),(573,130),(585,185),(648,315),(1028,256),(915,285),(78,175),(100,178)):near=np.maximum(near,s.pool(x,y,48,48,1.1))
    flare=s.pool(925,110,200,150,1.0)*.50*np.array([1.2,.72,.36],F);a=land+keep*np.clip(w*.95+near*.62,0,1)+s.im*flare
    floor=smooth(352,372,t)[...,None];wet=s.lum**1.4*np.array([.20,.25,.36],F)+s.im*np.array([1.15,.80,.45],F)*smooth(.05,.34,s.im[...,0]-s.im[...,2])[...,None]*.95+s.im*s.pool(470,440,430,90,1.1)*.34;a=a*(1-floor)+wet*floor
    a=cut(s,a,sky);s.save(a+s.glow(a*w,9)*.75,'c',84)
# --- Brine ponds ----------------------------------------------------------------
if want('2b'):
    s=Stage(2);t=np.clip(s.y,-5,540);c=smooth(.34,.76,s.im[...,1]*.9+s.im[...,0]*.25)[...,None];sky=ramp(t,(-5,(.30,.52,.80)),(70,(.52,.70,.87)),(130,(.86,.86,.80)),(170,(.99,.86,.66)));sky=sky+(np.array([1.0,.93,.86],F)-sky)*c*.52
    rose=smooth(.08,.40,s.im[...,0]-s.im[...,1])[...,None];a=s.im+(s.lum-s.im)*(.20+.28*rose);a=np.clip(a,0,1)**.84*np.array([1.06,1.05,1.02],F)*1.14
    water=smooth(.05,.22,np.minimum(s.im[...,1],s.im[...,2])-s.im[...,0])[...,None]*smooth(246,252,t)[...,None]*smooth(352,344,t)[...,None];a=a*(1-water)+water*(s.im**.88*np.array([.86,1.16,1.12],F)+.04)
    hills=(1-s.sky)*smooth(236,215,t)[...,None];a=a+(ramp(t,(20,(.60,.72,.88)),(230,(.90,.86,.80)))-a)*hills*np.interp(t,[20,232],[.20,.52])[...,None]
    sun=np.exp(-((s.x-270)/210)**2-((s.y-140)/60)**2)[...,None];a=cut(s,a,sky);a=a+sun*np.array([.34,.24,.10],F)*(.35+.65*s.sky)
    floor=smooth(350,366,t)[...,None];a=a*(1-floor)+floor*(a*np.array([.92,.90,.88],F)*.94);s.save(a,'b',84)
if want('2c'):
    s=Stage(2);t=np.clip(s.y,-5,540);way=((150,215),(760,-120),78);stars=starfield(s,1500,21,way);sky=ramp(t,(-5,(.012,.018,.055)),(90,(.034,.050,.125)),(165,(.150,.155,.270)))+stars*np.interp(t,[0,110,165],[1.05,.95,.4])[...,None]
    land=(s.lum*.65+s.im*.35)**1.22*np.array([.185,.245,.43],F);hills=(1-s.sky)*smooth(236,215,t)[...,None];land=land*(1-hills*.30)+hills*np.array([.026,.034,.074],F)
    water=smooth(.05,.22,np.minimum(s.im[...,1],s.im[...,2])-s.im[...,0])[...,None]*smooth(246,252,t)[...,None]*smooth(352,344,t)[...,None]
    mirror=cv2.GaussianBlur(cv2.remap(sky.astype(F),((s.x+80)*s.k).astype(F),(np.clip((330-t)*1.15,0,160)+5).astype(F)*s.k,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE),(0,0),1.1);land=land*(1-water*.72)+water*(mirror*.95+np.array([.004,.045,.060],F))
    cool=np.array([.98,1.02,1.04],F);light=(s.pool(-32,300,190,110,1.3)+s.pool(990,300,200,110,1.3))*.80*cool*smooth(186,250,t)[...,None]+s.pool(905,235,120,42,1.2)*.75*np.array([1.15,.86,.52],F)*smooth(186,204,t)[...,None]
    light+=s.pool(470,440,470,95,1.0)*.50*np.array([.95,.95,1.0],F)*(t[...,None]>350);grey=s.im*.45+s.lum*.55;a=cut(s,land+grey*light,sky)
    for x,y in ((-40,102),(-25,105),(982,105),(999,98)):a+=s.pool(x,y,9,9,1.0)*np.array([1,1,.96],F)
    s.save(a,'c',84)
